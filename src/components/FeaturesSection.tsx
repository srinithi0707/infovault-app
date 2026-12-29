import {
  Briefcase,
  Building2,
  Compass,
  Landmark,
  MapPin,
  ShieldAlert,
  Store,
} from 'lucide-react';

interface FeatureGroup {
  number: string;
  title: string;
  subtitle: string;
  icon: typeof Store;
  accent: 'orange' | 'black';
  points: string[];
  note?: string;
}

const FEATURES: FeatureGroup[] = [
  {
    number: '01',
    title: 'Business Profile',
    subtitle: 'Give your local shop or service a structured digital presence.',
    icon: Store,
    accent: 'orange',
    points: [
      'Create a professional business profile',
      'Promote local shops and services',
      'Upload business images',
      'Display business information',
      'Add phone numbers and location details',
      'Connect social media accounts',
      'Improve local business visibility',
      'Help customers discover nearby businesses',
      'Share business profile information',
      'Reach potential customers through one platform',
    ],
  },
  {
    number: '02',
    title: 'Portfolio Profile',
    subtitle: 'Build a personal digital showcase for your skills and creator channels.',
    icon: Briefcase,
    accent: 'black',
    points: [
      'Create a professional digital portfolio',
      'Showcase personal skills and talents',
      'Display work samples',
      'Add Instagram and YouTube accounts',
      'Promote yourself as a content creator',
      'Showcase professional achievements',
      'Build your online identity',
      'Make it easier for people to discover your work',
      'Share your portfolio with others',
    ],
  },
  {
    number: '03',
    title: 'Emergency Section',
    subtitle: 'Quickly locate urgent services and emergency contact details near you.',
    icon: ShieldAlert,
    accent: 'orange',
    points: [
      'Find emergency-related services',
      'Discover nearby hospitals',
      'Find ambulance services',
      'Find police stations',
      'Find fire stations',
      'Access emergency contact information',
      'Use location-based emergency discovery',
    ],
    note: 'Please note: the availability and accuracy of emergency listings depend on verified information and location coverage.',
  },
  {
    number: '04',
    title: 'Local Discovery',
    subtitle: 'Find everyday services, transport, and useful places in one app.',
    icon: Compass,
    accent: 'black',
    points: [
      'Discover nearby shops',
      'Find local service providers',
      'Explore transport services',
      'Discover useful places',
      'Find local businesses in one application',
      'Connect with businesses in your area',
    ],
  },
  {
    number: '05',
    title: 'Government Applications',
    subtitle: 'Centralized access to public-service resources and application details.',
    icon: Landmark,
    accent: 'orange',
    points: [
      'Discover government application information',
      'Explore useful government services',
      'Access relevant application information',
      'Find useful public-service resources',
    ],
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#FF6500] mb-2">Features & Benefits</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
              Built for local discovery, professionals, and essential services.
            </h2>
          </div>
          <p className="text-sm text-neutral-600 max-w-md leading-relaxed">
            Five core modules unified inside one fast mobile application designed around your area.
          </p>
        </div>

        {/* Asymmetric Bento layout: first 2 wide, remaining 3 balanced */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            const spanClass =
              idx === 0 || idx === 1 ? 'lg:col-span-6' : 'lg:col-span-4';

            return (
              <article
                key={feature.number}
                className={`${spanClass} bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 flex flex-col justify-between transition-shadow duration-200 hover:shadow-[0_12px_36px_-18px_rgba(8,8,8,0.12)]`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        feature.accent === 'orange'
                          ? 'bg-[#FF6500]/10 text-[#FF6500]'
                          : 'bg-[#080808] text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-sm font-semibold text-neutral-400 tabular-nums">
                      {feature.number}.
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#080808]">{feature.title}</h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                    {feature.subtitle}
                  </p>

                  <ul
                    className={`mt-5 pt-5 border-t border-neutral-100 gap-x-6 gap-y-2.5 text-sm text-neutral-700 ${
                      idx === 0 || idx === 1 ? 'grid grid-cols-1 sm:grid-cols-2' : 'space-y-2.5'
                    }`}
                  >
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 leading-snug">
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1.5 h-1.5 rounded-full bg-[#FF6500] shrink-0"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {feature.note && (
                  <p className="mt-6 pt-4 border-t border-neutral-100 text-xs text-neutral-600 leading-relaxed">
                    {feature.note}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        {/* Highlight strip connecting location & utility */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F7F7F8] border border-neutral-200/70">
            <MapPin className="w-5 h-5 text-[#FF6500] mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-[#080808]">Location-Centered Discovery</h4>
              <p className="text-sm text-neutral-600 mt-1">
                Filter shops, services, and essential contacts directly by your chosen area.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-5 rounded-xl bg-[#F7F7F8] border border-neutral-200/70">
            <Building2 className="w-5 h-5 text-[#080808] mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-[#080808]">One Identity Across Platforms</h4>
              <p className="text-sm text-neutral-600 mt-1">
                Link your contact numbers, Instagram, YouTube, and location in one shareable profile.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
