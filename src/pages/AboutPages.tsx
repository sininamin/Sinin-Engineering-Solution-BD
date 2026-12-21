import { Building2, Download, ExternalLink, Eye, FileCheck2, Lock, User, Users } from 'lucide-react';
import type { PublicSiteData, RoutePath } from '../types/site.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface SubPageProps {
  site: PublicSiteData;
  onNavigate: (path: RoutePath) => void;
  onOpenProject?: (slug: string) => void;
}

function CompanySubNav({
  current,
  onNavigate,
}: {
  current: RoutePath;
  onNavigate: (path: RoutePath) => void;
}) {
  const tabs: Array<{ label: string; path: RoutePath }> = [
    { label: 'About Us', path: '/about' },
    { label: 'Proprietor', path: '/proprietor' },
    { label: 'Employees', path: '/employees' },
    { label: 'Companies', path: '/companies' },
    { label: 'Government Documents', path: '/documents' },
  ];
  return (
    <div className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
        {tabs.map((tab) => (
          <button
            key={tab.path}
            type="button"
            onClick={() => onNavigate(tab.path)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              current === tab.path
                ? 'bg-white text-[var(--brand-navy)] font-semibold shadow-sm'
                : 'text-slate-600 hover:text-[var(--brand-navy)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AboutPage({ site, onNavigate }: SubPageProps) {
  const { company, proprietor } = site;
  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">About Us</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {company.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">{company.tagline}</p>
        </div>
      </section>
      <CompanySubNav current="/about" onNavigate={onNavigate} />

      <section className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
              Company Background
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700 whitespace-pre-line">
              {company.background}
            </p>
            <h3 className="mt-10 font-display text-xl font-bold text-[var(--brand-navy)]">
              Business History
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
              {company.history}
            </p>
          </div>
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{company.mission}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{company.vision}</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">Core Values</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {company.coreValues.map((val, idx) => (
              <div key={val.id} className="rounded-lg border border-slate-200 bg-white p-6">
                <p className="font-mono text-xs text-[var(--brand-orange)]">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-base font-bold text-[var(--brand-navy)]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
            Office & Workshop Facilities
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <figure className="overflow-hidden rounded-lg border border-slate-200">
              <div className="h-72 bg-slate-100">
                <SafeImage
                  src={company.officeImageUrl}
                  alt="Motijheel corporate office"
                  className="h-full w-full"
                />
              </div>
              <figcaption className="p-5">
                <p className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Corporate Office
                </p>
                <p className="mt-1 text-sm text-slate-600">{company.officeAddress}</p>
              </figcaption>
            </figure>
            <figure className="overflow-hidden rounded-lg border border-slate-200">
              <div className="h-72 bg-slate-100">
                <SafeImage
                  src={company.workshopImageUrl}
                  alt="Keranigarj engineering workshop"
                  className="h-full w-full"
                />
              </div>
              <figcaption className="p-5">
                <p className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Fabrication & Servicing Workshop
                </p>
                <p className="mt-1 text-sm text-slate-600">{company.workshopAddress}</p>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-slate-200 bg-slate-50 p-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[var(--brand-orange)]">Leadership</p>
            <h3 className="mt-1 font-display text-xl font-bold text-[var(--brand-navy)]">
              {proprietor.name ? `${proprietor.name} — ${proprietor.designation}` : 'Proprietor Profile'}
            </h3>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              {proprietor.name
                ? proprietor.message.slice(0, 140)
                : 'Add the proprietor photograph, biography, qualifications, and message from the Admin Dashboard.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/proprietor')}
            className="rounded-md bg-[var(--brand-navy)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
          >
            View Proprietor Page
          </button>
        </div>
      </section>
    </main>
  );
}

export function ProprietorPage({ site, onNavigate }: SubPageProps) {
  const { proprietor } = site;
  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Leadership</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Proprietor Profile
          </h1>
        </div>
      </section>
      <CompanySubNav current="/proprietor" onNavigate={onNavigate} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {proprietor.photoUrl ? (
                <SafeImage
                  src={proprietor.photoUrl}
                  alt={proprietor.name || 'Proprietor'}
                  className="aspect-[3/4] w-full"
                />
              ) : (
                <div className="flex aspect-[3/4] flex-col items-center justify-center p-6 text-center text-slate-500">
                  <User className="h-14 w-14 text-slate-400" strokeWidth={1.3} />
                  <p className="mt-3 text-sm font-medium text-slate-700">Proprietor photograph</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Upload the real portrait in Admin → About & Proprietor.
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-8 lg:col-span-8">
            <div>
              <h2 className="font-display text-3xl font-bold text-[var(--brand-navy)]">
                {proprietor.name || 'Proprietor Name (Editable in Admin)'}
              </h2>
              <p className="mt-1 text-base font-medium text-[var(--brand-orange)]">
                {proprietor.designation || 'Proprietor'}
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">Biography</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {proprietor.biography}
              </p>
            </div>

            {proprietor.qualifications.length > 0 && (
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">
                  Qualifications & Credentials
                </h3>
                <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-slate-700">
                  {proprietor.qualifications.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">
                Message from the Proprietor
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-700 whitespace-pre-line">
                {proprietor.message}
              </p>
            </div>

            {!proprietor.name && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="rounded-md bg-[var(--brand-orange)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
              >
                Update Proprietor Profile in Admin
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export function EmployeesPage({ site, onNavigate }: SubPageProps) {
  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Team</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Employee Directory
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Meet our engineers, technicians, and project coordinators. Profiles are managed and reordered from the Admin Dashboard.
          </p>
        </div>
      </section>
      <CompanySubNav current="/employees" onNavigate={onNavigate} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {site.employees.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center">
            <Users className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
            <h2 className="mt-4 font-display text-2xl font-bold text-[var(--brand-navy)]">
              No employee profiles added yet
            </h2>
            <p className="mt-2 max-w-lg text-sm text-slate-600">
              No fictitious staff profiles are listed. Add real employee photographs, designations, departments, experience, and biographies from the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="mt-6 rounded-md bg-[var(--brand-orange)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
            >
              Add Employees in Admin
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {site.employees.map((emp) => (
              <article
                key={emp.id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <SafeImage
                    src={emp.photoUrl}
                    alt={emp.fullName}
                    className="h-full w-full"
                    fallbackLabel={emp.fullName}
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs text-slate-500">
                    {emp.department}
                    {emp.experience ? ` · ${emp.experience}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[var(--brand-navy)]">
                    {emp.fullName}
                  </h2>
                  <p className="text-sm font-semibold text-[var(--brand-orange)]">
                    {emp.designation}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{emp.bio}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export function ClientsPage({ site, onNavigate, onOpenProject }: SubPageProps) {
  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Clients</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Companies We Have Worked With
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Verified client logos, descriptions of work completed, optional links, and associated projects.
          </p>
        </div>
      </section>
      <CompanySubNav current="/companies" onNavigate={onNavigate} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {site.clients.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center">
            <Building2 className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
            <h2 className="mt-4 font-display text-2xl font-bold text-[var(--brand-navy)]">
              No client companies published yet
            </h2>
            <p className="mt-2 max-w-lg text-sm text-slate-600">
              No invented client logos or references are displayed. Upload real client logos and completed work summaries in the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="mt-6 rounded-md bg-[var(--brand-orange)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
            >
              Add Client Companies in Admin
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {site.clients.map((client) => {
              const related = site.projects.filter((p) =>
                client.relatedProjectIds.includes(p.id)
              );
              return (
                <article
                  key={client.id}
                  className="flex flex-col rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div className="flex h-20 items-center justify-center rounded bg-slate-50 p-3">
                    <SafeImage
                      src={client.logoUrl}
                      alt={client.name}
                      fit="contain"
                      className="h-full w-full"
                      fallbackLabel={client.name}
                    />
                  </div>
                  <h2 className="mt-5 font-display text-xl font-bold text-[var(--brand-navy)]">
                    {client.name}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {client.workDescription}
                  </p>
                  {related.length > 0 && onOpenProject && (
                    <div className="mt-4 space-y-1 border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-slate-500">Related Projects</p>
                      {related.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onOpenProject(proj.slug)}
                          className="block text-sm font-medium text-[var(--brand-navy)] hover:text-[var(--brand-orange)]"
                        >
                          {proj.name}
                        </button>
                      ))}
                    </div>
                  )}
                  {client.websiteUrl && (
                    <a
                      href={client.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-orange)] hover:underline"
                    >
                      <span>Visit website</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export function DocumentsPage({ site, onNavigate }: SubPageProps) {
  return (
    <main className="bg-white">
      <section className="bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Compliance & Verification</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Government Documents
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Official Trade License, BIN Certificate, and TIN Certificate records. Original documents remain private by default; redacted public copies can be viewed or downloaded when enabled by administrators.
          </p>
        </div>
      </section>
      <CompanySubNav current="/documents" onNavigate={onNavigate} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {site.documents.map((doc) => {
            const hasPublicRedacted = Boolean(doc.redactedFileName);
            const canView = hasPublicRedacted && doc.allowPublicView;
            const canDownload = hasPublicRedacted && doc.allowPublicDownload;

            return (
              <article
                key={doc.id}
                className="flex flex-col rounded-lg border border-slate-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <FileCheck2 className="h-7 w-7 text-[var(--brand-orange)]" strokeWidth={1.6} />
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Original Private</span>
                  </span>
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-[var(--brand-navy)]">
                  {doc.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">{doc.issuingAuthority}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {doc.description}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <p className="tabular-nums">
                    Updated: {new Date(doc.updatedAt).toLocaleDateString()}
                  </p>
                  <p className="mt-1">
                    Public copy:{' '}
                    {hasPublicRedacted ? doc.redactedFileName : 'Not uploaded yet'}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {canView && (
                    <a
                      href={`/api/documents/${encodeURIComponent(doc.id)}/public`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-navy)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View Redacted PDF</span>
                    </a>
                  )}
                  {canDownload && (
                    <a
                      href={`/api/documents/${encodeURIComponent(doc.id)}/public?download=1`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                  )}
                  {!canView && !canDownload && (
                    <p className="text-xs text-slate-500">
                      Available upon request via office contact or once enabled by Admin.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center">
          <div className="text-sm text-slate-700">
            Administrators can upload replacement original PDFs (kept strictly private) and redacted public PDFs, and toggle View / Download permissions per document.
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)] whitespace-nowrap shrink-0"
          >
            Manage Documents
          </button>
        </div>
      </section>
    </main>
  );
}
