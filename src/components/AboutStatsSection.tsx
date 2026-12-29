import { Compass, Eye, Rocket, ShieldCheck, Target } from 'lucide-react';
import { formatNumber } from '../lib/format';
import type { PublicStats } from '../types/infovault';

interface AboutStatsSectionProps {
  stats: PublicStats | null;
}

const PILLARS = [
  {
    icon: Eye,
    title: 'Our Vision',
    text: 'To make reliable local business details, creator portfolios, and essential public information accessible from a single, easy-to-use mobile platform.',
  },
  {
    icon: Target,
    title: 'Our Mission',
    text: 'To connect communities with local shops, service providers, professionals, and emergency resources through clean, location-centered discovery.',
  },
  {
    icon: ShieldCheck,
    title: 'Why InfoVault?',
    text: 'People often jump between multiple apps and scattered contacts to find everyday essentials. InfoVault organizes local discovery, professional identity, and urgent contacts into one calm experience.',
  },
  {
    icon: Compass,
    title: 'Our Goals',
    text: 'Expand verified local listings, empower small businesses and independent creators to present their work cleanly, and continuously refine app speed and usability.',
  },
  {
    icon: Rocket,
    title: 'Our Future Plans',
    text: 'Introduce broader regional coverage, enhanced search tools, richer portfolio sharing options, and ongoing Android and iOS platform updates.',
  },
];

export function AboutStatsSection({ stats }: AboutStatsSectionProps) {
  const statItems = [
    {
      label: 'Total Downloads',
      value: stats ? formatNumber(stats.totalDownloads) : '0',
    },
    {
      label: 'Current App Version',
      value: stats?.currentVersion ? stats.currentVersion : '—',
    },
    {
      label: 'Approved Reviews',
      value: stats ? formatNumber(stats.approvedReviewsCount) : '0',
    },
    {
      label: 'Average Rating',
      value:
        stats && stats.averageRating !== null
          ? `${stats.averageRating.toFixed(1)} / 5`
          : '—',
    },
    {
      label: 'Available Categories',
      value: stats ? formatNumber(stats.categoriesCount) : '5',
    },
  ];

  return (
    <>
      {/* Dynamic Statistics Band */}
      <section aria-label="Live Platform Statistics" className="bg-[#080808] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#FF6500] mb-1.5">Live Portal Metrics</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Download & Community Statistics
              </h2>
            </div>
            <p className="text-xs text-neutral-400">
              All values load live from the InfoVault backend database.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="pt-4 border-t border-neutral-800"
              >
                <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-white">
                  {item.value}
                </div>
                <div className="mt-2 text-xs sm:text-sm text-neutral-400">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About InfoVault Section */}
      <section id="about" className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-[#FF6500] mb-2">About InfoVault</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
                Discover Everything Around You with InfoVault.
              </h2>
              <p className="mt-5 text-base text-neutral-600 leading-relaxed">
                InfoVault is a digital platform designed to connect people with local businesses,
                services, professionals and essential information. Our goal is to make discovering
                and sharing useful local information simple and accessible.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="py-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#F7F7F8] border border-neutral-200/80 flex items-center justify-center shrink-0 text-[#FF6500]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#080808]">{pillar.title}</h3>
                      <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
