import React from 'react';

export const DashboardSkeleton: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div className="hero-stat-grid">
      {[0, 1].map((i) => (
        <div key={i} className="summary-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '65%' }}>
            <div className="skeleton-el" style={{ height: 14, width: '70%' }} />
            <div className="skeleton-el" style={{ height: 32, width: '50%' }} />
          </div>
          <div className="skeleton-el" style={{ height: 50, width: 50, borderRadius: 14 }} />
        </div>
      ))}
    </div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: 14,
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="summary-card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '65%' }}>
            <div className="skeleton-el" style={{ height: 12, width: '80%' }} />
            <div className="skeleton-el" style={{ height: 24, width: '45%' }} />
          </div>
          <div className="skeleton-el" style={{ height: 42, width: 42, borderRadius: 12 }} />
        </div>
      ))}
    </div>
    <div className="panel" style={{ padding: 20 }}>
      <div className="skeleton-el" style={{ height: 20, width: 220, marginBottom: 16 }} />
      <div className="skeleton-el" style={{ height: 180, width: '100%' }} />
    </div>
    <div className="panel" style={{ padding: 20 }}>
      <div className="skeleton-el" style={{ height: 20, width: 180, marginBottom: 14 }} />
      {[0, 1, 2, 3].map((r) => (
        <div
          key={r}
          className="skeleton-el"
          style={{ height: 38, width: '100%', marginBottom: 10 }}
        />
      ))}
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="panel" style={{ padding: 20 }}>
    <div className="skeleton-el" style={{ height: 22, width: 200, marginBottom: 16 }} />
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="skeleton-el"
        style={{ height: 40, width: '100%', marginBottom: 10 }}
      />
    ))}
  </div>
);
