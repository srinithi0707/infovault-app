import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  FileArchive,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatBytes, formatDateTime, formatNumber, getWebsiteApiUrl } from '../../lib/format';
import type { AdminAppVersion } from '../../types/infovault';

interface ApkUploadTabProps {
  token: string;
  versions: AdminAppVersion[];
  onRefresh: () => void;
}

export function ApkUploadTab({ token, versions, onRefresh }: ApkUploadTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [version, setVersion] = useState('');
  const [compatibility, setCompatibility] = useState('Android 8.0 (Oreo) or higher · ARM64 / ARMv7');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [publishNow, setPublishNow] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editing, setEditing] = useState<AdminAppVersion | null>(null);
  const [editVersion, setEditVersion] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editCompat, setEditCompat] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleFileChange = (file: File | null) => {
    setError(null);
    setSuccess(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith('.apk')) {
      setError('Please select a valid Android .apk file.');
      setSelectedFile(null);
      return;
    }
    if (file.size > 150 * 1024 * 1024) {
      setError('File exceeds the 150 MB upload limit.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedFile) {
      setError('Please select an .apk file to upload.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]{1,40}$/.test(version.trim())) {
      setError('Please enter a valid version number (e.g., 1.0.0).');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('apk', selectedFile);
    formData.append('version', version.trim());
    formData.append('compatibility', compatibility.trim());
    formData.append('releaseNotes', releaseNotes.trim());
    formData.append('publishNow', publishNow ? 'true' : 'false');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', getWebsiteApiUrl('/api/admin/versions/upload'), true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      let payload: Record<string, unknown> = {};
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        setSuccess(
          publishNow
            ? `Version ${version.trim()} uploaded and published live on the public website.`
            : `Version ${version.trim()} uploaded as a draft release.`
        );
        setSelectedFile(null);
        setVersion('');
        setReleaseNotes('');
        setUploadProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onRefresh();
      } else {
        setError(typeof payload.error === 'string' ? payload.error : 'APK upload failed.');
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setError('Network error while uploading the APK file.');
    };

    xhr.send(formData);
  };

  const handlePublish = async (id: number) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/versions/${id}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not publish version.');
      setSuccess('Selected APK version is now live on the public download section.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish version.');
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/admin/versions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not delete version.');
      setDeletingId(null);
      setSuccess('APK version removed from storage.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete version.');
    }
  };

  const openEdit = (v: AdminAppVersion) => {
    setEditing(v);
    setEditVersion(v.version);
    setEditNotes(v.releaseNotes);
    setEditCompat(v.compatibility);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/versions/${editing.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          version: editVersion.trim(),
          releaseNotes: editNotes.trim(),
          compatibility: editCompat.trim(),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not update version.');
      setEditing(null);
      setSuccess('Release details updated.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-xl border border-neutral-200 p-6 space-y-5"
      >
        <div>
          <h2 className="text-lg font-bold text-[#080808]">Upload New Android APK</h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Files are verified for valid Android APK structure, hashed with SHA-256, and saved to
            persistent server storage. Maximum file size: 150 MB.
          </p>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0] ?? null;
            handleFileChange(file);
          }}
          className="border-2 border-dashed border-neutral-300 hover:border-[#FF6500] rounded-xl p-6 text-center transition-colors bg-[#F7F7F8]"
        >
          <input
            ref={fileInputRef}
            id="apk-file-input"
            type="file"
            accept=".apk,application/vnd.android.package-archive"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="hidden"
          />
          {selectedFile ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#080808] text-white flex items-center justify-center shrink-0">
                <FileArchive className="w-5 h-5 text-[#FF6500]" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[#080808] break-all">
                  {selectedFile.name}
                </div>
                <div className="text-xs font-mono tabular-nums text-neutral-500">
                  Calculated File Size: {formatBytes(selectedFile.size)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-xs font-semibold text-neutral-600 hover:text-red-600 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white"
              >
                Remove
              </button>
            </div>
          ) : (
            <label htmlFor="apk-file-input" className="cursor-pointer block">
              <Upload className="w-7 h-7 text-[#FF6500] mx-auto mb-2" />
              <div className="text-sm font-semibold text-[#080808]">
                Click to choose an APK file or drag and drop here
              </div>
              <div className="text-xs text-neutral-500 mt-1">Only .apk packages accepted</div>
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="apk-version"
              className="block text-sm font-medium text-[#080808] mb-1.5"
            >
              Application Version
            </label>
            <input
              id="apk-version"
              type="text"
              required
              placeholder="e.g. 1.0.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
            />
          </div>
          <div>
            <label
              htmlFor="apk-compat"
              className="block text-sm font-medium text-[#080808] mb-1.5"
            >
              App Compatibility
            </label>
            <input
              id="apk-compat"
              type="text"
              value={compatibility}
              onChange={(e) => setCompatibility(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="apk-notes"
            className="block text-sm font-medium text-[#080808] mb-1.5"
          >
            Release Notes (What&apos;s New)
          </label>
          <textarea
            id="apk-notes"
            rows={3}
            maxLength={5000}
            placeholder="Summarize new features, improvements, and bug fixes..."
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={publishNow}
            onChange={(e) => setPublishNow(e.target.checked)}
            className="w-4 h-4 accent-[#FF6500] rounded"
          />
          <span>Publish immediately and replace the current public APK</span>
        </label>

        {uploading && (
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Uploading and verifying APK…</span>
              <span className="font-mono tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FF6500] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2 p-3 rounded-lg bg-[#080808] text-white text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FF6500] mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-400 rounded-lg transition-colors"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading…' : publishNow ? 'Upload & Publish APK' : 'Save Draft APK'}</span>
        </button>
      </form>

      {/* Upload History Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h3 className="text-base font-bold text-[#080808]">Uploaded APK Versions</h3>
          <p className="text-xs text-neutral-500">
            Only the active published release is visible on the public website.
          </p>
        </div>

        {versions.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">
            No APK versions uploaded yet. Upload your first Android release using the form above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F7F8] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                <tr>
                  <th className="px-5 py-3">Version</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">File Name</th>
                  <th className="px-5 py-3 text-right">Size</th>
                  <th className="px-5 py-3 text-right">Downloads</th>
                  <th className="px-5 py-3">Uploaded</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {versions.map((v) => (
                  <tr key={v.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#080808] whitespace-nowrap">
                      {v.version}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {v.isLatest ? (
                        <span className="text-xs font-semibold text-[#FF6500]">Live on site</span>
                      ) : v.isPublished ? (
                        <span className="text-xs font-medium text-neutral-600">Previous release</span>
                      ) : (
                        <span className="text-xs font-medium text-neutral-500">Draft</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-700 max-w-[200px] truncate" title={v.originalFilename}>
                      {v.originalFilename}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-right text-neutral-700 whitespace-nowrap">
                      {formatBytes(v.fileSize)}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-right text-[#080808] whitespace-nowrap">
                      {formatNumber(v.downloadCount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-neutral-500 whitespace-nowrap">
                      {formatDateTime(v.uploadedAt)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {!v.isLatest && (
                          <button
                            type="button"
                            onClick={() => handlePublish(v.id)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#080808] hover:bg-[#FF6500] rounded-md transition-colors"
                          >
                            Publish
                          </button>
                        )}
                        {v.isPublished && (
                          <a
                            href={getWebsiteApiUrl(`/api/download/${v.id}`)}
                            className="p-1.5 text-neutral-600 hover:text-[#080808] rounded-md hover:bg-neutral-100"
                            title="Download APK"
                            aria-label={`Download version ${v.version}`}
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="p-1.5 text-neutral-600 hover:text-[#080808] rounded-md hover:bg-neutral-100"
                          title="Edit release notes"
                          aria-label={`Edit version ${v.version}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {deletingId === v.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(v.id)}
                              className="px-2 py-1 text-xs font-semibold bg-red-600 text-white rounded"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="px-2 py-1 text-xs text-neutral-600 hover:text-[#080808]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeletingId(v.id)}
                            className="p-1.5 text-neutral-500 hover:text-red-600 rounded-md hover:bg-red-50"
                            title="Delete version"
                            aria-label={`Delete version ${v.version}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-version-title"
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-neutral-200 max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 id="edit-version-title" className="text-lg font-bold text-[#080808]">
                Edit Release v{editing.version}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-600"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#080808] mb-1">Version</label>
              <input
                type="text"
                required
                value={editVersion}
                onChange={(e) => setEditVersion(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#080808] mb-1">Compatibility</label>
              <input
                type="text"
                value={editCompat}
                onChange={(e) => setEditCompat(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#080808] mb-1">Release Notes</label>
              <textarea
                rows={4}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-400 rounded-lg"
              >
                {savingEdit ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
