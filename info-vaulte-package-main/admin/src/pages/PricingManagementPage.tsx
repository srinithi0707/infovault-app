import React, { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Save, Tag, Trophy } from 'lucide-react';
import { adminApi } from '../api/adminApi';

interface PricingRow {
  key: string;
  label: string;
  groupName: string;
  priceInr: number;
  rankingTotalInr?: number | null;
  rankingUpgradeInr?: number | null;
  creditsGranted: number;
  description: string | null;
  isActive: boolean;
}

interface AdminRankingRow {
  rank: number;
  rankingId: string;
  targetType: string;
  targetId: string;
  pricingKey: string;
  categoryKey: string;
  district: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  engagementScore: number;
  viewsCount: number;
  likesCount: number;
  reviewsCount: number;
  avgRating: number;
  activatedAt: string;
  expiresAt: string | null;
  isActive: boolean;
  suspiciousFlag: boolean;
  suspiciousReason: string;
}

const RANKING_LOCATIONS = ['All', 'Udumalpet', 'Palani', 'Pollachi', 'Madathukulam'] as const;
const RANKING_CATEGORIES = [
  { key: '', label: 'All Categories' },
  { key: 'shops', label: 'Shops & Stores' },
  { key: 'services', label: 'Business Services' },
  { key: 'clubs', label: 'Clubs' },
  { key: 'events', label: 'Events & Functions' },
  { key: 'education', label: 'Education' },
  { key: 'real_estate', label: 'Real Estate & Construction' },
  { key: 'rooms', label: 'Rooms & Accommodation' },
  { key: 'two_wheeler_transport', label: 'Two-Wheeler & Transport' },
  { key: 'emergency_ambulance', label: 'Ambulance' },
  { key: 'emergency_hospital', label: 'Hospitals' },
  { key: 'career_hub', label: 'Career Hub' },
] as const;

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
  const [draftRankingPrices, setDraftRankingPrices] = useState<Record<string, string>>({});
  const [transactions, setTransactions] = useState<PricingTxRow[]>([]);
  const [credits, setCredits] = useState<CreditSummaryRow[]>([]);
  const [rankings, setRankings] = useState<AdminRankingRow[]>([]);
  const [rankingCategory, setRankingCategory] = useState<string>('');
  const [rankingDistrict, setRankingDistrict] = useState<string>('All');
  const [togglingId, setTogglingId] = useState<string | null>(null);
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

  const loadRankings = async (category = rankingCategory, district = rankingDistrict) => {
    try {
      const rankRes = await adminApi.getAdminRankings({
        category: category || undefined,
        district: district && district !== 'All' ? district : undefined,
      });
      setRankings(rankRes.rankings || []);
    } catch {
      // keep existing rankings if filter fetch fails
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [res, rankRes] = await Promise.all([
        adminApi.getPricingOverview(),
        adminApi.getAdminRankings({
          category: rankingCategory || undefined,
          district: rankingDistrict && rankingDistrict !== 'All' ? rankingDistrict : undefined,
        }),
      ]);
      setPrices(res.prices || []);
      const drafts: Record<string, string> = {};
      const rankDrafts: Record<string, string> = {};
      for (const p of res.prices || []) {
        drafts[p.key] = String(p.priceInr);
        rankDrafts[p.key] = p.rankingTotalInr != null ? String(p.rankingTotalInr) : '';
      }
      setDraftPrices(drafts);
      setDraftRankingPrices(rankDrafts);
      setTransactions(res.transactions || []);
      setCredits(res.creditsSummary || []);
      setRankings(rankRes.rankings || []);
      if (res.stats) setStats(res.stats);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to load pricing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadRankings(rankingCategory, rankingDistrict);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankingCategory, rankingDistrict]);

  const handleSaveRow = async (row: PricingRow, nextActive?: boolean) => {
    setSavingKey(row.key);
    setMessage('');
    try {
      const parsedPrice = Number(draftPrices[row.key] ?? row.priceInr);
      const rawRank = (draftRankingPrices[row.key] ?? '').trim();
      const parsedRank =
        rawRank === ''
          ? null
          : Number.isFinite(Number(rawRank))
            ? Math.max(0, Math.round(Number(rawRank)))
            : row.rankingTotalInr ?? null;
      const updated = await adminApi.updateCategoryPrice(row.key, {
        priceInr: Number.isFinite(parsedPrice) ? Math.max(0, Math.round(parsedPrice)) : row.priceInr,
        rankingTotalInr: parsedRank,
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

  const handleToggleRanking = async (item: AdminRankingRow) => {
    setTogglingId(item.rankingId);
    setMessage('');
    try {
      await adminApi.toggleAdminRankingEligibility(item.rankingId, !item.isActive);
      setRankings((prev) =>
        prev.map((r) => (r.rankingId === item.rankingId ? { ...r, isActive: !item.isActive } : r))
      );
      setMessage(
        `${!item.isActive ? 'Activated' : 'Deactivated'} ranking for "${item.title}".`
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to update ranking status');
    } finally {
      setTogglingId(null);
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
            Manage category-wise Normal &amp; Top Ranking INR prices, Poster Packages (₹10 / ₹55), Global Top 10 rankings, and payment logs.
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
                <th align="left">Normal Price (₹)</th>
                <th align="left">Ranking Total (₹)</th>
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
                    <input
                      type="number"
                      min={0}
                      placeholder="N/A"
                      value={draftRankingPrices[row.key] ?? ''}
                      onChange={(e) =>
                        setDraftRankingPrices((prev) => ({ ...prev, [row.key]: e.target.value }))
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={18} color="#FF6900" /> Global Top 10 &amp; Paid Rankings ({rankings.length})
          </h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select
              value={rankingCategory}
              onChange={(e) => setRankingCategory(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db' }}
            >
              {RANKING_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
            <select
              value={rankingDistrict}
              onChange={(e) => setRankingDistrict(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db' }}
            >
              {RANKING_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
              ))}
            </select>
          </div>
        </div>
        {rankings.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No paid rankings match the selected filters.</p>
        ) : (
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Rank</th>
                <th align="left">Profile / Listing</th>
                <th align="left">Category &amp; Location</th>
                <th align="left">Engagement</th>
                <th align="left">Expiry</th>
                <th align="left">Flags &amp; Status</th>
                <th align="left">Action</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((item) => (
                <tr key={item.rankingId}>
                  <td><strong>#{item.rank}</strong></td>
                  <td>
                    <strong>{item.title}</strong>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{item.subtitle || item.targetType}</div>
                  </td>
                  <td>
                    <div>{item.categoryKey}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{item.district}</div>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    <div><strong>Score: {item.engagementScore.toFixed(1)}</strong></div>
                    <div style={{ color: '#6b7280' }}>
                      {item.viewsCount}v · {item.likesCount}l · {item.reviewsCount}r ({item.avgRating.toFixed(1)}★)
                    </div>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {item.expiresAt ? new Date(item.expiresAt).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: item.isActive ? '#DCFCE7' : '#FEE2E2',
                        color: item.isActive ? '#166534' : '#991B1B',
                      }}
                    >
                      {item.isActive ? 'Active' : 'Disabled'}
                    </span>
                    {item.suspiciousFlag ? (
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 4, color: '#B45309', fontSize: 11, fontWeight: 700 }}>
                        <AlertTriangle size={12} /> {item.suspiciousReason || 'Suspicious'}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleRanking(item)}
                      disabled={togglingId === item.rankingId}
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                    >
                      {item.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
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
