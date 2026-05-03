'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Sun, Eye, Accessibility } from 'lucide-react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/onboarding', label: 'My Journey' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/learn', label: 'Learn' },
  { href: '/assistant', label: 'AI Assistant' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const toggleSimplified = () => {
    const next = !simplified;
    setSimplified(next);
    document.body.classList.toggle('simplified', next);
  };

  const toggleHighContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    document.body.classList.toggle('high-contrast', next);
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      {/* Tricolour top strip */}
      <div className="tricolour-strip" aria-hidden="true" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="VoteMarg — Home">
          <div className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center text-lg" aria-hidden="true">
            🇮🇳
          </div>
          <span className="text-lg font-bold text-gray-900">
            Vote<span style={{ color: 'var(--saffron)' }}>Marg</span>
          </span>
          <span className="hidden sm:block text-xs text-gray-400 font-medium ml-1 border border-gray-200 rounded px-1.5 py-0.5">
            BETA
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(link => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                role="listitem"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
                }`}
                aria-current={active ? 'page' : undefined}
                id={`nav-${link.label.toLowerCase().replace(/\s/g, '-')}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: accessibility + CTA */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSimplified}
            className={`p-2 rounded-lg text-sm transition-all ${simplified ? 'bg-orange-100 text-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
            aria-label={simplified ? 'Disable simplified mode' : 'Enable simplified mode'}
            aria-pressed={simplified}
            id="btn-simplified"
            title="Simplified Mode"
          >
            <Eye size={16} aria-hidden="true" />
          </button>
          <button
            onClick={toggleHighContrast}
            className={`p-2 rounded-lg text-sm transition-all ${highContrast ? 'bg-orange-100 text-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
            aria-label={highContrast ? 'Disable high contrast' : 'Enable high contrast'}
            aria-pressed={highContrast}
            id="btn-contrast"
            title="High Contrast"
          >
            <Accessibility size={16} aria-hidden="true" />
          </button>

          <Link
            href="/onboarding"
            className="hidden sm:inline-flex btn-primary text-sm py-2 px-4 ml-1"
            id="nav-cta"
          >
            Start My Journey
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            id="btn-mobile-menu"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-t border-gray-100 bg-white"
          role="menu"
        >
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  pathname === link.href
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:bg-orange-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/onboarding" className="btn-primary text-sm mt-2" onClick={() => setMobileOpen(false)}>
              Start My Journey
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
