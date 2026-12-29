import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, Search, Trash2, UserPlus, X } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { CustomerRecord, CustomerStatus } from '../types/admin';

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewing, setViewing] = useState<CustomerRecord | null>(null);
  const [editing, setEditing] = useState<CustomerRecord | null>(null);
  const [deleting, setDeleting] = useState<CustomerRecord | null>(null);
  const [creating, setCreating] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newStatus, setNewStatus] = useState<CustomerStatus>('Active');

  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editStatus, setEditStatus] = useState<CustomerStatus>('Active');

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getCustomers({
        search,
        status: statusFilter,
        page,
        pageSize,
      });
      setCustomers(res.customers);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openEdit = (c: CustomerRecord) => {
    setEditing(c);
    setEditName(c.fullName);
    setEditEmail(c.email);
    setEditPhone(c.phone);
    setEditDistrict(c.district);
    setEditStatus(c.status);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await adminApi.updateCustomer(editing.id, {
        fullName: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
        district: editDistrict.trim(),
        status: editStatus,
      });
      setEditing(null);
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.deleteCustomer(deleting.id);
      setDeleting(null);
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.createCustomer({
        fullName: newName.trim(),
        email: newEmail.trim(),
        phone: newPhone.trim(),
        district: newDistrict.trim(),
        status: newStatus,
      });
      setCreating(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewDistrict('');
      setNewStatus('Active');
      fetchCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Registered Customers ({total})</h2>
        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => setCreating(true)}
        >
          <UserPlus size={15} />
          Create Customer
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} color="#6b7280" />
            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Profile</th>
              <th>Customer Name</th>
              <th>Email</th>
              <th>Phone Number</th>
              <th>Registration Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 24 }}>
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 24 }}>
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.id}</td>
                  <td>
                    <img
                      src={c.profileImage}
                      alt={c.fullName}
                      className="avatar-sm"
                    />
                  </td>
                  <td style={{ fontWeight: 700 }}>{c.fullName}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.registrationDate}</td>
                  <td>
                    <span
                      className={`badge ${
                        c.status === 'Active'
                          ? 'badge-success'
                          : c.status === 'Pending'
                          ? 'badge-pending'
                          : 'badge-failed'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        type="button"
                        className="icon-action"
                        onClick={() => setViewing(c)}
                        title="View Customer"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-action"
                        onClick={() => openEdit(c)}
                        title="Edit Customer"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-action"
                        onClick={() => setDeleting(c)}
                        title="Delete Customer"
                      >
                        <Trash2 size={15} color="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="action-btns">
          <button
            type="button"
            className="btn-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* View Modal */}
      {viewing && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Customer Details</h3>
              <button
                type="button"
                className="icon-action"
                onClick={() => setViewing(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <img
                src={viewing.profileImage}
                alt={viewing.fullName}
                style={{ width: 64, height: 64, borderRadius: 32, objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>
                  {viewing.fullName}
                </div>
                <div style={{ color: '#FF6900', fontWeight: 700, fontSize: 13 }}>
                  {viewing.planName}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>
              <div><strong>ID:</strong> {viewing.id}</div>
              <div><strong>Email:</strong> {viewing.email}</div>
              <div><strong>Phone:</strong> {viewing.phone}</div>
              <div><strong>District:</strong> {viewing.district}</div>
              <div><strong>Registered:</strong> {viewing.registrationDate}</div>
              <div><strong>Status:</strong> {viewing.status}</div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleSaveEdit}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Customer</h3>
              <button
                type="button"
                className="icon-action"
                onClick={() => setEditing(null)}
              >
                <X size={16} />
              </button>
            </div>
            <input
              className="form-input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Full Name"
              required
            />
            <input
              className="form-input"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              className="form-input"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder="Phone"
              required
            />
            <input
              className="form-input"
              value={editDistrict}
              onChange={(e) => setEditDistrict(e.target.value)}
              placeholder="District"
              required
            />
            <select
              className="select-input"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as CustomerStatus)}
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="modal-title">Delete Customer Account?</h3>
            <p style={{ fontSize: 13.5, color: '#4b5563' }}>
              Are you sure you want to permanently delete{' '}
              <strong>{deleting.fullName}</strong> ({deleting.id})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmDelete}
              >
                Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Customer Modal */}
      {creating && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleCreateCustomer}>
            <div className="modal-header">
              <h3 className="modal-title">Create New Customer</h3>
              <button
                type="button"
                className="icon-action"
                onClick={() => setCreating(false)}
              >
                <X size={16} />
              </button>
            </div>
            <input
              className="form-input"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full Name"
              required
            />
            <input
              className="form-input"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email Address"
              required
            />
            <input
              className="form-input"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Phone Number"
              required
            />
            <input
              className="form-input"
              value={newDistrict}
              onChange={(e) => setNewDistrict(e.target.value)}
              placeholder="District"
              required
            />
            <select
              className="select-input"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as CustomerStatus)}
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setCreating(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                Create Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
