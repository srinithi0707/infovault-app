import React, { useCallback, useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { SupportMessageRecord, SupportStatus } from '../types/admin';

export const SupportPage: React.FC = () => {
  const [messages, setMessages] = useState<SupportMessageRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<SupportMessageRecord | null>(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getSupportMessages(statusFilter);
      setMessages(res.messages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load support messages'
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const openMessage = (msg: SupportMessageRecord) => {
    setSelected(msg);
    setReplyText(msg.adminReply ?? '');
  };

  const handleUpdate = async (newStatus: SupportStatus) => {
    if (!selected) return;
    setSaving(true);
    try {
      await adminApi.updateSupportMessage(selected.id, {
        status: newStatus,
        adminReply: replyText.trim() || undefined,
      });
      setSelected(null);
      loadMessages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update support message'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Customer Support Messages</h2>
        <select
          className="select-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Phone Number</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Submitted Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 24 }}>
                  Loading support messages...
                </td>
              </tr>
            ) : messages.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 24 }}>
                  No support messages found.
                </td>
              </tr>
            ) : (
              messages.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 700 }}>{m.customerName}</td>
                  <td>{m.phone}</td>
                  <td>{m.email}</td>
                  <td style={{ fontWeight: 700 }}>{m.subject}</td>
                  <td style={{ maxWidth: 220 }}>
                    <span
                      style={{
                        display: 'block',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {m.message}
                    </span>
                  </td>
                  <td>{m.submittedDate}</td>
                  <td>
                    <span
                      className={`badge ${
                        m.status === 'Resolved'
                          ? 'badge-success'
                          : 'badge-pending'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-action"
                      onClick={() => openMessage(m)}
                      title="View & Reply"
                    >
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">{selected.subject}</h3>
              <button
                type="button"
                className="icon-action"
                onClick={() => setSelected(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
              <div>
                <strong>Customer:</strong> {selected.customerName} ({selected.phone})
              </div>
              <div>
                <strong>Email:</strong> {selected.email}
              </div>
              <div>
                <strong>Submitted:</strong> {selected.submittedDate}
              </div>
            </div>

            <div
              style={{
                background: '#f5f6f8',
                padding: 12,
                borderRadius: 10,
                fontSize: 13.5,
                lineHeight: 1.6,
              }}
            >
              {selected.message}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Admin Reply</label>
              <textarea
                className="form-input"
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply to the customer..."
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={saving}
                onClick={() => handleUpdate('Pending')}
              >
                Mark Pending
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ width: 'auto' }}
                disabled={saving}
                onClick={() => handleUpdate('Resolved')}
              >
                {saving ? 'Saving...' : 'Reply & Mark Resolved'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
