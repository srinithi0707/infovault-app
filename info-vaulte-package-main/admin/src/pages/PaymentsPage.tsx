import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { PaymentRecord } from '../types/admin';

export const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [totalCollected, setTotalCollected] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    adminApi
      .getPayments({ search, status: statusFilter, date: dateFilter })
      .then((res) => {
        if (mounted) {
          setPayments(res.payments);
          setTotalCollected(res.totalCollectedInr);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load payments');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [search, statusFilter, dateFilter]);

  const badgeClass = (status: PaymentRecord['status']) => {
    if (status === 'Success') return 'badge badge-success';
    if (status === 'Pending') return 'badge badge-pending';
    return 'badge badge-failed';
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">Payment Transactions</h2>
        <div style={{ fontWeight: 800, color: '#FF6900', fontSize: 15 }}>
          Total Collected: ₹{totalCollected.toLocaleString('en-IN')}
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} color="#6b7280" />
            <input
              type="text"
              placeholder="Search ID, customer or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

          <input
            type="date"
            className="select-input"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer Name</th>
              <th>Phone Number</th>
              <th>Membership / Plan</th>
              <th>Amount (₹)</th>
              <th>Payment Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                  Loading transactions...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              payments.map((tx) => (
                <tr key={tx.transactionId}>
                  <td style={{ fontWeight: 700 }}>{tx.transactionId}</td>
                  <td>{tx.customerName}</td>
                  <td>{tx.phoneNumber}</td>
                  <td>{tx.planName}</td>
                  <td style={{ fontWeight: 700 }}>
                    ₹{tx.amountInr.toLocaleString('en-IN')}
                  </td>
                  <td>{tx.paymentDate}</td>
                  <td>
                    <span className={badgeClass(tx.status)}>{tx.status}</span>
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
