import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Settings,
  Upload,
} from 'lucide-react';
import {
  INFOVAULT_LOGO_SRC,
  formatBytes,
  formatDate,
  formatNumber,
} from '../../lib/format';
import type {
  AdminAppVersion,
  AdminAuthStatus,
  AdminContactMessage,
  AdminDashboardResponse,
  AdminReview,
  WebsiteSettings,
} from '../../types/infovault';
import { ApkUploadTab } from './ApkUploadTab';
import { MessagesTab } from './MessagesTab';
import { ReviewsTab } from './ReviewsTab';
import { SettingsTab } from './SettingsTab';

interface AdminPortalProps {
  onBackToSite: () => void;
  onPublicDataChanged: () => void;
}

type AdminTab = 'overview' | 'apk' | 'reviews' | 'messages' | 'settings';

export function AdminPortal({ onBackToSite, onPublicDataChanged }: AdminPortalProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  // Bearer session token lives exclusively in React memory (never localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [versions, setVersions] = useState<AdminAppVersion[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status');
      const payload = (await res.json()) as AdminAuthStatus;
      setAuthStatus(payload);
    } catch {
      setAuthStatus({
        needsSetup: false,
        envManaged: false,
        authenticated: false,
        username: null,
      });
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const loadAdminData = useCallback(async (sessionToken: string) => {
    setDataLoading(true);
    const headers = { Authorization: `Bearer ${sessionToken}` };
    try {
      const [dashRes, verRes, revRes, msgRes, setRes] = await Promise.all([
        fetch('/api/admin/dashboard', { headers }),
        fetch('/api/admin/versions', { headers }),
        fetch('/api/admin/reviews', { headers }),
        fetch('/api/admin/messages', { headers }),
        fetch('/api/admin/settings', { headers }),
      ]);

      if (dashRes.status === 401) {
        setToken(null);
        setAdminUser(null);
        return;
      }

      if (dashRes.ok) setDashboard(await dashRes.json());
      if (verRes.ok) setVersions(await verRes.json());
      if (revRes.ok) setReviews(await revRes.json());
      if (msgRes.ok) setMessages(await msgRes.json());
      if (setRes.ok) setSettings(await setRes.json());
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadAdminData(token);
    }
  }, [token, loadAdminData]);

  const refreshAll = useCallback(() => {
    if (token) {
      loadAdminData(token);
    }
    onPublicDataChanged();
  }, [token, loadAdminData, onPublicDataChanged]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 10) {
      setAuthError('Password must be at least 10 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          ...(setupToken.trim() ? { setupToken: setupToken.trim() } : {}),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not complete setup.');
      setToken(payload.token);
      setAdminUser(payload.username);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus({
        needsSetup: false,
        envManaged: false,
        authenticated: true,
        username: payload.username,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Invalid credentials.');
      setToken(payload.token);
      setAdminUser(payload.username);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setAdminUser(null);
    setDashboard(null);
    setVersions([]);
    setReviews([]);
    setMessages([]);
    checkStatus();
  };

  // Unauthenticated view (First-Time Setup or Login)
  if (!token) {
    const isSetup = authStatus?.needsSetup === true;
    const setupDisabled = isSetup && authStatus?.setupDisabled === true;
    const setupRequiresToken = isSetup && authStatus?.setupRequiresToken === true;

    return (
      <div className="min-h-screen bg-[#F7F7F8] flex flex-col">
        <header className="bg-white border-b border-neutral-200 px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-[#080808] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
          <img
            src={INFOVAULT_LOGO_SRC}
            alt="InfoVault"
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain"
          />
        </header>

        <main className="flex-1 flex items-center justify-center p-4 py-12">
          <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-7 sm:p-8 shadow-[0_12px_40px_-20px_rgba(8,8,8,0.12)]">
            <div className="w-11 h-11 rounded-xl bg-[#080808] text-white flex items-center justify-center mb-5">
              <Lock className="w-5 h-5 text-[#FF6500]" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#080808]">
              {authStatus === null
                ? 'Admin Portal'
                : isSetup
                  ? 'First-Time Admin Setup'
                  : 'Admin Portal Sign In'}
            </h1>
            <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
              {authStatus === null
                ? 'Checking portal configuration…'
                : isSetup
                  ? 'Create the administrator username and password for this InfoVault portal. This setup form locks immediately once claimed.'
                  : 'Sign in with your administrator credentials to manage APK releases, reviews, messages, and settings.'}
            </p>

            {authStatus !== null && setupDisabled && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
                <span>
                  First-time admin setup is locked on public/production hosts. Set{' '}
                  <code className="font-mono text-xs">ADMIN_USERNAME</code> and{' '}
                  <code className="font-mono text-xs">ADMIN_PASSWORD</code> (or{' '}
                  <code className="font-mono text-xs">ADMIN_SETUP_TOKEN</code>) in your server
                  environment variables, then restart the server.
                </span>
              </div>
            )}

            {authStatus !== null && !setupDisabled && (
              <form
                onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
                className="mt-6 space-y-4"
              >
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={isSetup ? 'e.g. infovault_admin' : 'Enter username'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete={isSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetup ? 'Minimum 10 characters' : 'Enter password'}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>

                {isSetup && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-sm font-medium text-[#080808] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="admin-password-confirm"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                    />
                  </div>
                )}

                {setupRequiresToken && (
                  <div>
                    <label
                      htmlFor="admin-setup-token"
                      className="block text-sm font-medium text-[#080808] mb-1.5"
                    >
                      Setup Token
                    </label>
                    <input
                      id="admin-setup-token"
                      type="password"
                      required
                      autoComplete="off"
                      value={setupToken}
                      onChange={(e) => setSetupToken(e.target.value)}
                      placeholder="Enter ADMIN_SETUP_TOKEN from server env"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                    />
                  </div>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-400 rounded-lg transition-colors"
                >
                  {authSubmitting
                    ? isSetup
                      ? 'Creating Account…'
                      : 'Signing In…'
                    : isSetup
                      ? 'Claim Admin Account'
                      : 'Login'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const navItems: Array<{ key: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'apk', label: 'APK Releases', icon: Upload, count: versions.length },
    {
      key: 'reviews',
      label: 'Reviews',
      icon: MessageSquare,
      count: dashboard?.pendingReviews || undefined,
    },
    {
      key: 'messages',
      label: 'Messages',
      icon: Mail,
      count: dashboard?.unreadMessages || undefined,
    },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-neutral-200 flex flex-col shrink-0">
        <div className="h-16 px-5 border-b border-neutral-200 flex items-center justify-between">
          <img
            src={INFOVAULT_LOGO_SRC}
            alt="InfoVault Admin"
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain"
          />
          <button
            type="button"
            onClick={handleLogout}
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-red-600"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#080808] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#FF6500]' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-[#FF6500]' : 'text-neutral-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex mt-auto p-4 border-t border-neutral-200 flex-col gap-2">
          <div className="text-xs text-neutral-500 truncate px-2">
            Signed in as <strong className="text-[#080808]">{adminUser}</strong>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[#080808] truncate">
              {navItems.find((i) => i.key === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="lg:hidden text-xs font-semibold text-neutral-600 hover:text-[#080808] whitespace-nowrap"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('apk')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] rounded-lg transition-colors whitespace-nowrap"
            >
              Upload APK
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-8 max-w-6xl">
          {dataLoading && !dashboard ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 bg-white rounded-xl border border-neutral-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {activeTab === 'overview' && dashboard && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Total Downloads',
                        value: formatNumber(dashboard.totalDownloads),
                        sub: `${formatNumber(dashboard.downloadsLast30Days)} last 30 days`,
                      },
                      {
                        label: 'Current APK Version',
                        value: dashboard.currentVersion || '—',
                        sub: dashboard.currentFileSize
                          ? formatBytes(dashboard.currentFileSize)
                          : 'No APK published',
                      },
                      {
                        label: 'Total Reviews',
                        value: formatNumber(dashboard.totalReviews),
                        sub: `${formatNumber(dashboard.pendingReviews)} pending approval`,
                      },
                      {
                        label: 'Average Rating',
                        value:
                          dashboard.averageRating !== null
                            ? `${dashboard.averageRating.toFixed(1)} / 5`
                            : '—',
                        sub: `${formatNumber(dashboard.approvedReviews)} approved`,
                      },
                      {
                        label: 'Contact Messages',
                        value: formatNumber(dashboard.totalMessages),
                        sub: `${formatNumber(dashboard.unreadMessages)} unread`,
                      },
                      {
                        label: 'APK File Size',
                        value: formatBytes(dashboard.currentFileSize),
                        sub: dashboard.currentPublishedAt
                          ? `Published ${formatDate(dashboard.currentPublishedAt)}`
                          : 'Upload required',
                      },
                      {
                        label: 'Pending Reviews',
                        value: formatNumber(dashboard.pendingReviews),
                        sub: 'Awaiting moderation',
                      },
                      {
                        label: 'Uploaded Versions',
                        value: formatNumber(dashboard.totalVersions),
                        sub: 'Stored releases',
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white rounded-xl border border-neutral-200 p-5"
                      >
                        <div className="text-xs font-medium text-neutral-500">{card.label}</div>
                        <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#080808]">
                          {card.value}
                        </div>
                        <div className="mt-1 text-xs text-neutral-500">{card.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Quick Recent Releases */}
                  <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                      <h2 className="text-base font-bold text-[#080808]">Recent APK Releases</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('apk')}
                        className="text-xs font-semibold text-[#FF6500] hover:underline"
                      >
                        Manage Releases
                      </button>
                    </div>
                    {dashboard.recentVersions.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-sm text-neutral-600">
                          No Android APK has been uploaded yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('apk')}
                          className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] rounded-lg"
                        >
                          Upload First APK
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-[#F7F7F8] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                            <tr>
                              <th className="px-5 py-3">Version</th>
                              <th className="px-5 py-3">Status</th>
                              <th className="px-5 py-3 text-right">Size</th>
                              <th className="px-5 py-3 text-right">Downloads</th>
                              <th className="px-5 py-3">Created</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {dashboard.recentVersions.map((v) => (
                              <tr key={v.id}>
                                <td className="px-5 py-3 font-mono font-semibold text-[#080808]">
                                  {v.version}
                                </td>
                                <td className="px-5 py-3 text-xs">
                                  {v.isLatest ? (
                                    <span className="font-semibold text-[#FF6500]">Live</span>
                                  ) : v.isPublished ? (
                                    <span className="text-neutral-600">Published</span>
                                  ) : (
                                    <span className="text-neutral-500">Draft</span>
                                  )}
                                </td>
                                <td className="px-5 py-3 text-right font-mono tabular-nums text-neutral-700">
                                  {formatBytes(v.fileSize)}
                                </td>
                                <td className="px-5 py-3 text-right font-mono tabular-nums text-[#080808]">
                                  {formatNumber(v.downloadCount)}
                                </td>
                                <td className="px-5 py-3 text-xs text-neutral-500">
                                  {formatDate(v.createdAt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'apk' && (
                <ApkUploadTab token={token} versions={versions} onRefresh={refreshAll} />
              )}

              {activeTab === 'reviews' && (
                <ReviewsTab token={token} reviews={reviews} onRefresh={refreshAll} />
              )}

              {activeTab === 'messages' && (
                <MessagesTab token={token} messages={messages} onRefresh={refreshAll} />
              )}

              {activeTab === 'settings' && (
                <SettingsTab token={token} settings={settings} onRefresh={refreshAll} />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
