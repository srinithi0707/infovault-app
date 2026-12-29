import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  Cloud,
  Database,
  RefreshCw,
  Search,
  Server,
  X,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';
import {
  AppErrorLog,
  HealthSeverity,
  SystemAlertItem,
  SystemMonitoringOverview,
} from '../types/admin';

function statusBadgeClass(status: HealthSeverity): string {
  if (status === 'Normal') return 'badge badge-success';
  if (status === 'Warning') return 'badge badge-pending';
  if (status === 'Critical') return 'badge badge-failed';
  return 'badge';
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}

function formatUptime(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  return `${hrs}h ${mins}m ${rem}s`;
}

export const SystemMonitoringPage: React.FC = () => {
  const [overview, setOverview] = useState<SystemMonitoringOverview | null>(null);
  const [errors, setErrors] = useState<AppErrorLog[]>([]);
  const [alerts, setAlerts] = useState<SystemAlertItem[]>([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  const [errorSearch, setErrorSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [detailCard, setDetailCard] = useState<
    'cloudinary' | 'database' | 'server' | 'errors' | null
  >(null);

  const fetchAll = useCallback(async () => {
    setApiError('');
    try {
      const [ov, errs, al] = await Promise.all([
        adminApi.getMonitoringOverview(),
        adminApi.getMonitoringErrors({
          search: errorSearch,
          severity: severityFilter,
        }),
        adminApi.getMonitoringAlerts(),
      ]);
      setOverview(ov);
      setErrors(errs.errors);
      setAlerts(al.alerts);
      setUnreadAlerts(al.unreadCount);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Failed to load system monitoring'
      );
    } finally {
      setLoading(false);
    }
  }, [errorSearch, severityFilter]);

  useEffect(() => {
    fetchAll();
    const timer = setInterval(fetchAll, 30_000);
    return () => clearInterval(timer);
  }, [fetchAll]);

  const handleAlertUpdate = async (
    id: string,
    payload: { isRead?: boolean; isResolved?: boolean }
  ) => {
    try {
      await adminApi.updateMonitoringAlert(id, payload);
      fetchAll();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to update alert');
    }
  };

  const handleResolveError = async (errorId: string) => {
    try {
      await adminApi.resolveMonitoringError(errorId);
      fetchAll();
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Failed to resolve error log'
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {apiError && <div className="error-banner">{apiError}</div>}

      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>
          {overview
            ? `Last checked: ${new Date(overview.lastCheckedAt).toLocaleString()}`
            : 'Checking system health...'}
        </div>
        <button type="button" className="btn-secondary" onClick={fetchAll}>
          <RefreshCw size={14} />
          Refresh Health
        </button>
      </div>

      {/* 4 Monitoring Cards */}
      <div className="summary-grid">
        {/* 1. Cloudinary */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cloud size={20} color="#FF6900" />
              <h3 className="panel-title">Cloudinary</h3>
            </div>
            <span className={statusBadgeClass(overview?.cloudinary.status ?? 'Unavailable')}>
              {overview?.cloudinary.status ?? 'Checking'}
            </span>
          </div>
          {overview?.cloudinary.available ? (
            <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
              <div>
                Storage: <strong>{overview.cloudinary.storage?.percent}%</strong> (
                {formatBytes(overview.cloudinary.storage?.used ?? 0)} /{' '}
                {formatBytes(overview.cloudinary.storage?.limit ?? 0)})
              </div>
              <div>
                Bandwidth: <strong>{overview.cloudinary.bandwidth?.percent}%</strong>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12.5, color: '#6b7280' }}>
              {overview?.cloudinary.reason ?? 'Monitoring data unavailable'}
            </div>
          )}
          <div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDetailCard('cloudinary')}
            >
              View Details
            </button>
          </div>
        </div>

        {/* 2. Database */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Database size={20} color="#FF6900" />
              <h3 className="panel-title">Database</h3>
            </div>
            <span className={statusBadgeClass(overview?.database.status ?? 'Unavailable')}>
              {overview?.database.status ?? 'Checking'}
            </span>
          </div>
          <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
            <div>
              Status:{' '}
              <strong>
                {overview?.database.connected ? 'Connected' : 'Unavailable'}
              </strong>
            </div>
            <div>
              Response Time:{' '}
              <strong>
                {overview?.database.responseTimeMs !== null &&
                overview?.database.responseTimeMs !== undefined
                  ? `${overview.database.responseTimeMs} ms`
                  : 'N/A'}
              </strong>{' '}
              • Query Errors: <strong>{overview?.database.queryErrors ?? 0}</strong>
            </div>
          </div>
          <div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDetailCard('database')}
            >
              View Details
            </button>
          </div>
        </div>

        {/* 3. Server */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Server size={20} color="#FF6900" />
              <h3 className="panel-title">Server</h3>
            </div>
            <span className={statusBadgeClass(overview?.server.status ?? 'Unavailable')}>
              {overview?.server.online ? overview.server.status : 'Offline'}
            </span>
          </div>
          <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
            <div>
              CPU: <strong>{overview?.server.cpuPercent ?? 0}%</strong> • RAM:{' '}
              <strong>{overview?.server.ramPercent ?? 0}%</strong> (
              {overview?.server.usedMemMb ?? 0} MB)
            </div>
            <div>
              Uptime: <strong>{formatUptime(overview?.server.uptimeSeconds ?? 0)}</strong> • API Avg:{' '}
              <strong>{overview?.server.avgApiResponseMs ?? 0} ms</strong>
            </div>
          </div>
          <div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDetailCard('server')}
            >
              View Details
            </button>
          </div>
        </div>

        {/* 4. Application Errors */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={20} color="#FF6900" />
              <h3 className="panel-title">Application Errors</h3>
            </div>
            <span
              className={statusBadgeClass(
                overview?.errorsSummary.status ?? 'Normal'
              )}
            >
              {overview?.errorsSummary.status ?? 'Normal'}
            </span>
          </div>
          <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
            <div>
              Total Logged Occurrences:{' '}
              <strong>{overview?.errorsSummary.totalOccurrences ?? 0}</strong>
            </div>
            <div>
              Critical Errors:{' '}
              <strong>{overview?.errorsSummary.criticalCount ?? 0}</strong>
            </div>
          </div>
          <div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDetailCard('errors')}
            >
              View Details
            </button>
          </div>
        </div>
      </div>

      {/* Central System Alerts */}
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={18} color="#FF6900" />
            <h2 className="panel-title">System Alerts</h2>
            {unreadAlerts > 0 && (
              <span className="badge badge-failed">{unreadAlerts} Unread</span>
            )}
          </div>
        </div>

        {alerts.length === 0 ? (
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            No system alerts recorded.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.map((al) => (
              <div
                key={al.id}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 12,
                  padding: 12,
                  background: al.isRead ? '#ffffff' : '#fff8f3',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className={statusBadgeClass(al.severity)}>
                      {al.severity}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {al.title}
                    </span>
                    {al.isResolved && (
                      <span className="badge badge-success">Resolved</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#4b5563' }}>
                    {al.message} • {new Date(al.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="action-btns">
                  {!al.isRead && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleAlertUpdate(al.id, { isRead: true })}
                    >
                      Mark Read
                    </button>
                  )}
                  {!al.isResolved && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: 'auto', padding: '7px 14px', fontSize: 12 }}
                      onClick={() =>
                        handleAlertUpdate(al.id, { isRead: true, isResolved: true })
                      }
                    >
                      <Check size={14} />
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Application Error Logs Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Application Error History</h2>
          <div className="toolbar-left">
            <div className="search-box">
              <Search size={16} color="#6b7280" />
              <input
                type="text"
                placeholder="Search error ID, type, endpoint..."
                value={errorSearch}
                onChange={(e) => setErrorSearch(e.target.value)}
              />
            </div>

            <select
              className="select-input"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="All">All Severities</option>
              <option value="Info">Info</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Error ID</th>
                <th>Type</th>
                <th>Message</th>
                <th>Location / Endpoint</th>
                <th>Date & Time</th>
                <th>Frequency</th>
                <th>Severity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 20 }}>
                    Loading error logs...
                  </td>
                </tr>
              ) : errors.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 20 }}>
                    No application errors logged.
                  </td>
                </tr>
              ) : (
                errors.map((err) => (
                  <tr key={err.errorId}>
                    <td style={{ fontWeight: 700 }}>{err.errorId}</td>
                    <td>{err.errorType}</td>
                    <td>{err.errorMessage}</td>
                    <td>{err.location}</td>
                    <td>{new Date(err.occurredAt).toLocaleString()}</td>
                    <td style={{ fontWeight: 700 }}>{err.frequency}x</td>
                    <td>
                      <span
                        className={`badge ${
                          err.severity === 'Critical'
                            ? 'badge-failed'
                            : err.severity === 'Warning'
                            ? 'badge-pending'
                            : 'badge-success'
                        }`}
                      >
                        {err.severity}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => handleResolveError(err.errorId)}
                      >
                        Mark Resolved
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Details Modal */}
      {detailCard && overview && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title" style={{ textTransform: 'capitalize' }}>
                {detailCard} Monitoring Details
              </h3>
              <button
                type="button"
                className="icon-action"
                onClick={() => setDetailCard(null)}
              >
                <X size={16} />
              </button>
            </div>

            {detailCard === 'cloudinary' && (
              <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>
                {overview.cloudinary.available ? (
                  <>
                    <div><strong>Plan:</strong> {overview.cloudinary.plan}</div>
                    <div>
                      <strong>Storage:</strong> {formatBytes(overview.cloudinary.storage?.used ?? 0)} used /{' '}
                      {formatBytes(overview.cloudinary.storage?.remaining ?? 0)} remaining (
                      {overview.cloudinary.storage?.percent}%)
                    </div>
                    <div>
                      <strong>Bandwidth:</strong> {formatBytes(overview.cloudinary.bandwidth?.used ?? 0)} used /{' '}
                      {formatBytes(overview.cloudinary.bandwidth?.remaining ?? 0)} remaining (
                      {overview.cloudinary.bandwidth?.percent}%)
                    </div>
                    <div>
                      <strong>Transformations:</strong> {overview.cloudinary.transformations?.used ?? 0} used /{' '}
                      {overview.cloudinary.transformations?.remaining ?? 0} remaining (
                      {overview.cloudinary.transformations?.percent}%)
                    </div>
                  </>
                ) : (
                  <div>{overview.cloudinary.reason}</div>
                )}
              </div>
            )}

            {detailCard === 'database' && (
              <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>
                <div><strong>Status:</strong> {overview.database.status}</div>
                <div><strong>Connected:</strong> {overview.database.connected ? 'Yes' : 'No'}</div>
                <div><strong>Response Time:</strong> {overview.database.responseTimeMs ?? 'N/A'} ms</div>
                <div><strong>Query Errors:</strong> {overview.database.queryErrors}</div>
                <div><strong>Connection Failures:</strong> {overview.database.connectionFailures}</div>
              </div>
            )}

            {detailCard === 'server' && (
              <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>
                <div><strong>Status:</strong> {overview.server.online ? 'Online' : 'Offline'} ({overview.server.status})</div>
                <div><strong>CPU Usage:</strong> {overview.server.cpuPercent}%</div>
                <div><strong>RAM Usage:</strong> {overview.server.usedMemMb} MB / {overview.server.totalMemMb} MB ({overview.server.ramPercent}%)</div>
                <div><strong>Server Uptime:</strong> {formatUptime(overview.server.uptimeSeconds)}</div>
                <div><strong>Avg API Response Time:</strong> {overview.server.avgApiResponseMs} ms</div>
                <div><strong>Server 5xx Errors:</strong> {overview.server.serverErrors}</div>
              </div>
            )}

            {detailCard === 'errors' && (
              <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>
                <div><strong>Status:</strong> {overview.errorsSummary.status}</div>
                <div><strong>Total Occurrences:</strong> {overview.errorsSummary.totalOccurrences}</div>
                <div><strong>Critical Errors:</strong> {overview.errorsSummary.criticalCount}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
