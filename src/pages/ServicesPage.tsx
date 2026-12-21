import { ArrowRight } from 'lucide-react';
import type { PublicSiteData, RoutePath } from '../types/site.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ServicesPageProps {
  site: PublicSiteData;
  onNavigate: (path: RoutePath) => void;
  onOpenProject: (slug: string) => void;
}

export function ServicesPage({ site, onNavigate, onOpenProject }: ServicesPageProps) {
  const { services, projects } = site;

  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Our Services</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Engineering capabilities across mechanical, electrical, and facility works
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            All services, descriptions, images, and linked projects are fully editable through the Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {services.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
              No services published yet
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Sign in to the Admin Dashboard to add your engineering services and upload imagery.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="mt-6 rounded-md bg-[var(--brand-orange)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
            >
              Open Admin Dashboard
            </button>
          </div>
        ) : (
          <div className="space-y-16">
            {services.map((service, idx) => {
              const linked = projects.filter((p) => service.relatedProjectIds.includes(p.id));
              const isReversed = idx % 2 === 1;
              return (
                <article
                  key={service.id}
                  className="grid grid-cols-1 items-stretch gap-8 border-b border-slate-200 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12"
                >
                  <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}`}>
                    <div className="h-full min-h-[280px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <SafeImage
                        src={service.imageUrl}
                        alt={service.title}
                        className="h-full w-full"
                        fallbackLabel={service.title}
                      />
                    </div>
                  </div>
                  <div className={`flex flex-col justify-center lg:col-span-6 ${isReversed ? 'lg:order-1' : ''}`}>
                    <p className="font-mono text-xs font-medium text-[var(--brand-orange)]">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-navy)]">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-base font-medium text-slate-800">{service.summary}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.description}</p>

                    {linked.length > 0 && (
                      <div className="mt-6 border-t border-slate-200 pt-4">
                        <p className="text-xs font-semibold text-slate-500">Related Projects</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                          {linked.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => onOpenProject(proj.slug)}
                              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand-navy)] underline decoration-slate-300 underline-offset-4 hover:text-[var(--brand-orange)]"
                            >
                              <span>{proj.name}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-7">
                      <button
                        type="button"
                        onClick={() => onNavigate('/contact')}
                        className="inline-flex items-center gap-2 rounded-md bg-[var(--brand-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
                      >
                        <span>Request Quote for This Service</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
