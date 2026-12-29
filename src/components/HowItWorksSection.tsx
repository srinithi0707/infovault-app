import { useState } from 'react';
import { Landmark, ShieldAlert } from 'lucide-react';
import { PhoneShowcase, type PhoneScreenKey } from './PhoneShowcase';

interface StepItem {
  number: string;
  title: string;
  detail: string;
  screen: PhoneScreenKey;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Download InfoVault from the official website',
    detail: 'Visit the official download section above and tap DOWNLOAD APK for the latest published Android build.',
    screen: 'discover',
  },
  {
    number: '02',
    title: 'Install and open the application',
    detail: 'Open the downloaded APK file on your Android device, complete installation, and launch InfoVault.',
    screen: 'discover',
  },
  {
    number: '03',
    title: 'Select your preferred language',
    detail: 'Choose the language you are most comfortable reading and browsing across the app.',
    screen: 'discover',
  },
  {
    number: '04',
    title: 'Choose your location',
    detail: 'Set your city or local area so InfoVault can surface nearby businesses, services, and essential listings.',
    screen: 'discover',
  },
  {
    number: '05',
    title: 'Explore the home page and available categories',
    detail: 'Browse clean categories spanning local shops, services, portfolios, emergency contacts, and government apps.',
    screen: 'discover',
  },
  {
    number: '06',
    title: 'Discover local shops and services',
    detail: 'Open listings to check phone numbers, addresses, service details, and social media channels.',
    screen: 'business',
  },
  {
    number: '07',
    title: 'Create an account when you want to publish a profile',
    detail: 'Browsing is immediate; sign up whenever you are ready to create and manage your own listing.',
    screen: 'business',
  },
  {
    number: '08',
    title: 'Select Business Profile or Portfolio Profile',
    detail: 'Choose Business Profile to promote a shop or service, or Portfolio Profile to showcase personal skills and content.',
    screen: 'portfolio',
  },
  {
    number: '09',
    title: 'Enter your information and upload images',
    detail: 'Add your contact details, location, work samples or storefront photos, and social links.',
    screen: 'portfolio',
  },
  {
    number: '10',
    title: 'Publish your profile according to the applicable publishing requirements',
    detail: 'Review your profile details carefully and submit to go live under the platform publishing requirements.',
    screen: 'business',
  },
];

export function HowItWorksSection() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const currentStep = STEPS[activeStepIndex];

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-24 bg-[#F7F7F8] border-y border-neutral-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-[#FF6500] mb-2">Step-by-Step Guide</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
            How to Use InfoVault
          </h2>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Select any step below to preview the corresponding screen inside the InfoVault mobile
            app.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Interactive 10-step list */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STEPS.map((step, index) => {
              const isActive = index === activeStepIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStepIndex(index)}
                  className={`text-left p-5 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] ${
                    isActive
                      ? 'bg-[#080808] text-white border-[#080808]'
                      : 'bg-white text-[#080808] border-neutral-200 hover:border-[#FF6500]/60'
                  }`}
                >
                  <div
                    className={`font-mono text-xs font-semibold tabular-nums mb-2 ${
                      isActive ? 'text-[#FF6500]' : 'text-neutral-400'
                    }`}
                  >
                    Step {step.number}
                  </div>
                  <h3 className="text-sm font-bold leading-snug">{step.title}</h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isActive ? 'text-neutral-300' : 'text-neutral-600'
                    }`}
                  >
                    {step.detail}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Synchronized Smartphone Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center">
            <PhoneShowcase
              activeScreen={currentStep.screen}
              onScreenChange={(nextScreen) => {
                const match = STEPS.findIndex((s) => s.screen === nextScreen);
                if (match >= 0) setActiveStepIndex(match);
              }}
              compact
            />
          </div>
        </div>

        {/* Dedicated Guides for Emergency & Government Applications */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#FF6500]/10 text-[#FF6500] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#080808]">Using the Emergency Section</h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Open the Emergency tab from the InfoVault home screen after selecting your location.
              Browse available categories including nearby hospitals, ambulance services, police
              stations, and fire stations to view emergency contact details. Availability and
              accuracy depend on verified listings and your area&apos;s coverage; in life-threatening
              emergencies always dial your official local emergency number directly.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#080808] text-white flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#080808]">
                Using Government Applications
              </h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Navigate to the Government Applications section from the main dashboard to discover
              useful public-service portals, citizen resources, and relevant application
              information organized in one place. Review the provided details to identify the
              official resource you need before submitting any public-service application.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
