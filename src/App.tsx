/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { AboutStatsSection } from './components/AboutStatsSection';
import { AdminPortal } from './components/admin/AdminPortal';
import { ContactSection } from './components/ContactSection';
import { DownloadSection } from './components/DownloadSection';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { HowItWorksSection } from './components/HowItWorksSection';
import { LegalPage } from './components/LegalPage';
import { Navbar } from './components/Navbar';
import { PhoneShowcase } from './components/PhoneShowcase';
import { ReviewsSection } from './components/ReviewsSection';
import { INFOVAULT_LOGO_SRC, formatBytes, formatNumber } from './lib/format';
import type { PublicOverviewResponse, PublicReviewsResponse } from './types/infovault';

function normalizeRoute(pathname: string): '/' | '/admin' | '/privacy' | '/terms' {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') return '/admin';
  if (clean === '/privacy') return '/privacy';
  if (clean === '/terms') return '/terms';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<'/' | '/admin' | '/privacy' | '/terms'>(() =>
    normalizeRoute(window.location.pathname)
  );
  const [overview, setOverview] = useState<PublicOverviewResponse | null>(null);
  const [reviewsData, setReviewsData] = useState<PublicReviewsResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const navigate = useCallback((path: string) => {
    const next = normalizeRoute(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/public/overview', { cache: 'no-store' });
      if (res.ok) {
        setOverview(await res.json());
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/public/reviews', { cache: 'no-store' });
      if (res.ok) {
        setReviewsData(await res.json());
      }
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchReviews();
  }, [fetchOverview, fetchReviews]);

  const refreshPublicData = useCallback(() => {
    fetchOverview();
    fetchReviews();
  }, [fetchOverview, fetchReviews]);

  // Update document title dynamically per route
  useEffect(() => {
    if (route === '/admin') {
      document.title = 'Admin Portal – InfoVault';
    } else if (route === '/privacy') {
      document.title = 'Privacy Policy – InfoVault';
    } else if (route === '/terms') {
      document.title = 'Terms and Conditions – InfoVault';
    } else {
      document.title = 'InfoVault – Everything Around You | Official App Portal';
    }
  }, [route]);

  if (route === '/admin') {
    return (
      <AdminPortal
        onBackToSite={() => navigate('/')}
        onPublicDataChanged={refreshPublicData}
      />
    );
  }

  if (route === '/privacy') {
    return <LegalPage type="privacy" onBack={() => navigate('/')} />;
  }

  if (route === '/terms') {
    return <LegalPage type="terms" onBack={() => navigate('/')} />;
  }

  const latest = overview?.latestVersion ?? null;
  const stats = overview?.stats ?? null;
  const settings = overview?.settings ?? null;
  const description =
    settings?.app_description ||
    'Discover local businesses, showcase your professional portfolio, explore services and access emergency information with InfoVault.';

  return (
    <div className="min-h-screen bg-white text-[#080808] flex flex-col">
      <Navbar onNavigateHome={() => navigate('/')} />

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="relative bg-white overflow-x-clip">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pt-16 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Content */}
              <div className="lg:col-span-7 min-w-0">
                <div className="mb-5 sm:mb-6">
                  <img
                    src={INFOVAULT_LOGO_SRC}
                    alt="InfoVault official logo"
                    referrerPolicy="no-referrer"
                    className="h-20 sm:h-28 w-auto object-contain"
                  />
                </div>

                <h1 className="text-[clamp(2rem,6vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-[#080808] [text-wrap:balance]">
                  Everything Around You,{' '}
                  <span className="text-[#FF6500]">All in One Place.</span>
                </h1>

                <p className="mt-4 sm:mt-5 text-sm sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
                  {description}
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <a
                    href="#download"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-white bg-[#FF6500] hover:bg-[#E05800] active:scale-[0.99] rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2 whitespace-nowrap"
                  >
                    <span>Download for Android</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                  <a
                    href="#features"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[#080808] bg-white hover:bg-neutral-50 border border-neutral-300 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-2 whitespace-nowrap"
                  >
                    <span>Explore InfoVault</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                {/* Quiet unboxed live metadata line */}
                <div className="mt-8 pt-6 border-t border-neutral-200/80 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
                  <span>
                    Latest Version:{' '}
                    <strong className="font-mono tabular-nums text-[#080808]">
                      {latest ? latest.version : 'Pending upload'}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-neutral-300">
                    ·
                  </span>
                  <span>
                    APK Size:{' '}
                    <strong className="font-mono tabular-nums text-[#080808]">
                      {latest ? formatBytes(latest.fileSize) : '—'}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-neutral-300">
                    ·
                  </span>
                  <span>
                    Downloads:{' '}
                    <strong className="font-mono tabular-nums text-[#080808]">
                      {stats ? formatNumber(stats.totalDownloads) : '0'}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Right Interactive Smartphone Mockup */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <PhoneShowcase />
              </div>
            </div>
          </div>
        </section>

        {/* Official App Download Section */}
        <DownloadSection
          overview={overview}
          loading={loadingOverview}
          onDownloadComplete={fetchOverview}
        />

        {/* Features & Benefits */}
        <FeaturesSection />

        {/* How It Works (10 Steps + Emergency/Govt Guides) */}
        <HowItWorksSection />

        {/* Dynamic Statistics + About InfoVault */}
        <AboutStatsSection stats={stats} />

        {/* User Reviews & Ratings */}
        <ReviewsSection data={reviewsData} loading={loadingReviews} />

        {/* Contact Us */}
        <ContactSection settings={settings} />
      </main>

      <Footer settings={settings} onNavigate={navigate} />
    </div>
  );
}
