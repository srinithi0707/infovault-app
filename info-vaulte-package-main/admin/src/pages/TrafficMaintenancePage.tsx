import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Power,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { TrafficMaintenanceData } from '../types/admin';

const DURATION_PRESETS = [
  { label: '30 Minutes', minutes: 30 },
  { label: '1 Hour', minutes: 60 },
  { label: '2 Hours', minutes: 120 },
  { label: 'Custom Duration', minutes: -1 },
];

export const TrafficMaintenancePage: React.FC = () => {
  const [data, setData] = useState<TrafficMaintenanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reason, setReason] = useState('');
  const [presetMinutes, setPresetMinutes] = useState<number>(30);
  const [customMinutes, setCustomMinutes] = useState('45');
  const [confirmAction, setConfirmAction] = useState<
    'activate' | 'deactivate' | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const res = await adminApi.getTrafficMaintenance();
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load traffic controls'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 20_000);
    return () => clearInterval(timer);
  }, [loadData]);

  const effectiveDuration =
    presetMinutes === -1 ? Math.max(1, Number(customMinutes) || 0) : presetMinutes;

  const handleConfirmMaintenance = async () => {
    if (!confirmAction) return;
    setSubmitting(true);
    setError('');
    try {
      if (confirmAction === 'activate') {
        await adminApi.activateMaintenance(reason.trim(), effectiveDuration);
        setReason('');
      } else {
        await adminApi.deactivateMaintenance('Reopened by Super Admin');
      }
      setConfirmAction(null);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Maintenance action failed'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleChecklist = async (key: string, completed: boolean) => {
    try {
      await adminApi.toggleCapacityChecklist(key, !completed);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checklist update failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {error && <div className="error-banner">{error}</div>}

      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>
          {data?.maintenance.enabled
            ? 'EMERGENCY MAINTENANCE MODE IS ACTIVE'
            : 'System Operational • Real-time Traffic & Capacity Monitoring'}
        </div>
        <button type="button" className="btn-secondary" onClick={loadData}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* 1. User Capacity & Traffic Summary */}
      <div className="summary-grid">
        <div className="summary-card">
          <div>
            <div className="summary-label">
              User Capacity ({data?.capacity.usagePercent ?? 0}% of{' '}
              {(data?.capacity.plannedCapacity ?? 100000).toLocaleString('en-IN')})
            </div>
            <div className="summary-value">
              {loading
                ? '...'
                : (data?.capacity.totalRegisteredUsers ?? 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12.5, color: '#4b5563', marginTop: 6 }}>
              Active (5m): <strong>{data?.capacity.activeUsers ?? 0}</strong> •
              Concurrent (30s): <strong>{data?.capacity.concurrentUsers ?? 0}</strong>
            </div>
          </div>
          <div className="summary-icon">
            <Users size={26} />
          </div>
        </div>

        <div className="summary-card">
          <div>
            <div className="summary-label">Infrastructure & Traffic</div>
            <div className="summary-value">
              {loading ? '...' : `${data?.traffic.requestsPerMinute ?? 0} req/min`}
            </div>
            <div style={{ fontSize: 12.5, color: '#4b5563', marginTop: 6 }}>
              CPU: <strong>{data?.server.cpuPercent ?? 0}%</strong> • RAM:{' '}
              <strong>{data?.server.ramPercent ?? 0}%</strong> • DB:{' '}
              <strong>{data?.database.responseTimeMs ?? 0} ms</strong>
            </div>
          </div>
          <div className="summary-icon">
            <TrendingUp size={26} />
          </div>
        </div>
      </div>

      {/* 2. Emergency Maintenance Mode Control */}
      <div
        className="panel"
        style={{
          borderColor: data?.maintenance.enabled ? '#dc2626' : '#e5e7eb',
          borderWidth: data?.maintenance.enabled ? 2 : 1,
        }}
      >
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert
              size={20}
              color={data?.maintenance.enabled ? '#dc2626' : '#FF6900'}
            />
            <h2 className="panel-title">Emergency Maintenance Control</h2>
          </div>
          <span
            className={`badge ${
              data?.maintenance.enabled ? 'badge-failed' : 'badge-success'
            }`}
          >
            {data?.maintenance.enabled ? 'Maintenance Active' : 'Operational'}
          </span>
        </div>

        {data?.maintenance.enabled ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                background: '#fee2e2',
                padding: 14,
                borderRadius: 12,
                fontSize: 13.5,
                lineHeight: 1.6,
              }}
            >
              <div>
                <strong>Reason:</strong> {data.maintenance.reason}
              </div>
              <div>
                <strong>Activated By:</strong> {data.maintenance.activatedBy}
              </div>
              <div>
                <strong>Estimated Reopening:</strong>{' '}
                {data.maintenance.endsAt
                  ? new Date(data.maintenance.endsAt).toLocaleString()
                  : 'Manual'}
              </div>
            </div>

            <div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: 'auto', background: '#16a34a' }}
                onClick={() => setConfirmAction('deactivate')}
              >
                <Power size={15} />
                Reopen Application Now
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: 13, color: '#4b5563' }}>
              Last-resort control: temporarily blocks normal customer APIs and
              displays the StoreMate Maintenance Screen while preserving all
              accounts, payments, and database records.
            </p>

            <div className="period-tabs" style={{ alignSelf: 'flex-start' }}>
              {DURATION_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`period-tab ${
                    presetMinutes === p.minutes ? 'active' : ''
                  }`}
                  onClick={() => setPresetMinutes(p.minutes)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {presetMinutes === -1 && (
              <input
                type="number"
                className="form-input"
                style={{ maxWidth: 240 }}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                placeholder="Custom duration in minutes"
              />
            )}

            <input
              type="text"
              className="form-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter maintenance reason (e.g., Database index upgrade)"
            />

            <div>
              <button
                type="button"
                className="btn-danger"
                disabled={!reason.trim() || effectiveDuration <= 0}
                onClick={() => setConfirmAction('activate')}
              >
                <AlertOctagon size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Activate Emergency Maintenance
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Capacity Upgrade Management (100K -> 1M) */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Capacity Upgrade Management</h2>
          <span className="badge badge-pending">
            {data?.upgradeStatus ?? 'Checking...'}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginBottom: 16,
            fontSize: 13,
          }}
        >
          <div style={{ background: '#f5f6f8', padding: 12, borderRadius: 10 }}>
            <div style={{ color: '#6b7280', fontWeight: 600 }}>Current Planned</div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>
              {(data?.capacity.plannedCapacity ?? 100000).toLocaleString('en-IN')} Users
            </div>
          </div>
          <div style={{ background: '#f5f6f8', padding: 12, borderRadius: 10 }}>
            <div style={{ color: '#6b7280', fontWeight: 600 }}>Next Upgrade Target</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#FF6900' }}>
              {(data?.capacity.nextUpgradeTarget ?? 1000000).toLocaleString('en-IN')} Users
            </div>
          </div>
          <div style={{ background: '#f5f6f8', padding: 12, borderRadius: 10 }}>
            <div style={{ color: '#6b7280', fontWeight: 600 }}>Database Size</div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>
              {((data?.database.sizeBytes ?? 0) / 1024).toFixed(1)} KB
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(data?.checklist ?? []).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleToggleChecklist(item.key, item.completed)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #e5e7eb',
                background: item.completed ? '#dcfce7' : '#ffffff',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: 700,
                fontSize: 13.5,
              }}
            >
              <CheckCircle2
                size={18}
                color={item.completed ? '#16a34a' : '#9ca3af'}
              />
              {item.title}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Notification Delivery & Audit Logs */}
      <div className="panel">
        <h2 className="panel-title" style={{ marginBottom: 12 }}>
          Maintenance Notifications & Admin Audit Logs
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Event / Action</th>
                <th>Actor / Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {(data?.notifications ?? []).map((n) => (
                <tr key={n.id}>
                  <td>{new Date(n.createdAt).toLocaleString()}</td>
                  <td>
                    <span className="badge badge-pending">{n.eventType}</span>
                  </td>
                  <td>
                    {n.deliveredCount}/{n.targetCount} customers ({n.status})
                  </td>
                  <td>{n.message}</td>
                </tr>
              ))}
              {(data?.auditLogs ?? []).map((l) => (
                <tr key={l.id}>
                  <td>{new Date(l.createdAt).toLocaleString()}</td>
                  <td>
                    <span className="badge">{l.action}</span>
                  </td>
                  <td>{l.adminUsername}</td>
                  <td>
                    {l.reason} {l.details ? `• ${l.details}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="modal-title">
              {confirmAction === 'activate'
                ? 'Confirm Emergency Maintenance?'
                : 'Confirm Reopen Application?'}
            </h3>
            <p style={{ fontSize: 13.5, color: '#4b5563', lineHeight: 1.6 }}>
              {confirmAction === 'activate'
                ? `This will block customer app access for ${effectiveDuration} minutes and notify registered users. Reason: "${reason}"`
                : 'This will disable maintenance mode, restore customer access, and send a reopening notification.'}
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={submitting}
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  confirmAction === 'activate' ? 'btn-danger' : 'btn-primary'
                }
                style={{ width: 'auto' }}
                disabled={submitting}
                onClick={handleConfirmMaintenance}
              >
                {submitting ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
