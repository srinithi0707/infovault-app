import React, { useEffect, useState } from 'react';
import { RefreshCw, Save, Tag } from 'lucide-react';
import { adminApi } from '../api/adminApi';

interface PricingRow {
  key: string;
  label: string;
  groupName: string;
  priceInr: number;
  creditsGranted: number;
  description: string | null;
  isActive: boolean;
}

interface PricingTxRow {
  id: string;
  userId: string;
  pricingKey: string;
  categoryLabel: string;
  targetType: string;
  amountInr: number;
  status: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  failureReason: string | null;
  createdAt: string;
}

interface CreditSummaryRow {
  userId: string;
  remainingCredits: number;
  totalPurchasedCredits: number;
  updatedAt: string;
}

export const PricingManagementPage: React.FC = () => {
  const [prices, setPrices] = useState<PricingRow[]>([]);
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [transactions, setTransactions] = useState<PricingTxRow[]>([]);
  const [credits, setCredits] = useState<CreditSummaryRow[]>([]);
  const [stats, setStats] = useState({
    totalRevenueInr: 0,
    successfulCount: 0,
    failedCount: 0,
    teamPurchasesCount: 0,
    totalCreditsIssued: 0,
  });
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPricingOverview();
      setPrices(res.prices || []);
      const drafts: Record<string, string> = {};
      for (const p of res.prices || []) {
        drafts[p.key] = String(p.priceInr);
      }
      setDraftPrices(drafts);
      setTransactions(res.transactions || []);
      setCredits(res.creditsSummary || []);
      if (res.stats) setStats(res.stats);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to load pricing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveRow = async (row: PricingRow, nextActive?: boolean) => {
    setSavingKey(row.key);
    setMessage('');
    try {
      const parsedPrice = Number(draftPrices[row.key] ?? row.priceInr);
      const updated = await adminApi.updateCategoryPrice(row.key, {
        priceInr: Number.isFinite(parsedPrice) ? Math.max(0, Math.round(parsedPrice)) : row.priceInr,
        isActive: nextActive !== undefined ? nextActive : row.isActive,
      });
      setPrices((prev) => prev.map((p) => (p.key === row.key ? updated.price : p)));
      setMessage(`Updated "${row.label}" successfully.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update price');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag size={20} color="#FF6900" /> Category Pricing &amp; Poster Packages
          </h2>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 13 }}>
            Manage category-wise INR prices, 10-Poster Package (₹50), Team Profile purchases, and payment logs.
          </p>
        </div>
        <button onClick={loadData} className="btn-secondary" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {message ? (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: '#FFF7ED', color: '#9A3412', fontWeight: 600 }}>
          {message}
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div className="stat-card"><div className="stat-label">Collected Revenue</div><div className="stat-value">₹{stats.totalRevenueInr}</div></div>
        <div className="stat-card"><div className="stat-label">Successful Payments</div><div className="stat-value">{stats.successfulCount}</div></div>
        <div className="stat-card"><div className="stat-label">Failed / Cancelled</div><div className="stat-value">{stats.failedCount}</div></div>
        <div className="stat-card"><div className="stat-label">Team Purchases</div><div className="stat-value">{stats.teamPurchasesCount}</div></div>
        <div className="stat-card"><div className="stat-label">Poster Credits Issued</div><div className="stat-value">{stats.totalCreditsIssued}</div></div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Category Prices (INR)</h3>
        {loading ? (
          <p>Loading prices...</p>
        ) : (
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Category / Package</th>
                <th align="left">Group</th>
                <th align="left">Price (₹)</th>
                <th align="left">Status</th>
                <th align="left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((row) => (
                <tr key={row.key}>
                  <td>
                    <strong>{row.label}</strong>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{row.key}</div>
                  </td>
                  <td>{row.groupName}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      value={draftPrices[row.key] ?? String(row.priceInr)}
                      onChange={(e) =>
                        setDraftPrices((prev) => ({ ...prev, [row.key]: e.target.value }))
                      }
                      style={{ width: 90, padding: '6px 8px', borderRadius: 6, border: '1px solid #d1d5db' }}
                    />
                  </td>
                  <td>
                    <button
                      onClick={() => handleSaveRow(row, !row.isActive)}
                      disabled={savingKey === row.key}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: 'none',
                        cursor: 'pointer',
                        background: row.isActive ? '#DCFCE7' : '#FEE2E2',
                        color: row.isActive ? '#166534' : '#991B1B',
                        fontWeight: 700,
                      }}
                    >
                      {row.isActive ? 'Enabled' : 'Disabled'}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => handleSaveRow(row)}
                      disabled={savingKey === row.key}
                      className="btn-primary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px' }}
                    >
                      <Save size={14} /> Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Recent Payment Transactions</h3>
        {transactions.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No transactions recorded yet.</p>
        ) : (
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Order ID</th>
                <th align="left">Category / Package</th>
                <th align="left">Amount</th>
                <th align="left">Status</th>
                <th align="left">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{tx.razorpayOrderId}</td>
                  <td>{tx.categoryLabel}</td>
                  <td>₹{tx.amountInr}</td>
                  <td>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: tx.status === 'SUCCESS' ? '#DCFCE7' : tx.status === 'PENDING' ? '#FEF3C7' : '#FEE2E2',
                        color: tx.status === 'SUCCESS' ? '#166534' : tx.status === 'PENDING' ? '#92400E' : '#991B1B',
                      }}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td>{new Date(tx.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Purchased Poster / Image Credits</h3>
        {credits.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No poster package credits purchased yet.</p>
        ) : (
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">User ID</th>
                <th align="left">Remaining Credits</th>
                <th align="left">Total Purchased</th>
                <th align="left">Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {credits.map((c) => (
                <tr key={c.userId}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{c.userId}</td>
                  <td>{c.remainingCredits}</td>
                  <td>{c.totalPurchasedCredits}</td>
                  <td>{new Date(c.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
