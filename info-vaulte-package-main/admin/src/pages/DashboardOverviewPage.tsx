import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { DashboardSkeleton } from '../components/AdminSkeletons';
import { AnalyticsPeriod, DashboardOverviewData } from '../types/admin';

export const DashboardOverviewPage: React.FC = () => {
  const [period, setPeriod] = useState<AnalyticsPeriod>('monthly');
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    adminApi
      .getOverview(period)
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [period]);

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  const maxCustomers = Math.max(1, ...(data?.series.map((s) => s.customers) ?? [1]));
  const maxPayments = Math.max(1, ...(data?.series.map((s) => s.payments) ?? [1]));

  const secondaryCards = [
    {
      label: 'Total Active Users',
      value: (data?.activeCustomers ?? 0).toLocaleString('en-IN'),
      icon: <UserCheck size={20} />,
    },
    {
      label: 'Total Business Profiles',
      value: (data?.totalBusinessProfiles ?? data?.totalShopsAndServices ?? 0).toLocaleString('en-IN'),
      icon: <Store size={20} />,
    },
    {
      label: 'Total Successful Payments',
      value: (data?.totalPaymentsCount ?? 0).toLocaleString('en-IN'),
      icon: <CreditCard size={20} />,
    },
    {
      label: 'Total Pending Payments',
      value: (data?.pendingPayments ?? 0).toLocaleString('en-IN'),
      icon: <Clock size={20} />,
    },
  ];

  const badgeClass = (status: string) => {
    if (status === 'Success') return 'badge badge-success';
    if (status === 'Pending') return 'badge badge-pending';
    return 'badge badge-failed';
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {error && <div className="error-banner">{error}</div>}

      {/* Prominent Hero Statistics */}
      <div className="hero-stat-grid">
        <div className="hero-stat-card">
          <div>
            <div className="summary-label" style={{ fontSize: 13, fontWeight: 700, color: '#6b7280' }}>
              Total Registered Users
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: '#111827', marginTop: 4 }}>
              {(data?.totalCustomers ?? 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 700, marginTop: 4 }}>
              {(data?.activeCustomers ?? 0).toLocaleString('en-IN')} active accounts
            </div>
          </div>
          <div className="summary-icon" style={{ width: 52, height: 52 }}>
            <Users size={26} />
          </div>
        </div>

        <div className="hero-stat-card">
          <div>
            <div className="summary-label" style={{ fontSize: 13, fontWeight: 700, color: '#6b7280' }}>
              Total Revenue Collected
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: '#FF6900', marginTop: 4 }}>
              ₹{(data?.totalPaymentsInr ?? 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12, color: '#4b5563', fontWeight: 600, marginTop: 4 }}>
              {(data?.totalPaymentsCount ?? 0).toLocaleString('en-IN')} verified successful payments
            </div>
          </div>
          <div className="summary-icon" style={{ width: 52, height: 52 }}>
            <IndianRupee size={26} />
          </div>
        </div>
      </div>

      {/* 4 Secondary Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        {secondaryCards.map((c) => (
          <div key={c.label} className="summary-card" style={{ padding: 18 }}>
            <div>
              <div className="summary-label" style={{ fontSize: 12.5 }}>
                {c.label}
              </div>
              <div className="summary-value" style={{ fontSize: 24, marginTop: 4 }}>
                {c.value}
              </div>
            </div>
            <div className="summary-icon" style={{ width: 42, height: 42 }}>
              {c.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Revenue & User Growth Chart */}
      <div className="panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="panel-title">Revenue & User Growth Analytics</h2>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
              Hover bars for exact ₹ revenue, transaction count, and registrations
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

        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-dot customers" />
            <span>User Registrations</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot payments" />
            <span>Revenue Collected (₹)</span>
          </div>
        </div>

        {(data?.series.length ?? 0) === 0 ? (
          <div className="empty-state">No analytics data available for this period.</div>
        ) : (
          <div className="chart-bars" style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.15s' }}>
            {data!.series.map((point) => {
              const custHeight = Math.max(8, Math.round((point.customers / maxCustomers) * 140));
              const payHeight = Math.max(8, Math.round((point.payments / maxPayments) * 140));
              return (
                <div key={point.label} className="chart-col-wrap">
                  <div className="chart-tooltip">
                    {point.label}: {point.customers} users • ₹{point.payments.toLocaleString('en-IN')} ({point.transactions ?? 0} tx)
                  </div>
                  <div className="chart-bar-pair">
                    <div className="bar customers" style={{ height: custHeight }} />
                    <div className="bar payments" style={{ height: payHeight }} />
                  </div>
                  <div className="chart-label">{point.label}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User Analytics & Recent Registrations + Membership Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 14,
        }}
      >
        <div className="panel">
          <h3 className="panel-title">Recent User Registrations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {(data?.recentUsers ?? []).length === 0 ? (
              <div className="empty-state">No users registered yet.</div>
            ) : (
              data!.recentUsers!.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{u.fullName}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>
                      @{u.username} • {u.phoneNumber}
                    </div>
                  </div>
                  <span className={u.accountStatus === 'ACTIVE' ? 'badge badge-success' : 'badge badge-failed'}>
                    {u.accountStatus}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel">
          <h3 className="panel-title">Payment & Membership Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><CheckCircle2 size={14} color="#16A34A" /> Verified Successful Payments</span>
              <strong>{data?.paymentAnalytics?.successful ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Pending Payments</span>
              <strong>{data?.paymentAnalytics?.pending ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Failed Payments</span>
              <strong>{data?.paymentAnalytics?.failed ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>
              <span>Active VIP / Memberships</span>
              <strong>{data?.totalVipMembers ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Portfolios / Career Posters / Emergency</span>
              <strong>
                {data?.totalPortfolios ?? 0} / {data?.totalPosters ?? 0} / {data?.totalEmergency ?? 0}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Recent Transactions</h3>
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>
            Only verified successful payments count toward revenue
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>User Name</th>
                <th>Membership / Service</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentTransactions ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 20 }}>
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                data!.recentTransactions!.map((tx) => (
                  <tr key={tx.transactionId}>
                    <td style={{ fontWeight: 700 }}>{tx.transactionId}</td>
                    <td>{tx.customerName}</td>
                    <td>{tx.planName}</td>
                    <td style={{ fontWeight: 700 }}>₹{tx.amountInr.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={badgeClass(tx.status)}>{tx.status}</span>
                    </td>
                    <td>{new Date(tx.paymentDate).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
