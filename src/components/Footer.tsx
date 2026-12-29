import { INFOVAULT_LOGO_SRC } from '../lib/format';
import type { WebsiteSettings } from '../types/infovault';

interface FooterProps {
  settings: WebsiteSettings | null;
  onNavigate: (path: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const tagline = settings?.tagline || 'Everything Around You';
  const copyright = settings?.footer_copyright || '© 2026 InfoVault. All rights reserved.';

  const goSection = (hash: string) => {
    onNavigate('/');
    window.setTimeout(() => {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <footer className="bg-[#080808] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-neutral-800">
          <div className="md:col-span-5">
            <div className="inline-flex bg-white rounded-xl p-2.5">
              <img
                src={INFOVAULT_LOGO_SRC}
                alt="InfoVault"
                referrerPolicy="no-referrer"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#FF6500]">{tagline}</p>
            <p className="mt-2 text-sm text-neutral-400 max-w-sm leading-relaxed">
              Connect with local businesses, showcase your professional portfolio, explore public
              services, and access emergency listings in one platform.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#features')}
                  className="hover:text-white transition-colors"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#how-it-works')}
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#download')}
                  className="hover:text-white transition-colors"
                >
                  Download App
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goSection('#contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white mb-4">Legal & Portal</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms and Conditions
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="text-xs font-medium text-neutral-500 hover:text-[#FF6500] transition-colors underline underline-offset-4"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>{copyright}</p>
          <p>InfoVault Official Website & Android Download Portal</p>
        </div>
      </div>
    </footer>
  );
}
