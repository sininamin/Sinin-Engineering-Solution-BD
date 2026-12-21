import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle, RefreshCw } from 'lucide-react';
import type { PublicSiteData } from '../types/site.ts';
import { api } from '../lib/api.ts';
import { OfficeWorkshopMap } from '../components/OfficeWorkshopMap.tsx';

interface ContactPageProps {
  site: PublicSiteData;
}

function toWhatsAppHref(num: string, name: string): string {
  const digits = num.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `88${digits}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(`Hello ${name}, I am contacting you from your website.`)}`;
}

export function ContactPage({ site }: ContactPageProps) {
  const { company } = site;
  const [activeLocation, setActiveLocation] = useState<'office' | 'workshop'>('office');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: '',
    website: '', // honeypot field for spam protection
    challengeAnswer: '',
  });
  const [challenge, setChallenge] = useState<{ question: string; token: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const loadChallenge = async () => {
    try {
      const next = await api.getContactChallenge();
      setChallenge(next);
    } catch {
      setError('Unable to load verification challenge. Please refresh.');
    }
  };

  useEffect(() => {
    loadChallenge();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setError('');
    setSubmitting(true);
    try {
      await api.submitContact({
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        subject: form.subject,
        message: form.message,
        website: form.website,
        challengeAnswer: Number(form.challengeAnswer),
        challengeToken: challenge.token,
      });
      setSubmitted(true);
      setForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        subject: '',
        message: '',
        website: '',
        challengeAnswer: '',
      });
      loadChallenge();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit message.');
      loadChallenge();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Contact Us</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Reach our Dhaka office & workshop
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {company.businessHours}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Separate Office & Workshop Address Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--brand-orange)]">Office Address</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--brand-navy)]">
                  Motijheel Corporate Office
                </h2>
                <p className="mt-2 text-sm text-slate-700">{company.officeAddress}</p>
              </div>
              <MapPin className="h-6 w-6 shrink-0 text-[var(--brand-navy)]" />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveLocation('office')}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                  activeLocation === 'office'
                    ? 'bg-[var(--brand-navy)] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                Focus on Map
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.officeAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <span>Get Directions</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--brand-orange)]">Workshop Address</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--brand-navy)]">
                  Keranigarj Engineering Workshop
                </h2>
                <p className="mt-2 text-sm text-slate-700">{company.workshopAddress}</p>
              </div>
              <MapPin className="h-6 w-6 shrink-0 text-[var(--brand-orange)]" />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveLocation('workshop')}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                  activeLocation === 'workshop'
                    ? 'bg-[var(--brand-orange)] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                Focus on Map
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.workshopAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <span>Get Directions</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
              Send an Inquiry
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Share your scope, site location, or equipment requirement. Messages go directly to the Admin Dashboard.
            </p>

            {submitted && (
              <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold">Inquiry received</p>
                  <p className="mt-0.5 text-emerald-800">
                    Thank you for contacting {company.name}. Our team will follow up via email or WhatsApp.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Honeypot spam trap */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                    placeholder="you@company.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums focus:border-[var(--brand-orange)] focus:outline-none"
                    placeholder="01XXXXXXXXX"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                    placeholder="Organization"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                  placeholder="Fabrication, electrical panel, HVAC, maintenance..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                  placeholder="Describe your requirement, site location, and timeline."
                />
              </div>

              {challenge && (
                <div className="flex flex-wrap items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
                  <label className="text-sm font-medium text-slate-700">
                    Spam Check: <strong>{challenge.question}</strong>
                  </label>
                  <input
                    required
                    type="number"
                    value={form.challengeAnswer}
                    onChange={(e) => setForm({ ...form, challengeAnswer: e.target.value })}
                    className="w-24 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm tabular-nums focus:border-[var(--brand-orange)] focus:outline-none"
                    placeholder="Answer"
                  />
                  <button
                    type="button"
                    onClick={loadChallenge}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                    title="Refresh question"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !challenge}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--brand-orange)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)] disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Direct Channels + Google Maps */}
          <div className="space-y-6 lg:col-span-6">
            <OfficeWorkshopMap
              officeAddress={company.officeAddress}
              workshopAddress={company.workshopAddress}
              companyName={company.name}
              activeLocation={activeLocation}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">WhatsApp Lines</p>
                <div className="mt-3 space-y-2">
                  {company.whatsappNumbers.map((num) => (
                    <a
                      key={num}
                      href={toWhatsAppHref(num, company.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-navy)] tabular-nums hover:text-[#16a34a]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#16a34a]" />
                      <span>{num}</span>
                    </a>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">Email Addresses</p>
                <div className="mt-3 space-y-2">
                  {company.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="flex items-center gap-2 break-all text-sm font-medium text-[var(--brand-navy)] hover:text-[var(--brand-orange)]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[var(--brand-orange)]" />
                      <span>{email}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {(company.facebookUrl || company.linkedinUrl) && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {company.facebookUrl && (
                  <a
                    href={company.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-5 py-4 text-sm font-semibold text-[var(--brand-navy)] transition-colors hover:border-[var(--brand-orange)]"
                  >
                    <span>Connect on Facebook</span>
                    <ExternalLink className="h-4 w-4 text-[var(--brand-orange)]" />
                  </a>
                )}
                {company.linkedinUrl && (
                  <a
                    href={company.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-5 py-4 text-sm font-semibold text-[var(--brand-navy)] transition-colors hover:border-[var(--brand-orange)]"
                  >
                    <span>Connect on LinkedIn</span>
                    <ExternalLink className="h-4 w-4 text-[var(--brand-orange)]" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
