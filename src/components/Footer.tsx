import { ExternalLink, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { CompanyInfo, RoutePath } from '../types/site.ts';
import { SafeImage } from './SafeImage.tsx';

interface FooterProps {
  company: CompanyInfo;
  onNavigate: (path: RoutePath) => void;
}

function toWhatsAppHref(num: string): string {
  const digits = num.replace(/\D/g, '');
  const bdDigits = digits.startsWith('0') ? `88${digits}` : digits;
  return `https://wa.me/${bdDigits}`;
}

export function Footer({ company, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-[var(--brand-navy)] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-white p-1">
                <SafeImage
                  src={company.logoUrl}
                  alt={company.name}
                  fit="contain"
                  className="h-full w-full"
                />
              </div>
              <span className="font-display text-lg font-bold text-white">{company.name}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">{company.tagline}</p>
            <div className="mt-4 flex flex-col items-start gap-2">
              {company.facebookUrl && (
                <a
                  href={company.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 transition-colors hover:text-orange-300"
                >
                  <span>Facebook Page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {company.linkedinUrl && (
                <a
                  href={company.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 transition-colors hover:text-orange-300"
                >
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', path: '/' as RoutePath },
                { label: 'About Us', path: '/about' as RoutePath },
                { label: 'Proprietor', path: '/proprietor' as RoutePath },
                { label: 'Employees', path: '/employees' as RoutePath },
                { label: 'Companies We Worked With', path: '/companies' as RoutePath },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Operations & Records</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Our Services', path: '/services' as RoutePath },
                { label: 'Our Projects', path: '/projects' as RoutePath },
                { label: 'Government Documents', path: '/documents' as RoutePath },
                { label: 'Contact Us', path: '/contact' as RoutePath },
                { label: 'Admin Dashboard', path: '/admin' as RoutePath },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 text-sm">
            <h3 className="font-display text-sm font-semibold text-white">Contact & Locations</h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <div>
                <p className="font-medium text-white">Office</p>
                <p className="text-slate-300">{company.officeAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <div>
                <p className="font-medium text-white">Workshop</p>
                <p className="text-slate-300">{company.workshopAddress}</p>
              </div>
            </div>
            <div className="space-y-1.5 pt-1">
              {company.whatsappNumbers.map((num) => (
                <a
                  key={num}
                  href={toWhatsAppHref(num)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 tabular-nums transition-colors hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-orange-400" />
                  <span>{num}</span>
                </a>
              ))}
              {company.emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 break-all transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-orange-400" />
                  <span>{email}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-700/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {year} {company.name}. All rights reserved.</p>
          <p>
            Maps powered by Google Maps Platform ·{' '}
            <a
              href="https://cloud.google.com/maps-platform/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors hover:text-slate-200"
            >
              Terms of Service
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
