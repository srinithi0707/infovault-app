import React, { useEffect, useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { TableSkeleton } from '../components/AdminSkeletons';
import { AnalyticsPeriod, DashboardOverviewData } from '../types/admin';

export const UsersPage: React.FC = () => {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof adminApi.getUsers>>['users']>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    adminApi
      .getUsers({ search, status, page, pageSize: 20 })
      .then((res) => {
        setRows(res.users);
        setTotal(res.total);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, page]);

  const toggleStatus = async (id: string, current: string) => {
    const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await adminApi.updateUserStatus(id, next);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  if (loading && rows.length === 0) return <TableSkeleton rows={6} />;

  return (
    <div className="panel page-enter">
      <div className="panel-header">
        <h2 className="panel-title">Registered Users ({total})</h2>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} color="#6b7280" />
            <input
              type="text"
              placeholder="Search name, username or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="select-input"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Username</th>
              <th>Phone</th>
              <th>Profiles (Biz / Port / Emg)</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                  No users found.
                </td>
              </tr>
            ) : (
              rows.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 700 }}>{u.fullName}</td>
                  <td>@{u.username}</td>
                  <td>{u.phoneNumber}</td>
                  <td>
                    {u._count.businessProfiles} / {u._count.portfolioProfiles} / {u._count.emergencyServices}
                  </td>
                  <td>
                    <span className={u.accountStatus === 'ACTIVE' ? 'badge badge-success' : 'badge badge-failed'}>
                      {u.accountStatus}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <button
                      type="button"
                      className="period-tab"
                      onClick={() => void toggleStatus(u.id, u.accountStatus)}
                    >
                      {u.accountStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const BusinessProfilesPage: React.FC = () => {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof adminApi.getBusinessProfiles>>['profiles']>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    adminApi
      .getBusinessProfiles({ search, page: 1, pageSize: 30 })
      .then((res) => {
        setRows(res.profiles);
        setTotal(res.total);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load businesses'))
      .finally(() => setLoading(false));
  }, [search]);

  if (loading && rows.length === 0) return <TableSkeleton rows={6} />;

  return (
    <div className="panel page-enter">
      <div className="panel-header">
        <h2 className="panel-title">Business Profiles ({total})</h2>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} color="#6b7280" />
          <input
            type="text"
            placeholder="Search business name, category or district..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Business Name</th>
              <th>Category</th>
              <th>District</th>
              <th>Owner</th>
              <th>Contact</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 24 }}>
                  No business profiles found.
                </td>
              </tr>
            ) : (
              rows.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700 }}>{b.businessName}</td>
                  <td>{b.businessCategory}</td>
                  <td>{b.district}</td>
                  <td>{b.user ? `${b.user.fullName} (@${b.user.username})` : '-'}</td>
                  <td>{b.contactNumber}</td>
                  <td>
                    <span className={b.publicationStatus === 'PUBLISHED' ? 'badge badge-success' : 'badge badge-pending'}>
                      {b.publicationStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const CareerHubAdminPage: React.FC = () => {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.getCareerHub>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getCareerHub()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load Career Hub'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TableSkeleton rows={6} />;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {error && <div className="error-banner">{error}</div>}
      <div className="panel">
        <h2 className="panel-title">Portfolios ({data?.portfolios.length ?? 0})</h2>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Type</th>
                <th>Profession</th>
                <th>District</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data?.portfolios ?? []).map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700 }}>{p.fullName}</td>
                  <td>{p.portfolioType}</td>
                  <td>{p.profession}</td>
                  <td>{p.district}</td>
                  <td>
                    <span className={p.publicationStatus === 'PUBLISHED' ? 'badge badge-success' : 'badge badge-pending'}>
                      {p.publicationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Career Hub Posters ({data?.posters.length ?? 0})</h2>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>District</th>
                <th>Posted By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {(data?.posters ?? []).map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700 }}>{p.title}</td>
                  <td>{p.district}</td>
                  <td>{p.user ? `${p.user.fullName} (@${p.user.username})` : '-'}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const MembershipsAdminPage: React.FC = () => {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.getMemberships>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getMemberships()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load memberships'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {error && <div className="error-banner">{error}</div>}
      <div className="panel">
        <h2 className="panel-title">Membership Plans ({data?.plans.length ?? 0})</h2>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Plan Name</th>
                <th>Tier</th>
                <th>Price (₹)</th>
                <th>Duration (Days)</th>
              </tr>
            </thead>
            <tbody>
              {(data?.plans ?? []).map((pl) => (
                <tr key={pl.id}>
                  <td style={{ fontWeight: 700 }}>{pl.name}</td>
                  <td>{pl.tier}</td>
                  <td>₹{Math.round(pl.pricePaise / 100).toLocaleString('en-IN')}</td>
                  <td>{pl.durationDays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Active & Historical Subscriptions ({data?.subscriptions.length ?? 0})</h2>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Expires</th>
              </tr>
            </thead>
            <tbody>
              {(data?.subscriptions ?? []).map((sub) => (
                <tr key={sub.id}>
                  <td style={{ fontWeight: 700 }}>
                    {sub.user?.profile?.fullName || sub.user?.email || sub.user?.phone || 'User'}
                  </td>
                  <td>{sub.plan?.name || '-'}</td>
                  <td>
                    <span className={sub.status === 'ACTIVE' ? 'badge badge-success' : 'badge badge-pending'}>
                      {sub.status}
                    </span>
                  </td>
                  <td>{new Date(sub.expiresAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const RevenueAnalyticsPage: React.FC = () => {
  const [period, setPeriod] = useState<AnalyticsPeriod>('monthly');
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi
      .getOverview(period)
      .then(setData)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading && !data) return <TableSkeleton rows={5} />;

  const maxRev = Math.max(1, ...(data?.series.map((s) => s.payments) ?? [1]));

  return (
    <div className="panel page-enter">
      <div className="panel-header" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="panel-title">Revenue Analytics ({period.toUpperCase()})</h2>
          <div style={{ fontSize: 13, color: '#FF6900', fontWeight: 800, marginTop: 4 }}>
            Total Verified Revenue: ₹{(data?.totalPaymentsInr ?? 0).toLocaleString('en-IN')} • {data?.totalPaymentsCount ?? 0} transactions
          </div>
        </div>
        <div className="period-tabs">
          {(['daily', 'weekly', 'monthly', 'yearly'] as AnalyticsPeriod[]).map((p) => (
            <button
              key={p}
              type="button"
              className={`period-tab ${period === p ? 'active' : ''}`}
              onClick={() => setPeriod(p)}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-bars" style={{ marginTop: 20 }}>
        {(data?.series ?? []).map((point) => {
          const h = Math.max(10, Math.round((point.payments / maxRev) * 160));
          return (
            <div key={point.label} className="chart-col-wrap">
              <div className="chart-tooltip">
                {point.label}: ₹{point.payments.toLocaleString('en-IN')} ({point.transactions ?? 0} verified payments)
              </div>
              <div className="chart-bar-pair">
                <div className="bar payments" style={{ height: h, width: 22 }} />
              </div>
              <div className="chart-label">{point.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminNotificationsPage: React.FC = () => {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.getNotifications>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getNotifications()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="panel page-enter">
      <h2 className="panel-title">Recent System & Admin Activity</h2>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Type / Action</th>
              <th>Details</th>
              <th>Actor</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {(data?.logs ?? []).map((log) => (
              <tr key={log.id}>
                <td style={{ fontWeight: 700 }}>{log.action}</td>
                <td>{log.details || log.entityType}</td>
                <td>Admin: {log.admin?.username || '-'}</td>
                <td>{new Date(log.createdAt).toLocaleString('en-IN')}</td>
              </tr>
            ))}
            {(data?.history ?? []).map((h) => (
              <tr key={h.id}>
                <td style={{ fontWeight: 700 }}>{h.activityType}</td>
                <td>{h.activityDescription}</td>
                <td>{h.user ? `@${h.user.username}` : '-'}</td>
                <td>{new Date(h.createdAt).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (newPassword.length < 8) {
      setErr('New password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      setMsg('Admin password updated securely.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to update password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel page-enter" style={{ maxWidth: 480 }}>
      <h2 className="panel-title">Admin Security Settings</h2>
      <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4, marginBottom: 16 }}>
        Update your administrator password. Passwords are stored using salted bcrypt hashing.
      </p>
      {err && <div className="error-banner">{err}</div>}
      {msg && (
        <div
          style={{
            background: '#dcfce7',
            color: '#166534',
            padding: 10,
            borderRadius: 10,
            fontWeight: 700,
            marginBottom: 12,
          }}
        >
          {msg}
        </div>
      )}
      <form onSubmit={handleChange}>
        <div className="form-group">
          <label className="form-label" htmlFor="curr-pwd">
            Current Password
          </label>
          <input
            id="curr-pwd"
            type="password"
            className="form-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="new-pwd">
            New Password (min 8 chars)
          </label>
          <input
            id="new-pwd"
            type="password"
            className="form-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary" disabled={busy}>
          <Lock size={16} />
          {busy ? 'Updating...' : 'Update Admin Password'}
        </button>
      </form>
    </div>
  );
};
