import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { INFOVAULT_LOGO_SRC } from '../lib/format';

interface NavbarProps {
  onNavigateHome: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onNavigateHome }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
    onNavigateHome();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand logo */}
        <a
          href="#home"
          onClick={handleLinkClick}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] rounded-lg"
          aria-label="InfoVault Home"
        >
          <img
            src={INFOVAULT_LOGO_SRC}
            alt="InfoVault"
            referrerPolicy="no-referrer"
            className="h-11 w-auto object-contain"
          />
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-700"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleLinkClick}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#080808] relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[#FF6500] after:transition-all after:duration-200 hover:after:w-full transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#download"
            onClick={handleLinkClick}
            className="hidden sm:inline-flex items-center justify-center whitespace-nowrap shrink-0 px-5 py-2.5 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] active:scale-[0.99] rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2"
          >
            Download App
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#080808] hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white">
          <nav
            aria-label="Mobile navigation"
            className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="px-3 py-3 text-base font-medium text-[#080808] hover:bg-neutral-50 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#download"
              onClick={handleLinkClick}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] rounded-lg transition-colors"
            >
              Download App
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
