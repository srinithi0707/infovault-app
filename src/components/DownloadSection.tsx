import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  HardDrive,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import {
  INFOVAULT_LOGO_SRC,
  formatBytes,
  formatDate,
  formatNumber,
  getWebsiteApiUrl,
  isSafeExternalUrl,
} from '../lib/format';
import type { PublicOverviewResponse } from '../types/infovault';

interface DownloadSectionProps {
  overview: PublicOverviewResponse | null;
  loading: boolean;
  onDownloadComplete: () => void;
}

export function DownloadSection({
  overview,
  loading,
  onDownloadComplete,
}: DownloadSectionProps) {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const latest = overview?.latestVersion ?? null;
  const stats = overview?.stats ?? null;
  const settings = overview?.settings ?? null;
  const appStoreUrl = settings?.app_store_url ?? '';
  const hasAppStore = isSafeExternalUrl(appStoreUrl);

  const handleDownloadApk = async () => {
    if (!latest || downloading) return;
    setDownloading(true);
    setError(null);
    setSuccessNote(null);
    setProgress(0);

    try {
      const response = await fetch(getWebsiteApiUrl('/api/download/latest'), {
        method: 'GET',
        cache: 'no-store',
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        throw new Error(errPayload?.error || 'Download could not be started. Please try again.');
      }

      const contentLengthHeader = response.headers.get('Content-Length');
      const totalBytes = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : latest.fileSize;
      const body = response.body;

      if (!body) {
        const blob = await response.blob();
        triggerBlobDownload(blob, `InfoVault-v${latest.version}.apk`);
        setProgress(100);
      } else {
        const reader = body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            if (totalBytes > 0) {
              setProgress(Math.min(100, Math.round((received / totalBytes) * 100)));
            }
          }
        }

        const blob = new Blob(chunks, { type: 'application/vnd.android.package-archive' });
        triggerBlobDownload(blob, `InfoVault-v${latest.version}.apk`);
        setProgress(100);
      }

      setSuccessNote(`Download started: InfoVault-v${latest.version}.apk`);
      onDownloadComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download the APK file.');
      setProgress(null);
    } finally {
      setDownloading(false);
    }
  };

  function triggerBlobDownload(blob: Blob, filename: string) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  }

  return (
    <section id="download" className="py-20 sm:py-24 bg-[#F7F7F8] border-y border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-[#FF6500] mb-2">Official Release</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
            Download InfoVault for Android
          </h2>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Install the latest verified build directly from the official InfoVault portal. Every
            release is published manually by the InfoVault team with file integrity verification.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Primary Android APK Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 flex flex-col justify-between shadow-[0_8px_30px_-16px_rgba(8,8,8,0.08)]">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-neutral-200 p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={INFOVAULT_LOGO_SRC}
                      alt="InfoVault Android App"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-[#080808] leading-snug">
                      InfoVault – Official Android Application
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-0.5 break-words">
                      {latest
                        ? `Version ${latest.version} · Published ${formatDate(latest.publishedAt)}`
                        : loading
                          ? 'Loading release information...'
                          : 'No APK version published yet'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dynamic Specification Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 py-6 border-b border-neutral-100">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-neutral-500">Version</div>
                  <div className="mt-1 text-base sm:text-lg font-bold font-mono tabular-nums text-[#080808] break-words">
                    {latest ? latest.version : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">File Size</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#080808]">
                    {latest ? formatBytes(latest.fileSize) : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Downloads</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums text-[#080808]">
                    {stats ? formatNumber(stats.totalDownloads) : '0'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Rating</div>
                  <div className="mt-1 flex items-center gap-1.5 text-lg font-bold font-mono tabular-nums text-[#080808]">
                    {stats && stats.averageRating !== null ? (
                      <>
                        <Star className="w-4 h-4 fill-[#FF6500] text-[#FF6500]" />
                        <span>{stats.averageRating.toFixed(1)}</span>
                        <span className="text-xs font-sans font-normal text-neutral-500">
                          ({formatNumber(stats.approvedReviewsCount)})
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-sans font-medium text-neutral-500">
                        No reviews yet
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* What's New & Compatibility */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
                <div>
                  <h4 className="text-sm font-semibold text-[#080808] mb-2">What&apos;s New</h4>
                  {latest?.releaseNotes ? (
                    <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                      {latest.releaseNotes}
                    </p>
                  ) : (
                    <p className="text-sm text-neutral-500 leading-relaxed">
                      {latest
                        ? 'Official Android release published via the InfoVault Admin Portal.'
                        : 'Release notes will appear here as soon as an administrator uploads and publishes the first Android APK.'}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-[#080808]">App Compatibility</h4>
                  <div className="flex items-start gap-2.5 text-sm text-neutral-600">
                    <Smartphone className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
                    <span>
                      {latest?.compatibility ||
                        settings?.compatibility_info ||
                        'Android 8.0 (Oreo) or higher'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-neutral-600">
                    <Calendar className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
                    <span>
                      Release Date: {latest ? formatDate(latest.publishedAt) : 'Pending upload'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-neutral-600">
                    <HardDrive className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
                    <span>
                      Package File: {latest ? latest.originalFilename : 'Not uploaded yet'}
                    </span>
                  </div>
                  {latest?.sha256Hash && (
                    <div className="flex items-start gap-2.5 text-xs text-neutral-500">
                      <ShieldCheck className="w-4 h-4 text-[#080808] mt-0.5 shrink-0" />
                      <span className="font-mono break-all">
                        SHA-256: {latest.sha256Hash.slice(0, 24)}…
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Download Action Bar */}
            <div className="pt-4 border-t border-neutral-100">
              {error && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {successNote && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-neutral-900 text-white text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
                  <span>{successNote}</span>
                </div>
              )}

              {downloading && progress !== null && (
                <div className="mb-4" aria-live="polite">
                  <div className="flex items-center justify-between text-xs font-medium text-neutral-700 mb-1.5">
                    <span>Downloading APK package…</span>
                    <span className="font-mono tabular-nums">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#FF6500] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={handleDownloadApk}
                  disabled={!latest || downloading}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-bold tracking-wide text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {downloading
                      ? 'Downloading…'
                      : latest
                        ? 'DOWNLOAD APK'
                        : 'APK NOT YET PUBLISHED'}
                  </span>
                </button>
                <p className="text-xs text-neutral-500">
                  {latest
                    ? `Direct download · ${formatBytes(latest.fileSize)} · Verified Android APK`
                    : 'Administrators can upload and publish the latest APK from the Admin Portal.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: iOS App Store + Safe Install Guide */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-[#080808] text-white rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#FF6500] mb-2">iPhone & iPad</p>
                <h3 className="text-xl font-bold tracking-tight">InfoVault on iOS</h3>
                <p className="mt-2.5 text-sm text-neutral-300 leading-relaxed">
                  For iOS devices, InfoVault is distributed exclusively through the official Apple
                  App Store. We never distribute an Android APK file for iOS.
                </p>
              </div>

              <div className="mt-6">
                {hasAppStore ? (
                  <a
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-white text-[#080808] hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    <span>Download on the App Store</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <div className="w-full px-5 py-3 text-sm font-medium text-neutral-300 border border-neutral-700 rounded-lg text-center">
                    App Store Link Not Configured
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h4 className="text-sm font-bold text-[#080808] mb-3">Quick Android Install Note</h4>
              <ol className="space-y-2 text-sm text-neutral-600 list-decimal list-inside">
                <li>Download the official InfoVault APK above.</li>
                <li>Open the file from your browser downloads.</li>
                <li>Allow installation from your browser if prompted by Android.</li>
                <li>Open InfoVault, pick your language and location.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
