import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronRight,
  ExternalLink,
  FileImage,
  FileText,
  Folder,
  Link2,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { DriveLinkedFile, ProjectItem } from '../types/site.ts';
import {
  connectGoogleDrive,
  DEFAULT_DRIVE_EMAIL,
  disconnectGoogleDrive,
  getDriveAccessToken,
  getDriveFileMetadata,
  initDriveAuth,
  listDriveFiles,
  type GoogleDriveApiFile,
} from '../lib/firebaseAuth.ts';
import { ConfirmModal } from './ConfirmModal.tsx';

interface DrivePanelProps {
  linkedFiles: DriveLinkedFile[];
  projects: ProjectItem[];
  onSaveLinkedFiles: (next: DriveLinkedFile[]) => Promise<void>;
  onNotice: (msg: string, tone?: 'ok' | 'error') => void;
}

export function DrivePanel({
  linkedFiles,
  projects,
  onSaveLinkedFiles,
  onNotice,
}: DrivePanelProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [preferredEmail, setPreferredEmail] = useState(DEFAULT_DRIVE_EMAIL);

  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string; name: string }>>([
    { id: 'root', name: 'My Drive' },
  ]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'image' | 'pdf' | 'folder'>('all');
  const [files, setFiles] = useState<GoogleDriveApiFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [driveError, setDriveError] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [pendingImport, setPendingImport] = useState<GoogleDriveApiFile | null>(null);
  const [pendingRemove, setPendingRemove] = useState<DriveLinkedFile | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const currentFolderId = breadcrumbs[breadcrumbs.length - 1]?.id || 'root';

  const fetchFiles = useCallback(
    async (overrideToken?: string) => {
      const activeToken = overrideToken || token || getDriveAccessToken();
      if (!activeToken) return;
      setLoadingFiles(true);
      setDriveError('');
      try {
        const list = await listDriveFiles(activeToken, {
          folderId: currentFolderId,
          search,
          filter,
        });
        setFiles(list);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not load Drive files.';
        if (msg === 'UNAUTHENTICATED') {
          setToken(null);
          setUser(null);
          setDriveError('Your Google Drive session expired. Please sign in again.');
        } else {
          setDriveError(msg);
        }
      } finally {
        setLoadingFiles(false);
      }
    },
    [token, currentFolderId, search, filter]
  );

  useEffect(() => {
    if (token) {
      fetchFiles(token);
    }
  }, [token, currentFolderId, filter, fetchFiles]);

  const handleConnect = async (emailOverride?: string) => {
    setIsConnecting(true);
    setDriveError('');
    try {
      const targetEmail = (emailOverride ?? preferredEmail).trim() || DEFAULT_DRIVE_EMAIL;
      const result = await connectGoogleDrive(targetEmail);
      setUser(result.user);
      setToken(result.accessToken);
      onNotice(`Connected to Google Drive (${result.user.email || targetEmail}).`, 'ok');
    } catch {
      setDriveError('Sign-in was cancelled or blocked. Allow pop-ups and try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSwitchAccount = async () => {
    await disconnectGoogleDrive();
    setToken(null);
    setUser(null);
    setFiles([]);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    await handleConnect(preferredEmail);
  };

  const handleDisconnect = async () => {
    await disconnectGoogleDrive();
    setToken(null);
    setUser(null);
    setFiles([]);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    onNotice('Disconnected from Google Drive.', 'ok');
  };

  const handleConfirmImport = async () => {
    if (!pendingImport) return;
    const file = pendingImport;
    setPendingImport(null);

    const category: DriveLinkedFile['category'] = file.mimeType.startsWith('image/')
      ? 'image'
      : file.mimeType === 'application/pdf'
      ? 'pdf'
      : 'document';

    const existing = linkedFiles.find((f) => f.driveFileId === file.id);
    const entry: DriveLinkedFile = {
      id: existing?.id || `drv-${Date.now()}`,
      driveFileId: file.id,
      name: file.name,
      mimeType: file.mimeType,
      sizeBytes: file.size ? Number(file.size) : undefined,
      modifiedTime: file.modifiedTime,
      webViewLink: file.webViewLink,
      thumbnailLink: file.thumbnailLink,
      projectId: selectedProjectId || null,
      category,
      isPublished: existing?.isPublished ?? false,
      lastRefreshedAt: new Date().toISOString(),
    };

    const next = existing
      ? linkedFiles.map((f) => (f.driveFileId === file.id ? entry : f))
      : [entry, ...linkedFiles];
    await onSaveLinkedFiles(next);
    onNotice(`Linked "${file.name}" from Google Drive.`, 'ok');
  };

  const handleRefreshMetadata = async (item: DriveLinkedFile) => {
    const activeToken = token || getDriveAccessToken();
    if (!activeToken) {
      onNotice('Reconnect Google Drive to refresh file metadata.', 'error');
      return;
    }
    setRefreshingId(item.id);
    try {
      const fresh = await getDriveFileMetadata(activeToken, item.driveFileId);
      const next = linkedFiles.map((f) =>
        f.id === item.id
          ? {
              ...f,
              name: fresh.name,
              mimeType: fresh.mimeType,
              sizeBytes: fresh.size ? Number(fresh.size) : f.sizeBytes,
              modifiedTime: fresh.modifiedTime,
              webViewLink: fresh.webViewLink,
              thumbnailLink: fresh.thumbnailLink,
              lastRefreshedAt: new Date().toISOString(),
            }
          : f
      );
      await onSaveLinkedFiles(next);
      onNotice(`Refreshed details for "${fresh.name}".`, 'ok');
    } catch {
      onNotice('Could not refresh file metadata. Please check Drive access.', 'error');
    } finally {
      setRefreshingId(null);
    }
  };

  const handleTogglePublished = async (id: string) => {
    const next = linkedFiles.map((f) => (f.id === id ? { ...f, isPublished: !f.isPublished } : f));
    await onSaveLinkedFiles(next);
  };

  const handleProjectAssign = async (id: string, projectId: string) => {
    const next = linkedFiles.map((f) => (f.id === id ? { ...f, projectId: projectId || null } : f));
    await onSaveLinkedFiles(next);
  };

  const handleConfirmRemove = async () => {
    if (!pendingRemove) return;
    const next = linkedFiles.filter((f) => f.id !== pendingRemove.id);
    setPendingRemove(null);
    await onSaveLinkedFiles(next);
    onNotice('Removed linked Google Drive record from website (Drive file untouched).', 'ok');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
          Google Drive Integration
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Connect your Google Drive securely to browse folders, link project images and PDF documents, refresh file information, and control publication visibility. Access tokens stay strictly in memory.
        </p>
      </div>

      {isCheckingAuth ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Checking Google Drive connection status...
        </div>
      ) : !token || !user ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[var(--brand-navy)]">
            <Folder className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[var(--brand-navy)]">
            Connect Google Drive
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Grant read-only access so you can browse your Google Drive folders, import project images and PDFs, and refresh file metadata on demand.
          </p>
          <div className="mx-auto mt-4 max-w-sm text-left">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Google Drive Account
            </label>
            <input
              type="email"
              value={preferredEmail}
              onChange={(e) => setPreferredEmail(e.target.value)}
              placeholder={DEFAULT_DRIVE_EMAIL}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[var(--brand-orange)] focus:outline-none"
            />
          </div>
          {driveError && (
            <p className="mt-4 text-sm font-medium text-red-600">{driveError}</p>
          )}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => handleConnect()}
              disabled={isConnecting}
              className="gsi-material-button"
            >
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{isConnecting ? 'Connecting...' : 'Sign in with Google'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700">Connected (read-only)</p>
              <p className="text-sm font-semibold text-slate-900">
                {user.displayName || user.email}
              </p>
              {user.email &&
                preferredEmail &&
                user.email.toLowerCase() !== preferredEmail.toLowerCase() && (
                  <p className="mt-0.5 text-xs text-amber-700">
                    Signed in as {user.email}. Click Switch Account to use {preferredEmail}.
                  </p>
                )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchAccount}
                disabled={isConnecting}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>Switch Account</span>
              </button>
              <button
                type="button"
                onClick={() => fetchFiles()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </button>
            </div>
          </div>

          {/* Folder Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-1 text-xs text-slate-600">
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setBreadcrumbs(breadcrumbs.slice(0, idx + 1))}
                  className="font-medium hover:text-[var(--brand-orange)] hover:underline"
                >
                  {crumb.name}
                </button>
                {idx < breadcrumbs.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
              </span>
            ))}
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {(['all', 'image', 'pdf', 'folder'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded px-3 py-1 text-xs font-semibold capitalize ${
                    filter === f ? 'bg-white text-[var(--brand-navy)] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1 md:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') fetchFiles();
                  }}
                  placeholder="Search file name..."
                  className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-[var(--brand-orange)] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => fetchFiles()}
                className="rounded-md bg-[var(--brand-navy)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                Search
              </button>
            </div>
          </div>

          {driveError && <p className="text-xs font-medium text-red-600">{driveError}</p>}

          {loadingFiles ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Loading files from Google Drive...
            </div>
          ) : files.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              No matching files found in this folder.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Name</th>
                    <th className="py-2 pr-4 font-semibold">Type</th>
                    <th className="py-2 pr-4 font-semibold">Modified</th>
                    <th className="py-2 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {files.map((file) => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                    const isImage = file.mimeType.startsWith('image/');
                    const isPdf = file.mimeType === 'application/pdf';
                    return (
                      <tr key={file.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4">
                          {isFolder ? (
                            <button
                              type="button"
                              onClick={() =>
                                setBreadcrumbs((prev) => [...prev, { id: file.id, name: file.name }])
                              }
                              className="flex items-center gap-2 font-medium text-[var(--brand-navy)] hover:text-[var(--brand-orange)]"
                            >
                              <Folder className="h-4 w-4 text-[var(--brand-orange)]" />
                              <span>{file.name}</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 text-slate-800">
                              {isImage ? (
                                <FileImage className="h-4 w-4 text-sky-600" />
                              ) : isPdf ? (
                                <FileText className="h-4 w-4 text-red-600" />
                              ) : (
                                <FileText className="h-4 w-4 text-slate-400" />
                              )}
                              <span className="max-w-[260px] truncate font-medium">{file.name}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-slate-500">
                          {isFolder ? 'Folder' : isImage ? 'Image' : isPdf ? 'PDF' : 'Document'}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-slate-500 tabular-nums">
                          {file.modifiedTime
                            ? new Date(file.modifiedTime).toLocaleDateString()
                            : '—'}
                        </td>
                        <td className="py-2.5 text-right">
                          {isFolder ? (
                            <button
                              type="button"
                              onClick={() =>
                                setBreadcrumbs((prev) => [...prev, { id: file.id, name: file.name }])
                              }
                              className="text-xs font-semibold text-[var(--brand-navy)] hover:text-[var(--brand-orange)]"
                            >
                              Open
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingImport(file)}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-[var(--brand-orange)]"
                            >
                              <Link2 className="h-3 w-3" />
                              <span>Link File</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Linked Files Table */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">
          Linked Website Files ({linkedFiles.length})
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Choose which linked Google Drive files are assigned to projects and whether they are published on project detail pages.
        </p>

        {linkedFiles.length === 0 ? (
          <p className="mt-6 rounded-md border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
            No Google Drive files linked yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-semibold">File</th>
                  <th className="py-2 pr-4 font-semibold">Project</th>
                  <th className="py-2 pr-4 font-semibold">Visibility</th>
                  <th className="py-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {linkedFiles.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="max-w-[240px] truncate font-medium text-slate-900">
                          {item.name}
                        </span>
                        {item.webViewLink && (
                          <a
                            href={item.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-[var(--brand-orange)]"
                            title="Open in Google Drive"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {item.category.toUpperCase()} · Refreshed{' '}
                        {new Date(item.lastRefreshedAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={item.projectId || ''}
                        onChange={(e) => handleProjectAssign(item.id, e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value="">Unlinked</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(item.id)}
                        className={`rounded px-2.5 py-1 text-xs font-semibold ${
                          item.isPublished
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Private'}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRefreshMetadata(item)}
                          disabled={refreshingId === item.id}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Refresh metadata"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${refreshingId === item.id ? 'animate-spin' : ''}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingRemove(item)}
                          className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          title="Unlink from website"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modals */}
      {pendingImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Link Google Drive file?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Link <strong>{pendingImport.name}</strong> into your website library. Your original Google Drive file will not be modified or deleted.
            </p>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Assign to Project (Optional)
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Keep unassigned for now</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
              >
                Link File
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingRemove)}
        title="Unlink Google Drive file?"
        description={`Remove "${pendingRemove?.name}" from the website list? This does not delete the original file in Google Drive.`}
        confirmLabel="Unlink"
        danger
        onConfirm={handleConfirmRemove}
        onCancel={() => setPendingRemove(null)}
      />
    </div>
  );
}
