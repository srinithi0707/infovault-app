import { useState } from 'react';
import {
  Ambulance,
  Briefcase,
  Building2,
  Compass,
  Flame,
  Landmark,
  MapPin,
  Phone,
  Search,
  Share2,
  ShieldAlert,
  Store,
  UserCheck,
  Wifi,
} from 'lucide-react';
import { INFOVAULT_LOGO_SRC } from '../lib/format';

export type PhoneScreenKey = 'discover' | 'business' | 'portfolio' | 'emergency' | 'govt';

interface PhoneShowcaseProps {
  activeScreen?: PhoneScreenKey;
  onScreenChange?: (screen: PhoneScreenKey) => void;
  compact?: boolean;
}

const SCREEN_TABS: Array<{
  key: PhoneScreenKey;
  label: string;
  icon: typeof Compass;
}> = [
  { key: 'discover', label: 'Explore', icon: Compass },
  { key: 'business', label: 'Business', icon: Store },
  { key: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { key: 'emergency', label: 'SOS', icon: ShieldAlert },
  { key: 'govt', label: 'Govt', icon: Landmark },
];

export function PhoneShowcase({
  activeScreen: controlledScreen,
  onScreenChange,
  compact = false,
}: PhoneShowcaseProps) {
  const [internalScreen, setInternalScreen] = useState<PhoneScreenKey>('discover');
  const screen = controlledScreen ?? internalScreen;

  const selectScreen = (next: PhoneScreenKey) => {
    if (onScreenChange) {
      onScreenChange(next);
    } else {
      setInternalScreen(next);
    }
  };

  return (
    <div className="w-full flex flex-col items-center px-2 sm:px-0">
      {/* True flagship 9:19.5 smartphone bezel scaled cleanly for 320px–desktop */}
      <div
        className={`relative w-full ${
          compact ? 'max-w-[290px] sm:max-w-[308px]' : 'max-w-[304px] sm:max-w-[336px]'
        }`}
      >
        {/* Subtle side hardware buttons */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-24 w-[3px] h-7 rounded-l-sm bg-neutral-700"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-36 w-[3px] h-11 rounded-l-sm bg-neutral-700"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-50 w-[3px] h-11 rounded-l-sm bg-neutral-700"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-32 w-[3px] h-14 rounded-r-sm bg-neutral-700"
        />

        {/* Titanium outer frame */}
        <div className="relative bg-[#080808] rounded-[2.6rem] p-[9px] shadow-[0_28px_70px_-20px_rgba(8,8,8,0.32)] ring-1 ring-neutral-700/80">
          {/* Inner screen enforcing true modern 9:19.5 aspect ratio */}
          <div className="relative bg-white rounded-[2.05rem] overflow-hidden flex flex-col aspect-[9/19.2] w-full">
            {/* Status bar with centered camera pill */}
            <div className="relative px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#080808] bg-white shrink-0">
              <span className="tabular-nums tracking-tight">9:41</span>
              <div
                className="w-[74px] h-[20px] rounded-full bg-[#080808] flex items-center justify-end pr-2"
                aria-hidden="true"
              >
                <span className="w-2 h-2 rounded-full bg-neutral-800 ring-1 ring-neutral-700" />
              </div>
              <div className="flex items-center gap-1 text-[#080808]">
                <Wifi className="w-3.5 h-3.5" />
                <span className="inline-flex items-center w-[18px] h-[10px] border border-[#080808] rounded-[2.5px] p-[1px]">
                  <span className="block h-full w-4/5 bg-[#080808] rounded-[1px]" />
                </span>
              </div>
            </div>

            {/* App header inside phone */}
            <div className="px-4 py-2 flex items-center justify-between border-b border-neutral-100 bg-white shrink-0">
              <img
                src={INFOVAULT_LOGO_SRC}
                alt="InfoVault app header"
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain"
              />
              <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-600 shrink-0">
                <MapPin className="w-3 h-3 text-[#FF6500]" />
                <span>Your Area</span>
              </div>
            </div>

            {/* Dynamic App Body */}
            <div className="flex-1 min-h-0 overflow-y-auto bg-[#F7F7F8] p-3 flex flex-col gap-2.5">
              {screen === 'discover' && (
                <>
                  <div className="bg-white rounded-xl px-3 py-2.5 flex items-center gap-2 border border-neutral-200/80 shrink-0">
                    <Search className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span className="text-xs text-neutral-500 truncate">
                      Search shops, services, contacts...
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectScreen('business')}
                      className="bg-white p-3 rounded-xl border border-neutral-200/80 text-left hover:border-[#FF6500] transition-colors"
                    >
                      <Store className="w-4 h-4 text-[#FF6500] mb-1.5" />
                      <div className="text-xs font-bold text-[#080808]">Local Shops</div>
                      <div className="text-[11px] text-neutral-500 leading-tight mt-0.5">
                        Business profiles
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectScreen('portfolio')}
                      className="bg-white p-3 rounded-xl border border-neutral-200/80 text-left hover:border-[#FF6500] transition-colors"
                    >
                      <Briefcase className="w-4 h-4 text-[#080808] mb-1.5" />
                      <div className="text-xs font-bold text-[#080808]">Portfolios</div>
                      <div className="text-[11px] text-neutral-500 leading-tight mt-0.5">
                        Skills & creators
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectScreen('emergency')}
                      className="bg-[#080808] p-3 rounded-xl text-left text-white hover:bg-neutral-900 transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4 text-[#FF6500] mb-1.5" />
                      <div className="text-xs font-bold">Emergency</div>
                      <div className="text-[11px] text-neutral-300 leading-tight mt-0.5">
                        Hospitals & help
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectScreen('govt')}
                      className="bg-white p-3 rounded-xl border border-neutral-200/80 text-left hover:border-[#FF6500] transition-colors"
                    >
                      <Landmark className="w-4 h-4 text-[#FF6500] mb-1.5" />
                      <div className="text-xs font-bold text-[#080808]">Govt Apps</div>
                      <div className="text-[11px] text-neutral-500 leading-tight mt-0.5">
                        Public resources
                      </div>
                    </button>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-neutral-200/80 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#080808] mb-2">
                        Explore Around You
                      </div>
                      <div className="divide-y divide-neutral-100">
                        {[
                          'Service Providers',
                          'Transport & Transit',
                          'Useful Local Places',
                        ].map((label) => (
                          <div
                            key={label}
                            className="flex items-center justify-between py-2 text-[11px]"
                          >
                            <span className="font-medium text-neutral-700">{label}</span>
                            <span className="text-[#FF6500] font-semibold">Browse</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                      <span>Preferred language</span>
                      <span className="font-semibold text-[#080808]">Set location</span>
                    </div>
                  </div>
                </>
              )}

              {screen === 'business' && (
                <div className="flex flex-col gap-2.5 flex-1">
                  <div className="bg-[#080808] rounded-xl p-3.5 text-white shrink-0">
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#FF6500] flex items-center justify-center shrink-0">
                        <Store className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">Business Profile</div>
                        <div className="text-[11px] text-neutral-300 truncate">
                          Promote local shops
                        </div>
                      </div>
                    </div>
                    <div className="h-24 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center px-3 text-center text-[11px] text-neutral-400">
                      Business gallery & storefront photos
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 border border-neutral-200/80 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold text-[#080808]">Profile Includes</div>
                      <div className="flex items-center gap-2.5 text-[11px] text-neutral-700">
                        <Phone className="w-3.5 h-3.5 text-[#FF6500] shrink-0" />
                        <span>Direct phone & contact actions</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[11px] text-neutral-700">
                        <MapPin className="w-3.5 h-3.5 text-[#FF6500] shrink-0" />
                        <span>Location details for nearby discovery</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[11px] text-neutral-700">
                        <Share2 className="w-3.5 h-3.5 text-[#FF6500] shrink-0" />
                        <span>Social links & shareable profile</span>
                      </div>
                    </div>
                    <div className="mt-4 w-full py-2.5 rounded-lg bg-[#FF6500] text-white text-center text-xs font-bold">
                      Publish Business Profile
                    </div>
                  </div>
                </div>
              )}

              {screen === 'portfolio' && (
                <div className="flex flex-col gap-2.5 flex-1">
                  <div className="bg-white rounded-xl p-3.5 border border-neutral-200/80 shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#080808] text-white flex items-center justify-center shrink-0">
                        <UserCheck className="w-5 h-5 text-[#FF6500]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#080808] truncate">
                          Digital Portfolio
                        </div>
                        <div className="text-[11px] text-neutral-500 truncate">
                          Skills & achievements
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className="bg-[#F7F7F8] rounded-lg p-2.5 text-center border border-neutral-200/70">
                        <div className="text-xs font-semibold text-[#080808]">Instagram</div>
                        <div className="text-[10px] text-neutral-500">Connected link</div>
                      </div>
                      <div className="bg-[#F7F7F8] rounded-lg p-2.5 text-center border border-neutral-200/70">
                        <div className="text-xs font-semibold text-[#080808]">YouTube</div>
                        <div className="text-[10px] text-neutral-500">Creator channel</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 border border-neutral-200/80 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#080808] mb-2">Work Samples</div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="aspect-square rounded-lg bg-neutral-100 border border-neutral-200" />
                        <div className="aspect-square rounded-lg bg-[#FF6500]/15 border border-[#FF6500]/25" />
                        <div className="aspect-square rounded-lg bg-[#080808]" />
                      </div>
                      <p className="text-[11px] text-neutral-600 mt-3 leading-relaxed">
                        Present your work cleanly, link social channels, and share one
                        professional identity.
                      </p>
                    </div>
                    <div className="mt-4 w-full py-2.5 rounded-lg bg-[#080808] text-white text-center text-xs font-bold">
                      Share Portfolio
                    </div>
                  </div>
                </div>
              )}

              {screen === 'emergency' && (
                <div className="flex flex-col gap-2 flex-1">
                  <div className="bg-[#080808] text-white rounded-xl p-3.5 shrink-0">
                    <div className="text-xs font-bold mb-0.5">Emergency Directory</div>
                    <div className="text-[11px] text-neutral-300">
                      Location-based essential contacts
                    </div>
                  </div>
                  {[
                    { icon: Building2, title: 'Nearby Hospitals', sub: 'Location-based listings' },
                    { icon: Ambulance, title: 'Ambulance Services', sub: 'Emergency contact details' },
                    { icon: ShieldAlert, title: 'Police Stations', sub: 'Local station directory' },
                    { icon: Flame, title: 'Fire Stations', sub: 'Fire & rescue contacts' },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="bg-white rounded-xl p-2.5 border border-neutral-200/80 flex items-center gap-3 shrink-0"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#FF6500]/10 flex items-center justify-center shrink-0">
                        <item.icon className="w-4 h-4 text-[#FF6500]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#080808] truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-neutral-500">{item.sub}</div>
                      </div>
                    </div>
                  ))}
                  <p className="text-[10px] text-neutral-500 leading-snug px-1 mt-auto pt-1">
                    Availability and accuracy depend on verified listings and location coverage.
                  </p>
                </div>
              )}

              {screen === 'govt' && (
                <div className="flex flex-col gap-2 flex-1">
                  <div className="bg-[#FF6500] text-white rounded-xl p-3.5 shrink-0">
                    <Landmark className="w-5 h-5 mb-1" />
                    <div className="text-xs font-bold">Government Applications</div>
                    <div className="text-[11px] text-white/90">
                      Public-service information hub
                    </div>
                  </div>
                  {[
                    'Public Service Portals',
                    'Application Guides & Details',
                    'Citizen Utility Resources',
                    'Essential Local Information',
                  ].map((label) => (
                    <div
                      key={label}
                      className="bg-white rounded-xl p-3 border border-neutral-200/80 flex items-center justify-between gap-2 shrink-0"
                    >
                      <span className="text-xs font-medium text-[#080808] truncate">{label}</span>
                      <Compass className="w-3.5 h-3.5 text-[#FF6500] shrink-0" />
                    </div>
                  ))}
                  <div className="mt-auto text-[11px] text-neutral-500 px-1 pt-1">
                    Access useful government application details right inside InfoVault.
                  </div>
                </div>
              )}
            </div>

            {/* Crisp 5-column Icon + Label Bottom Tab Bar (never wraps or overflows) */}
            <div className="bg-white border-t border-neutral-200 px-1.5 pt-1.5 pb-1 grid grid-cols-5 gap-0.5 shrink-0">
              {SCREEN_TABS.map((tab) => {
                const active = screen === tab.key;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => selectScreen(tab.key)}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] ${
                      active
                        ? 'text-[#FF6500] bg-[#FF6500]/8'
                        : 'text-neutral-500 hover:text-[#080808]'
                    }`}
                    aria-label={tab.label}
                    aria-pressed={active}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[9.5px] font-semibold leading-none tracking-tight truncate max-w-full">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom gesture home indicator */}
            <div className="bg-white py-1.5 flex justify-center shrink-0" aria-hidden="true">
              <div className="w-24 h-1 rounded-full bg-neutral-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle hint underneath */}
      <p className="mt-3 text-xs text-neutral-500 text-center">
        Tap the icons on the preview to explore InfoVault screens
      </p>
    </div>
  );
}
