import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, ExternalLink, FileText, FolderKanban, MapPin, Search } from 'lucide-react';
import type { ProjectItem, PublicSiteData, RoutePath } from '../types/site.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ProjectsPageProps {
  site: PublicSiteData;
  selectedSlug: string | null;
  onSelectProject: (slug: string | null) => void;
  onNavigate: (path: RoutePath) => void;
}

export function ProjectsPage({
  site,
  selectedSlug,
  onSelectProject,
  onNavigate,
}: ProjectsPageProps) {
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const selectedProject: ProjectItem | undefined = selectedSlug
    ? site.projects.find((p) => p.slug === selectedSlug)
    : undefined;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(site.projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [site.projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return site.projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.clientCompany.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [site.projects, category, search]);

  if (selectedProject) {
    const relatedDriveFiles = site.driveFiles.filter((f) => f.projectId === selectedProject.id);
    return (
      <main className="bg-white">
        <section className="border-b border-slate-200 bg-[var(--brand-navy)] py-12 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => onSelectProject(null)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to all projects</span>
            </button>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-orange-300">
              <span>{selectedProject.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedProject.status}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              {selectedProject.name}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
              {selectedProject.clientCompany && <span>Client: {selectedProject.clientCompany}</span>}
              {selectedProject.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-orange-400" />
                  {selectedProject.location}
                </span>
              )}
              {selectedProject.completionDate && (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-4 w-4 text-orange-400" />
                  {selectedProject.completionDate}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {selectedProject.images.length > 0 ? (
                  selectedProject.images.map((img, i) => (
                    <div
                      key={`${img}-${i}`}
                      className={`overflow-hidden rounded-lg border border-slate-200 bg-slate-100 ${
                        i === 0 ? 'sm:col-span-2 h-[380px]' : 'h-56'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        alt={`${selectedProject.name} view ${i + 1}`}
                        className="h-full w-full"
                      />
                    </div>
                  ))
                ) : (
                  <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 sm:col-span-2">
                    Upload project gallery photos from the Admin Dashboard.
                  </div>
                )}
              </div>

              <div className="mt-10">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Project Scope & Summary
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-700 whitespace-pre-line">
                  {selectedProject.description || selectedProject.summary}
                </p>
              </div>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Project Specifications
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <dt className="text-slate-500">Status</dt>
                    <dd className="font-semibold text-slate-900">{selectedProject.status}</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <dt className="text-slate-500">Category</dt>
                    <dd className="font-semibold text-slate-900">{selectedProject.category}</dd>
                  </div>
                  {selectedProject.clientCompany && (
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <dt className="text-slate-500">Client</dt>
                      <dd className="font-semibold text-slate-900">{selectedProject.clientCompany}</dd>
                    </div>
                  )}
                  {selectedProject.location && (
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <dt className="text-slate-500">Location</dt>
                      <dd className="font-semibold text-slate-900">{selectedProject.location}</dd>
                    </div>
                  )}
                  {selectedProject.completionDate && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Completion</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums">
                        {selectedProject.completionDate}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {(selectedProject.driveLinks.length > 0 || relatedDriveFiles.length > 0) && (
                <div className="rounded-lg border border-slate-200 bg-white p-6">
                  <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                    Linked Google Drive Files
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {selectedProject.driveLinks.map((dl, idx) => (
                      <li key={idx}>
                        <a
                          href={dl.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2 text-slate-800 transition-colors hover:border-[var(--brand-orange)]"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="h-4 w-4 shrink-0 text-[var(--brand-orange)]" />
                            <span className="truncate">{dl.label}</span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </a>
                      </li>
                    ))}
                    {relatedDriveFiles.map((df) => (
                      <li key={df.id}>
                        <a
                          href={df.webViewLink || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2 text-slate-800 transition-colors hover:border-[var(--brand-orange)]"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="h-4 w-4 shrink-0 text-[var(--brand-navy)]" />
                            <span className="truncate">{df.name}</span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="w-full rounded-md bg-[var(--brand-orange)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)]"
              >
                Inquire About a Similar Project
              </button>
            </aside>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-[var(--brand-navy)] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-orange-400">Our Projects</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Engineering project portfolio
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Browse verified engineering deliveries, multi-image galleries, completion records, and linked Google Drive documents.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {site.projects.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center">
            <FolderKanban className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
            <h2 className="mt-4 font-display text-2xl font-bold text-[var(--brand-navy)]">
              No projects published yet
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              To keep your corporate record authentic, no sample or invented projects are pre-populated. Use the Admin Dashboard to add real projects, upload photos, and link Google Drive files.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="mt-6 rounded-md bg-[var(--brand-orange)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)]"
            >
              Add Projects in Admin
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      category === cat
                        ? 'bg-white text-[var(--brand-navy)] shadow-sm'
                        : 'text-slate-600 hover:text-[var(--brand-navy)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--brand-orange)] focus:outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No projects match your current filter.
              </p>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((project) => (
                  <article
                    key={project.id}
                    onClick={() => onSelectProject(project.slug)}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-[var(--brand-navy)]"
                  >
                    <div className="h-52 w-full overflow-hidden bg-slate-100">
                      <SafeImage
                        src={project.images[0]}
                        alt={project.name}
                        className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                        fallbackLabel={project.category}
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.status}</span>
                        {project.completionDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{project.completionDate}</span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-2 font-display text-xl font-bold text-[var(--brand-navy)] group-hover:text-[var(--brand-orange)]">
                        {project.name}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-2">
                        {project.summary}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                        <span>{project.clientCompany || project.location || 'View details'}</span>
                        <span className="font-semibold text-[var(--brand-orange)]">Open</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
