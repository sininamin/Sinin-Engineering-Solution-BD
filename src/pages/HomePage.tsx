import { ArrowRight, Building2, FileCheck2, FolderKanban, MessageCircle } from 'lucide-react';
import type { PublicSiteData, RoutePath } from '../types/site.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface HomePageProps {
  site: PublicSiteData;
  onNavigate: (path: RoutePath) => void;
  onOpenProject: (slug: string) => void;
}

function toWhatsAppUrl(num: string, name: string) {
  const digits = num.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `88${digits}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(`Hello ${name}, I would like to discuss an engineering project.`)}`;
}

export function HomePage({ site, onNavigate, onOpenProject }: HomePageProps) {
  const { company, services, projects, clients, documents } = site;
  const featuredProjects = projects.filter((p) => p.isFeatured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const primaryWa = company.whatsappNumbers[0];

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section key="hero" className="relative overflow-hidden bg-[var(--brand-black)] text-white">
            <div className="relative min-h-[540px] w-full lg:min-h-[610px]">
              <SafeImage
                src={company.heroImageUrl}
                alt={company.heroImageAlt || company.name}
                className="absolute inset-0 h-full w-full opacity-55"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(11,37,64,0.95) 0%, rgba(11,37,64,0.82) 48%, rgba(15,20,25,0.45) 100%)',
                }}
              />
              <div className="relative mx-auto flex min-h-[540px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:min-h-[610px] lg:px-8">
                <div className="max-w-2xl animate-fade-in">
                  <div className="mb-6 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-white p-1.5 shadow">
                      <SafeImage
                        src={company.logoUrl}
                        alt={`${company.name} logo`}
                        fit="contain"
                        className="h-full w-full"
                      />
                    </div>
                    <p className="text-sm font-semibold tracking-wide text-orange-400">
                      {company.name}
                    </p>
                  </div>

                  <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                    {company.heroTitle}
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                    {company.heroSubtitle}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onNavigate('/contact')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--brand-orange)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)] whitespace-nowrap"
                    >
                      <span>{company.heroCtaText || 'Request a Consultation'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    {primaryWa && (
                      <a
                        href={toWhatsAppUrl(primaryWa, company.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>WhatsApp {primaryWa}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key="stats" className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 divide-y divide-slate-200 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                {company.stats.map((stat) => (
                  <div key={stat.id} className="px-4 py-8 lg:px-8">
                    <p className="font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{stat.label}</p>
                    <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'intro':
        return (
          <section key="intro" className="bg-white py-20">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-semibold text-[var(--brand-orange)]">Company Overview</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)] sm:text-4xl">
                  {company.introHeading}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-slate-600">{company.introBody}</p>
                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Office Location</p>
                    <p className="mt-1 text-sm font-medium text-slate-900">{company.officeAddress}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Workshop Facility</p>
                    <p className="mt-1 text-sm font-medium text-slate-900">{company.workshopAddress}</p>
                  </div>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => onNavigate('/about')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy)] underline decoration-[var(--brand-orange)] decoration-2 underline-offset-4 hover:text-[var(--brand-orange)]"
                  >
                    <span>Explore About Us</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/proprietor')}
                    className="text-sm font-medium text-slate-600 transition-colors hover:text-[var(--brand-navy)]"
                  >
                    Message from Proprietor
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="h-full min-h-[300px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <SafeImage
                    src={company.workshopImageUrl}
                    alt="Engineering workshop facility"
                    className="h-full w-full"
                    fallbackLabel="Workshop Facility"
                  />
                </div>
              </div>
            </div>
          </section>
        );

      case 'services':
        return (
          <section key="services" className="border-t border-slate-200 bg-slate-50 py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold text-[var(--brand-orange)]">Capabilities</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)] sm:text-4xl">
                    Engineering services built for industrial operations
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy)] hover:text-[var(--brand-orange)] whitespace-nowrap shrink-0"
                >
                  <span>View all services</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {services.length === 0 ? (
                <div className="mt-10 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                  Services can be added and published anytime from the Admin Dashboard.
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {services.map((service, idx) => (
                    <article
                      key={service.id}
                      className={`group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-slate-300 ${
                        idx === 0 ? 'lg:col-span-2' : ''
                      }`}
                    >
                      <div className={`w-full overflow-hidden bg-slate-100 ${idx === 0 ? 'h-64' : 'h-48'}`}>
                        <SafeImage
                          src={service.imageUrl}
                          alt={service.title}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                          fallbackLabel={service.title}
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-display text-xl font-bold text-[var(--brand-navy)]">
                          {String(idx + 1).padStart(2, '0')}. {service.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                          {service.summary}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigate('/services')}
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-orange)] hover:text-[var(--brand-orange-hover)]"
                        >
                          <span>Service details</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key="projects" className="border-t border-slate-200 bg-white py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold text-[var(--brand-orange)]">Portfolio</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)] sm:text-4xl">
                    Featured engineering projects
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/projects')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy)] hover:text-[var(--brand-orange)] whitespace-nowrap shrink-0"
                >
                  <span>Browse portfolio</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {displayProjects.length === 0 ? (
                <div className="mt-10 flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
                  <FolderKanban className="h-9 w-9 text-slate-400" strokeWidth={1.5} />
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--brand-navy)]">
                    Project portfolio ready for your records
                  </h3>
                  <p className="mt-2 max-w-lg text-sm text-slate-600">
                    No projects have been invented or pre-filled. Add verified client projects, upload site photography, and link Google Drive folders directly from the Admin Dashboard.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="mt-6 rounded-md bg-[var(--brand-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
                  >
                    Manage Projects in Admin
                  </button>
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {displayProjects.map((project) => (
                    <article
                      key={project.id}
                      onClick={() => onOpenProject(project.slug)}
                      className="group cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-[var(--brand-navy)]"
                    >
                      <div className="h-48 w-full overflow-hidden bg-slate-100">
                        <SafeImage
                          src={project.images[0]}
                          alt={project.name}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                          fallbackLabel={project.category}
                        />
                      </div>
                      <div className="p-5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.status}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--brand-navy)] group-hover:text-[var(--brand-orange)]">
                          {project.name}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 line-clamp-2">{project.summary}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'clients':
        return (
          <section key="clients" className="border-t border-slate-200 bg-slate-50 py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm font-semibold text-[var(--brand-orange)]">Partners</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)]">
                    Companies we have worked with
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/companies')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-navy)] hover:text-[var(--brand-orange)]"
                >
                  <span>View directory</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {clients.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 sm:flex-row">
                  <div className="flex items-center gap-4">
                    <Building2 className="h-7 w-7 shrink-0 text-slate-400" strokeWidth={1.5} />
                    <div>
                      <p className="font-display text-base font-bold text-[var(--brand-navy)]">
                        Client company showcase
                      </p>
                      <p className="text-sm text-slate-600">
                        Upload verified client logos and completed work summaries via the Admin Dashboard.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Add Client Companies
                  </button>
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {clients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => onNavigate('/companies')}
                      className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-6 text-center transition-colors hover:border-[var(--brand-navy)]"
                    >
                      <SafeImage
                        src={client.logoUrl}
                        alt={client.name}
                        fit="contain"
                        className="h-12 w-full"
                        fallbackLabel={client.name}
                      />
                      <span className="mt-3 text-xs font-semibold text-slate-800">{client.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'documents':
        return (
          <section key="documents" className="border-t border-slate-200 bg-white py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-sm font-semibold text-[var(--brand-orange)]">Compliance</p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)]">
                    Government registration & document verification
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Procurement teams can review the publication status of our Trade License, BIN, and TIN certificates. Original PDFs remain private by default, while redacted public copies can be enabled for verification.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/documents')}
                    className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--brand-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
                  >
                    <FileCheck2 className="h-4 w-4" />
                    <span>Open Verification Page</span>
                  </button>
                </div>
                <div className="lg:col-span-7">
                  <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-display text-base font-bold text-[var(--brand-navy)]">
                            {doc.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {doc.issuingAuthority} ·{' '}
                            {doc.redactedFileName && doc.allowPublicView
                              ? 'Redacted copy available'
                              : 'Protected — upload or enable in Admin'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('/documents')}
                          className="text-sm font-semibold text-[var(--brand-orange)] hover:text-[var(--brand-orange-hover)] whitespace-nowrap shrink-0"
                        >
                          Details
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'cta':
        return (
          <section key="cta" className="bg-[var(--brand-navy)] py-16 text-white">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                  Discuss your next mechanical or electrical requirement
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Reach our Motijheel office or Keranigarj workshop by WhatsApp, email, or the online inquiry form.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--brand-orange)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)] whitespace-nowrap"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {primaryWa && (
                  <a
                    href={toWhatsAppUrl(primaryWa, company.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span className="tabular-nums">{primaryWa}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main>
      {company.homepageSections.filter((s) => s.visible).map((s) => renderSection(s.id))}
    </main>
  );
}
