import React, { useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import { adminApi } from '../api/adminApi';

export const ActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<
    {
      id: string;
      admin_username: string;
      action: string;
      reason: string;
      details: string;
      created_at: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getActivityLogs();
      setLogs(res.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <History size={18} style={{ marginRight: 6 }} />
            Admin Activity & Audit Logs
          </h2>
        </div>
        <button type="button" className="btn-secondary" onClick={loadLogs}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading activity logs...</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">No administrative audit events recorded yet.</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Admin</th>
                <th>Action</th>
                <th>Reason / Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{l.created_at}</td>
                  <td style={{ fontWeight: 700 }}>{l.admin_username}</td>
                  <td>{l.action}</td>
                  <td>{l.details || l.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
