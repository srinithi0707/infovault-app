import React, { Suspense, useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  CreditCard,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Store,
  Users,
} from 'lucide-react';
import {
  adminApi,
  getStoredAdminToken,
  setStoredAdminToken,
} from './api/adminApi';
import { DashboardSkeleton, TableSkeleton } from './components/AdminSkeletons';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminNavKey, AdminUser } from './types/admin';

const DashboardOverviewPage = React.lazy(() =>
  import('./pages/DashboardOverviewPage').then((m) => ({
    default: m.DashboardOverviewPage,
  }))
);
const PaymentsPage = React.lazy(() =>
  import('./pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage }))
);
const PricingManagementPage = React.lazy(() =>
  import('./pages/PricingManagementPage').then((m) => ({
    default: m.PricingManagementPage,
  }))
);
const UsersPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.UsersPage }))
);
const BusinessProfilesPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.BusinessProfilesPage,
  }))
);
const CareerHubAdminPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.CareerHubAdminPage,
  }))
);
const MembershipsAdminPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.MembershipsAdminPage,
  }))
);
const RevenueAnalyticsPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.RevenueAnalyticsPage,
  }))
);
const AdminNotificationsPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.AdminNotificationsPage,
  }))
);
const AdminSettingsPage = React.lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);

const NAV_ITEMS: { key: AdminNavKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { key: 'users', label: 'Users', icon: <Users size={18} /> },
  {
    key: 'business_profiles',
    label: 'Business Profiles',
    icon: <Store size={18} />,
  },
  { key: 'career_hub', label: 'Career Hub', icon: <Briefcase size={18} /> },
  { key: 'memberships', label: 'Memberships', icon: <Crown size={18} /> },
  {
    key: 'payments',
    label: 'Payments & Transactions',
    icon: <CreditCard size={18} />,
  },
  {
    key: 'pricing',
    label: 'Pricing & Packages',
    icon: <Crown size={18} />,
  },
  {
    key: 'revenue_analytics',
    label: 'Revenue Analytics',
    icon: <BarChart3 size={18} />,
  },
  { key: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
  { key: 'settings', label: 'Settings', icon: <Settings size={18} /> },
];

const VALID_KEYS = new Set<AdminNavKey>(NAV_ITEMS.map((i) => i.key));

function parseNavFromHash(): AdminNavKey {
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AdminNavKey;
  return VALID_KEYS.has(raw) ? raw : 'dashboard';
}

export default function App() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeNav, setActiveNav] = useState<AdminNavKey>(parseNavFromHash);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getStoredAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    adminApi
      .me()
      .then((res) => setAdmin(res.admin))
      .catch(() => {
        setStoredAdminToken(null);
        setAdmin(null);
        window.location.hash = '#/login';
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (!admin) {
        if (window.location.hash !== '#/login') {
          window.location.hash = '#/login';
        }
        return;
      }
      setActiveNav(parseNavFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [admin]);

  const navigateTo = (key: AdminNavKey) => {
    setActiveNav(key);
    setMobileOpen(false);
    window.location.hash = `#/${key}`;
  };

  const handleLogout = () => {
    setStoredAdminToken(null);
    setAdmin(null);
    window.location.hash = '#/login';
  };

  if (checkingAuth) {
    return (
      <div className="login-shell">
        <div className="login-card" style={{ padding: 28 }}>
          <div className="skeleton-el" style={{ height: 22, width: '60%', margin: '0 auto 14px' }} />
          <div className="skeleton-el" style={{ height: 42, width: '100%', marginBottom: 10 }} />
          <div className="skeleton-el" style={{ height: 42, width: '100%' }} />
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminLoginPage
        onLoginSuccess={(u) => {
          setAdmin(u);
          setActiveNav('dashboard');
          window.location.hash = '#/dashboard';
        }}
      />
    );
  }

  const pageTitle =
    NAV_ITEMS.find((item) => item.key === activeNav)?.label ?? 'Dashboard';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand">
            <img
              src="/storemate-logo.jpg"
              alt="InfoVault"
              className="sidebar-logo"
            />
            <div>
              <div className="brand-name">
                <span className="brand-store">Info</span>Vault
              </div>
              <div className="brand-sub">Admin Portal</div>
            </div>
          </div>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`nav-item ${activeNav === item.key ? 'active' : ''}`}
                onClick={() => navigateTo(item.key)}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="admin-profile">
            <div className="admin-avatar">
              {admin.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="admin-name">{admin.fullName}</div>
              <div className="admin-role">{admin.role}</div>
            </div>
          </div>

          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            Admin Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle Menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="page-heading">{pageTitle}</h1>
          </div>
        </header>

        <main className="content">
          <Suspense
            fallback={
              activeNav === 'dashboard' ? <DashboardSkeleton /> : <TableSkeleton rows={6} />
            }
          >
            {activeNav === 'dashboard' && <DashboardOverviewPage />}
            {activeNav === 'users' && <UsersPage />}
            {activeNav === 'business_profiles' && <BusinessProfilesPage />}
            {activeNav === 'career_hub' && <CareerHubAdminPage />}
            {activeNav === 'memberships' && <MembershipsAdminPage />}
            {activeNav === 'payments' && <PaymentsPage />}
            {activeNav === 'pricing' && <PricingManagementPage />}
            {activeNav === 'revenue_analytics' && <RevenueAnalyticsPage />}
            {activeNav === 'notifications' && <AdminNotificationsPage />}
            {activeNav === 'settings' && <AdminSettingsPage />}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
