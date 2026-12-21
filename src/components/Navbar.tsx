import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { CompanyInfo, RoutePath } from '../types/site.ts';
import { SafeImage } from './SafeImage.tsx';

interface NavbarProps {
  company: CompanyInfo;
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
}

const PRIMARY_NAV: Array<{ label: string; path: RoutePath }> = [
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Documents', path: '/documents' },
  { label: 'Admin', path: '/admin' },
];

const MOBILE_NAV: Array<{ label: string; path: RoutePath }> = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Our Services', path: '/services' },
  { label: 'Our Projects', path: '/projects' },
  { label: 'Companies', path: '/companies' },
  { label: 'Employees', path: '/employees' },
  { label: 'Proprietor', path: '/proprietor' },
  { label: 'Government Documents', path: '/documents' },
  { label: 'Contact Us', path: '/contact' },
  { label: 'Admin Dashboard', path: '/admin' },
];

export function Navbar({ company, currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: RoutePath) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      {/* Strict 3-zone top bar: [Brand] — [5 concise nav links] — [1 primary CTA] */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-orange)]"
        >
          <SafeImage
            src={company.logoUrl}
            alt={company.name}
            fit="contain"
            className="h-[50px] w-[55px] shrink-0 rounded"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[var(--brand-navy)] whitespace-nowrap shrink-0">
            {company.shortName}
          </span>
        </button>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {PRIMARY_NAV.map((item) => {
            const active =
              currentPath === item.path ||
              (item.path === '/about' &&
                (currentPath === '/companies' ||
                  currentPath === '/employees' ||
                  currentPath === '/proprietor'));
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[var(--brand-navy)] after:absolute after:inset-x-0 after:-bottom-[18px] after:h-[2px] after:bg-[var(--brand-orange)]'
                    : 'text-slate-600 hover:text-[var(--brand-navy)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="hidden rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)] whitespace-nowrap shrink-0 md:inline-flex"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 text-[var(--brand-navy)] transition-colors hover:bg-slate-50 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <div className="flex flex-col space-y-1">
            {MOBILE_NAV.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`flex min-h-[44px] items-center rounded-md px-3 text-left text-sm font-medium transition-colors ${
                  currentPath === item.path
                    ? 'bg-slate-100 text-[var(--brand-navy)] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
