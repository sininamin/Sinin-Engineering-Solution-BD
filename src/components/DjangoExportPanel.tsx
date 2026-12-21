import { useEffect, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { api } from '../lib/api.ts';

export function DjangoExportPanel() {
  const [files, setFiles] = useState<Array<{ path: string; size: number }>>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .getDjangoManifest()
      .then((res) => {
        setFiles(res.files);
        if (res.files[0]) {
          setSelectedPath(res.files[0].path);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedPath) return;
    api.getDjangoFile(selectedPath).then((res) => setContent(res.content));
  }, [selectedPath]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
          Python / Django Source Package
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Your workspace also includes a complete modular Python/Django + Bootstrap 5 project inside the <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">django_project/</code> directory (with separate apps for company, services, projects, clients, employees, documents, contact, and gdrive).
        </p>
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading Django source manifest...
        </div>
      ) : files.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">
          No files found in django_project/.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="max-h-[540px] overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 lg:col-span-4">
            {files.map((f) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedPath(f.path)}
                className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left font-mono text-xs transition-colors ${
                  selectedPath === f.path
                    ? 'bg-[var(--brand-navy)] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{f.path}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-950 lg:col-span-8">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-300">
              <span className="font-mono">{selectedPath}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="max-h-[490px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
              {content}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
