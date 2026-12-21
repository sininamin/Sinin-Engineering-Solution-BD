import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Code2,
  Eye,
  EyeOff,
  FileCheck2,
  FolderKanban,
  HardDrive,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Palette,
  Plus,
  Save,
  Shield,
  Trash2,
  Upload,
  UserCircle2,
  Users,
  Wrench,
} from 'lucide-react';
import type {
  AdminUserSummary,
  ClientCompany,
  CompanyInfo,
  ContactSubmission,
  DriveLinkedFile,
  EmployeeProfile,
  GovernmentDocument,
  ProjectItem,
  ProprietorProfile,
  PublicSiteData,
  ServiceItem,
} from '../types/site.ts';
import { api, fileToBase64, setAdminToken } from '../lib/api.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { DrivePanel } from '../components/DrivePanel.tsx';
import { DjangoExportPanel } from '../components/DjangoExportPanel.tsx';

interface AdminPageProps {
  onSiteUpdated: (site: PublicSiteData) => void;
}

type TabKey =
  | 'overview'
  | 'brand'
  | 'homepage'
  | 'about'
  | 'services'
  | 'projects'
  | 'clients'
  | 'employees'
  | 'documents'
  | 'drive'
  | 'contact'
  | 'admins'
  | 'django';

const TABS: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'brand', label: 'Brand & Theme', icon: Palette },
  { key: 'homepage', label: 'Homepage', icon: LayoutDashboard },
  { key: 'about', label: 'About & Proprietor', icon: UserCircle2 },
  { key: 'services', label: 'Services', icon: Wrench },
  { key: 'projects', label: 'Projects', icon: FolderKanban },
  { key: 'clients', label: 'Clients', icon: Building2 },
  { key: 'employees', label: 'Employees', icon: Users },
  { key: 'documents', label: 'Gov Documents', icon: FileCheck2 },
  { key: 'drive', label: 'Google Drive', icon: HardDrive },
  { key: 'contact', label: 'Contact & Inbox', icon: Mail },
  { key: 'admins', label: 'Administrators', icon: Shield },
  { key: 'django', label: 'Django Source', icon: Code2 },
];

export function AdminPage({ onSiteUpdated }: AdminPageProps) {
  const [authLoading, setAuthLoading] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [envOverrideActive, setEnvOverrideActive] = useState(false);
  const [hasStoredAdmins, setHasStoredAdmins] = useState(false);
  const [currentUser, setCurrentUser] = useState<AdminUserSummary | null>(null);

  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [clients, setClients] = useState<ClientCompany[]>([]);
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [proprietor, setProprietor] = useState<ProprietorProfile | null>(null);
  const [documents, setDocuments] = useState<GovernmentDocument[]>([]);
  const [driveFiles, setDriveFiles] = useState<DriveLinkedFile[]>([]);
  const [messages, setMessages] = useState<ContactSubmission[]>([]);
  const [admins, setAdmins] = useState<AdminUserSummary[]>([]);

  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);
  const [newAdmin, setNewAdmin] = useState({ username: '', email: '', password: '', role: 'Editor' as 'Owner' | 'Editor' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [newQual, setNewQual] = useState('');

  const showNotice = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    setNotice({ text, tone });
    setTimeout(() => setNotice((prev) => (prev?.text === text ? null : prev)), 4000);
  }, []);

  const loadDashboard = useCallback(async () => {
    const data = await api.getAdminDashboard();
    setCompany(data.site.company);
    setServices(data.site.services);
    setProjects(data.site.projects);
    setClients(data.site.clients);
    setEmployees(data.site.employees);
    setProprietor(data.site.proprietor);
    setDocuments(data.site.documents);
    setDriveFiles(data.site.driveFiles);
    setMessages(data.messages);
    setAdmins(data.admins);
  }, []);

  const syncPublicSite = useCallback(async () => {
    const publicSite = await api.getPublicSite();
    onSiteUpdated(publicSite);
  }, [onSiteUpdated]);

  useEffect(() => {
    api
      .getAuthStatus()
      .then(async (status) => {
        setNeedsBootstrap(status.needsBootstrap);
        setEnvOverrideActive(status.envOverrideActive);
        if (status.authenticated && status.user) {
          setCurrentUser(status.user);
          await loadDashboard();
        }
      })
      .finally(() => setAuthLoading(false));
  }, [loadDashboard]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await api.bootstrapAdmin(authForm);
      setAdminToken(res.token);
      setNeedsBootstrap(false);
      await loadDashboard();
      setHasStoredAdmins(true);
      setCurrentUser(res.user);
    } catch (err) {
      setAdminToken(null);
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await api.loginAdmin({
        username: authForm.username.trim() || 'owner',
        password: authForm.password,
      });
      setAdminToken(res.token);
      await loadDashboard();
      setCurrentUser(res.user);
    } catch (err) {
      setAdminToken(null);
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await api.logoutAdmin().catch(() => {});
    setAdminToken(null);
    setCurrentUser(null);
    setAuthForm({ username: '', email: '', password: '' });
  };

  const handleImageUpload = async (file: File | undefined, onUrl: (url: string) => void) => {
    if (!file) return;
    try {
      const dataBase64 = await fileToBase64(file);
      const uploaded = await api.uploadImage({
        filename: file.name,
        mimeType: file.type,
        dataBase64,
      });
      onUrl(uploaded.url);
      showNotice('Image uploaded successfully. Click Save to apply.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    }
  };

  const saveCompanySection = async () => {
    if (!company) return;
    try {
      const res = await api.saveCompany(company);
      setCompany(res.company);
      await syncPublicSite();
      showNotice('Company settings saved and published.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveServicesList = async (list = services) => {
    try {
      const res = await api.saveServices(list);
      setServices(res.services);
      await syncPublicSite();
      showNotice('Services updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveProjectsList = async (list = projects) => {
    try {
      const res = await api.saveProjects(list);
      setProjects(res.projects);
      await syncPublicSite();
      showNotice('Projects updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveClientsList = async (list = clients) => {
    try {
      const res = await api.saveClients(list);
      setClients(res.clients);
      await syncPublicSite();
      showNotice('Client companies updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveEmployeesList = async (list = employees) => {
    try {
      const normalized = list.map((emp, idx) => ({ ...emp, order: idx + 1 }));
      const res = await api.saveEmployees(normalized);
      setEmployees(res.employees);
      await syncPublicSite();
      showNotice('Employees updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveProprietorProfile = async () => {
    if (!proprietor) return;
    try {
      const res = await api.saveProprietor(proprietor);
      setProprietor(res.proprietor);
      await syncPublicSite();
      showNotice('Proprietor profile updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const saveDocumentsList = async (list = documents) => {
    try {
      const res = await api.saveDocuments(list);
      setDocuments(res.documents);
      await syncPublicSite();
      showNotice('Document settings updated.', 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const handleDocPdfUpload = async (
    documentId: string,
    variant: 'original' | 'redacted',
    file: File | undefined
  ) => {
    if (!file) return;
    try {
      const dataBase64 = await fileToBase64(file);
      const res = await api.uploadDocumentPdf({
        documentId,
        variant,
        filename: file.name,
        dataBase64,
      });
      setDocuments((prev) => prev.map((d) => (d.id === documentId ? res.document : d)));
      await syncPublicSite();
      showNotice(`Uploaded ${variant} PDF for ${res.document.type}.`, 'ok');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'PDF upload failed.', 'error');
    }
  };

  const handleOpenAdminPdf = async (docId: string, variant: 'original' | 'redacted') => {
    try {
      const blob = await api.downloadAdminDocumentBlob(docId, variant);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not open PDF.', 'error');
    }
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  if (authLoading) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center text-sm text-slate-500">
        Loading Admin Dashboard...
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main className="bg-slate-50 py-20">
        <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[var(--brand-navy)] text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[var(--brand-navy)]">
            {needsBootstrap ? 'Create Administrator Account' : 'Administrator Sign-In'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {needsBootstrap
              ? 'First-run setup: create your initial owner account to lock the dashboard and manage Sinin Engineering Solution.'
              : envOverrideActive && !hasStoredAdmins
              ? 'An ADMIN_PASSCODE secret is configured in Settings → Secrets. Enter that passcode in the Password field below to sign in.'
              : 'Sign in with your administrator credentials to customize content, manage uploads, and review inquiries.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {authError}
            </div>
          )}

          <form
            onSubmit={needsBootstrap ? handleBootstrap : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {needsBootstrap
                  ? 'Username'
                  : envOverrideActive
                  ? 'Username (optional with ADMIN_PASSCODE)'
                  : 'Username or Email'}
              </label>
              <input
                required={needsBootstrap || !envOverrideActive}
                type="text"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                placeholder={envOverrideActive && !needsBootstrap ? 'owner (optional)' : 'admin'}
              />
            </div>

            {needsBootstrap && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                  placeholder="sininengineeringsolution78@gmail.com"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {envOverrideActive && !needsBootstrap ? 'ADMIN_PASSCODE / Password' : 'Password'}
              </label>
              <input
                required
                minLength={needsBootstrap ? 8 : 1}
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[var(--brand-orange)] focus:outline-none"
                placeholder={
                  needsBootstrap
                    ? 'Minimum 8 characters'
                    : envOverrideActive
                    ? 'Enter your ADMIN_PASSCODE secret'
                    : 'Enter password'
                }
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-md bg-[var(--brand-orange)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-orange-hover)] disabled:opacity-60"
            >
              {authBusy
                ? 'Please wait...'
                : needsBootstrap
                ? 'Create Owner Account'
                : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!company || !proprietor) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center text-sm text-slate-500">
        Loading workspace data...
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[var(--brand-navy)] truncate">
                Admin Dashboard
              </p>
              <p className="text-xs text-slate-500 truncate">
                {currentUser.username} · {currentUser.role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-red-600"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--brand-navy)] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.key === 'contact' && messages.filter((m) => m.status === 'New').length > 0 && (
                    <span className="ml-auto rounded bg-[var(--brand-orange)] px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                      {messages.filter((m) => m.status === 'New').length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 p-6 lg:p-8">
          {notice && (
            <div
              className={`mb-6 rounded-md border px-4 py-3 text-sm font-medium ${
                notice.tone === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {notice.text}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage {company.name} branding, pages, portfolio records, documents, Google Drive links, and incoming client inquiries without editing code.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Services', value: services.length, tab: 'services' as TabKey },
                  { label: 'Projects', value: projects.length, tab: 'projects' as TabKey },
                  { label: 'Client Companies', value: clients.length, tab: 'clients' as TabKey },
                  { label: 'Employees', value: employees.length, tab: 'employees' as TabKey },
                  { label: 'Gov Documents', value: documents.length, tab: 'documents' as TabKey },
                  { label: 'Drive Files', value: driveFiles.length, tab: 'drive' as TabKey },
                  { label: 'Inquiries', value: messages.length, tab: 'contact' as TabKey },
                  { label: 'Admins', value: admins.length, tab: 'admins' as TabKey },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[var(--brand-orange)]"
                  >
                    <p className="font-display text-3xl font-bold text-[var(--brand-navy)] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600">{stat.label}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brand' && (
            <div className="max-w-3xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Brand, Colors & SEO
                </h2>
                <button
                  type="button"
                  onClick={saveCompanySection}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </button>
              </div>
              <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Company Name</label>
                    <input
                      type="text"
                      value={company.name}
                      onChange={(e) => setCompany({ ...company, name: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Short Header Name</label>
                    <input
                      type="text"
                      value={company.shortName}
                      onChange={(e) => setCompany({ ...company, shortName: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Tagline</label>
                  <input
                    type="text"
                    value={company.tagline}
                    onChange={(e) => setCompany({ ...company, tagline: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4">
                  <div className="h-16 w-16 overflow-hidden rounded border border-slate-200 bg-white p-1">
                    <SafeImage src={company.logoUrl} alt="Logo preview" fit="contain" className="h-full w-full" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Company Logo</p>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload New Logo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setCompany({ ...company, logoUrl: url })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
                  {(['navy', 'black', 'orange', 'surface'] as const).map((colorKey) => (
                    <label key={colorKey} className="block">
                      <span className="mb-1 block text-xs font-semibold capitalize text-slate-700">
                        {colorKey === 'surface' ? 'Background' : `Primary ${colorKey}`}
                      </span>
                      <div className="flex items-center gap-2 rounded-md border border-slate-300 px-2 py-1.5">
                        <input
                          type="color"
                          value={company.theme[colorKey]}
                          onChange={(e) =>
                            setCompany({
                              ...company,
                              theme: { ...company.theme, [colorKey]: e.target.value },
                            })
                          }
                          className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                        />
                        <span className="font-mono text-xs text-slate-600">{company.theme[colorKey]}</span>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">SEO Page Title</label>
                    <input
                      type="text"
                      value={company.seoTitle}
                      onChange={(e) => setCompany({ ...company, seoTitle: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">SEO Meta Description</label>
                    <textarea
                      rows={2}
                      value={company.seoDescription}
                      onChange={(e) => setCompany({ ...company, seoDescription: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'homepage' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Homepage Banner, Stats & Sections
                </h2>
                <button
                  type="button"
                  onClick={saveCompanySection}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Homepage</span>
                </button>
              </div>
              <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">Hero Banner</h3>
                <div className="h-44 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                  <SafeImage src={company.heroImageUrl} alt="Hero banner preview" className="h-full w-full" />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Hero Image</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) =>
                        setCompany({ ...company, heroImageUrl: url })
                      )
                    }
                  />
                </label>
                <div className="grid grid-cols-1 gap-4">
                  <input
                    type="text"
                    value={company.heroTitle}
                    onChange={(e) => setCompany({ ...company, heroTitle: e.target.value })}
                    placeholder="Hero headline"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={company.heroSubtitle}
                    onChange={(e) => setCompany({ ...company, heroSubtitle: e.target.value })}
                    placeholder="Hero subtitle"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={company.heroCtaText}
                    onChange={(e) => setCompany({ ...company, heroCtaText: e.target.value })}
                    placeholder="Primary button label"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Reorder & Show/Hide Homepage Sections
                </h3>
                {company.homepageSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-2.5"
                  >
                    <span className="text-sm font-medium text-slate-800">{sec.label}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCompany({
                            ...company,
                            homepageSections: company.homepageSections.map((s) =>
                              s.id === sec.id ? { ...s, visible: !s.visible } : s
                            ),
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                          sec.visible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        <span>{sec.visible ? 'Visible' : 'Hidden'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCompany({
                            ...company,
                            homepageSections: moveItem(company.homepageSections, idx, -1),
                          })
                        }
                        className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCompany({
                            ...company,
                            homepageSections: moveItem(company.homepageSections, idx, 1),
                          })
                        }
                        className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Company Statistics Strip
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {company.stats.map((st, idx) => (
                    <div key={st.id} className="space-y-2 rounded border border-slate-200 p-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const next = [...company.stats];
                            next[idx] = { ...st, value: e.target.value };
                            setCompany({ ...company, stats: next });
                          }}
                          placeholder="Value"
                          className="w-24 rounded border border-slate-300 px-2 py-1 text-sm font-bold"
                        />
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const next = [...company.stats];
                            next[idx] = { ...st, label: e.target.value };
                            setCompany({ ...company, stats: next });
                          }}
                          placeholder="Label"
                          className="flex-1 rounded border border-slate-300 px-2 py-1 text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        value={st.detail}
                        onChange={(e) => {
                          const next = [...company.stats];
                          next[idx] = { ...st, detail: e.target.value };
                          setCompany({ ...company, stats: next });
                        }}
                        placeholder="Short caption"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  About Us & Proprietor Profile
                </h2>
                <button
                  type="button"
                  onClick={async () => {
                    await saveCompanySection();
                    await saveProprietorProfile();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Both</span>
                </button>
              </div>

              <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">Company Information</h3>
                <textarea
                  rows={3}
                  value={company.background}
                  onChange={(e) => setCompany({ ...company, background: e.target.value })}
                  placeholder="Company background"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <textarea
                    rows={3}
                    value={company.mission}
                    onChange={(e) => setCompany({ ...company, mission: e.target.value })}
                    placeholder="Mission"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={company.vision}
                    onChange={(e) => setCompany({ ...company, vision: e.target.value })}
                    placeholder="Vision"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  value={company.history}
                  onChange={(e) => setCompany({ ...company, history: e.target.value })}
                  placeholder="Business history"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-700">Office Photo</p>
                    <SafeImage src={company.officeImageUrl} alt="Office" className="h-32 w-full rounded border" />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold">
                      <Upload className="h-3 w-3" />
                      <span>Replace Office Photo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setCompany({ ...company, officeImageUrl: url })
                          )
                        }
                      />
                    </label>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-700">Workshop Photo</p>
                    <SafeImage src={company.workshopImageUrl} alt="Workshop" className="h-32 w-full rounded border" />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold">
                      <Upload className="h-3 w-3" />
                      <span>Replace Workshop Photo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setCompany({ ...company, workshopImageUrl: url })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">Proprietor Profile</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-24 w-20 overflow-hidden rounded border border-slate-200 bg-slate-100">
                    <SafeImage src={proprietor.photoUrl} alt="Proprietor" className="h-full w-full" />
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Proprietor Photo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          setProprietor({ ...proprietor, photoUrl: url })
                        )
                      }
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={proprietor.name}
                    onChange={(e) => setProprietor({ ...proprietor, name: e.target.value })}
                    placeholder="Full Name"
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={proprietor.designation}
                    onChange={(e) => setProprietor({ ...proprietor, designation: e.target.value })}
                    placeholder="Designation"
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  value={proprietor.biography}
                  onChange={(e) => setProprietor({ ...proprietor, biography: e.target.value })}
                  placeholder="Biography"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={proprietor.message}
                  onChange={(e) => setProprietor({ ...proprietor, message: e.target.value })}
                  placeholder="Message from the proprietor"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-700">Qualifications</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newQual}
                      onChange={(e) => setNewQual(e.target.value)}
                      placeholder="Add qualification..."
                      className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newQual.trim()) return;
                        setProprietor({
                          ...proprietor,
                          qualifications: [...proprietor.qualifications, newQual.trim()],
                        });
                        setNewQual('');
                      }}
                      className="rounded-md bg-[var(--brand-navy)] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Add
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1 text-sm">
                    {proprietor.qualifications.map((q, idx) => (
                      <li key={idx} className="flex items-center justify-between rounded bg-slate-50 px-3 py-1">
                        <span>{q}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setProprietor({
                              ...proprietor,
                              qualifications: proprietor.qualifications.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-red-600 hover:underline text-xs"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Engineering Services
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setServices([
                        ...services,
                        {
                          id: `srv-${Date.now()}`,
                          title: 'New Service',
                          summary: 'Short service summary',
                          description: '',
                          imageUrl: '',
                          order: services.length + 1,
                          isPublished: true,
                          relatedProjectIds: [],
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Service</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveServicesList()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save All</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {services.map((srv, idx) => (
                  <div key={srv.id} className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500">Service #{idx + 1}</span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={srv.isPublished}
                            onChange={(e) => {
                              const next = [...services];
                              next[idx] = { ...srv, isPublished: e.target.checked };
                              setServices(next);
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() => setServices(services.filter((s) => s.id !== srv.id))}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="md:col-span-3">
                        <SafeImage src={srv.imageUrl} alt={srv.title} className="h-28 w-full rounded border" />
                        <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold">
                          <Upload className="h-3 w-3" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) => {
                                const next = [...services];
                                next[idx] = { ...srv, imageUrl: url };
                                setServices(next);
                              })
                            }
                          />
                        </label>
                      </div>
                      <div className="space-y-2 md:col-span-9">
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...services];
                            next[idx] = { ...srv, title: e.target.value };
                            setServices(next);
                          }}
                          className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={srv.summary}
                          onChange={(e) => {
                            const next = [...services];
                            next[idx] = { ...srv, summary: e.target.value };
                            setServices(next);
                          }}
                          placeholder="Summary"
                          className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <textarea
                          rows={2}
                          value={srv.description}
                          onChange={(e) => {
                            const next = [...services];
                            next[idx] = { ...srv, description: e.target.value };
                            setServices(next);
                          }}
                          placeholder="Full description"
                          className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Project Portfolio
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setProjects([
                        {
                          id: `prj-${Date.now()}`,
                          slug: `project-${Date.now()}`,
                          name: 'New Engineering Project',
                          clientCompany: '',
                          category: 'Mechanical',
                          location: 'Dhaka',
                          completionDate: '',
                          status: 'In Progress',
                          summary: '',
                          description: '',
                          images: [],
                          driveLinks: [],
                          isFeatured: false,
                          isPublished: true,
                        },
                        ...projects,
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveProjectsList()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-orange-hover)]"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save All</span>
                  </button>
                </div>
              </div>

              {projects.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                  No projects added yet. Click <strong>Add Project</strong> to create your first real project entry.
                </div>
              ) : (
                <div className="space-y-4">
                  {projects.map((prj, idx) => (
                    <div key={prj.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          <label className="inline-flex items-center gap-1.5 font-medium">
                            <input
                              type="checkbox"
                              checked={prj.isPublished}
                              onChange={(e) => {
                                const next = [...projects];
                                next[idx] = { ...prj, isPublished: e.target.checked };
                                setProjects(next);
                              }}
                            />
                            Published
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-medium">
                            <input
                              type="checkbox"
                              checked={prj.isFeatured}
                              onChange={(e) => {
                                const next = [...projects];
                                next[idx] = { ...prj, isFeatured: e.target.checked };
                                setProjects(next);
                              }}
                            />
                            Featured on Home
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProjects(projects.filter((p) => p.id !== prj.id))}
                          className="rounded p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={prj.name}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, name: e.target.value };
                            setProjects(next);
                          }}
                          placeholder="Project name"
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={prj.clientCompany}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, clientCompany: e.target.value };
                            setProjects(next);
                          }}
                          placeholder="Client company"
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <input
                          type="text"
                          value={prj.category}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, category: e.target.value };
                            setProjects(next);
                          }}
                          placeholder="Category"
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={prj.location}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, location: e.target.value };
                            setProjects(next);
                          }}
                          placeholder="Location"
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <input
                          type="date"
                          value={prj.completionDate}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, completionDate: e.target.value };
                            setProjects(next);
                          }}
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <select
                          value={prj.status}
                          onChange={(e) => {
                            const next = [...projects];
                            next[idx] = { ...prj, status: e.target.value as ProjectItem['status'] };
                            setProjects(next);
                          }}
                          className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                        >
                          <option value="Planning">Planning</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="On Hold">On Hold</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={prj.summary}
                        onChange={(e) => {
                          const next = [...projects];
                          next[idx] = { ...prj, summary: e.target.value };
                          setProjects(next);
                        }}
                        placeholder="Short summary for portfolio cards"
                        className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
                      />
                      <textarea
                        rows={2}
                        value={prj.description}
                        onChange={(e) => {
                          const next = [...projects];
                          next[idx] = { ...prj, description: e.target.value };
                          setProjects(next);
                        }}
                        placeholder="Full technical scope description"
                        className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        {prj.images.map((img, i) => (
                          <div key={i} className="relative h-16 w-20 overflow-hidden rounded border">
                            <SafeImage src={img} alt="Gallery" className="h-full w-full" />
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...projects];
                                next[idx] = {
                                  ...prj,
                                  images: prj.images.filter((_, imgIdx) => imgIdx !== i),
                                };
                                setProjects(next);
                              }}
                              className="absolute right-0.5 top-0.5 rounded bg-black/70 px-1 text-[10px] text-white"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <label className="inline-flex h-16 cursor-pointer items-center gap-1 rounded border border-dashed border-slate-300 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Add Photo</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) => {
                                const next = [...projects];
                                next[idx] = { ...prj, images: [...prj.images, url] };
                                setProjects(next);
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'clients' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Companies We Worked With
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setClients([
                        ...clients,
                        {
                          id: `cli-${Date.now()}`,
                          name: 'Client Company Name',
                          logoUrl: '',
                          workDescription: '',
                          websiteUrl: '',
                          relatedProjectIds: [],
                          isPublished: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Company</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveClientsList()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save All</span>
                  </button>
                </div>
              </div>
              {clients.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                  No client companies added yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {clients.map((cli, idx) => (
                    <div key={cli.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex items-center justify-between">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={cli.isPublished}
                            onChange={(e) => {
                              const next = [...clients];
                              next[idx] = { ...cli, isPublished: e.target.checked };
                              setClients(next);
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() => setClients(clients.filter((c) => c.id !== cli.id))}
                          className="text-red-600 hover:bg-red-50 rounded p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <SafeImage src={cli.logoUrl} alt={cli.name} fit="contain" className="h-14 w-20 rounded border bg-slate-50 p-1" />
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold">
                          <Upload className="h-3 w-3" />
                          <span>Upload Logo</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) => {
                                const next = [...clients];
                                next[idx] = { ...cli, logoUrl: url };
                                setClients(next);
                              })
                            }
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={cli.name}
                        onChange={(e) => {
                          const next = [...clients];
                          next[idx] = { ...cli, name: e.target.value };
                          setClients(next);
                        }}
                        placeholder="Company name"
                        className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                      />
                      <input
                        type="url"
                        value={cli.websiteUrl}
                        onChange={(e) => {
                          const next = [...clients];
                          next[idx] = { ...cli, websiteUrl: e.target.value };
                          setClients(next);
                        }}
                        placeholder="https://example.com (optional)"
                        className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
                      />
                      <textarea
                        rows={2}
                        value={cli.workDescription}
                        onChange={(e) => {
                          const next = [...clients];
                          next[idx] = { ...cli, workDescription: e.target.value };
                          setClients(next);
                        }}
                        placeholder="Work completed"
                        className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'employees' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                  Employee Directory
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEmployees([
                        ...employees,
                        {
                          id: `emp-${Date.now()}`,
                          fullName: '',
                          designation: '',
                          department: '',
                          experience: '',
                          bio: '',
                          photoUrl: '',
                          order: employees.length + 1,
                          isPublished: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Employee</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveEmployeesList()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save All</span>
                  </button>
                </div>
              </div>
              {employees.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                  No employees added yet. Add and reorder real team member profiles here.
                </div>
              ) : (
                <div className="space-y-4">
                  {employees.map((emp, idx) => (
                    <div key={emp.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-slate-500">Order #{idx + 1}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEmployees(moveItem(employees, idx, -1))}
                            className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEmployees(moveItem(employees, idx, 1))}
                            className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEmployees(employees.filter((e) => e.id !== emp.id))}
                            className="rounded p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                        <div className="md:col-span-2">
                          <SafeImage src={emp.photoUrl} alt={emp.fullName || 'Employee'} className="h-24 w-full rounded border" />
                          <label className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs font-semibold">
                            <Upload className="h-3 w-3" />
                            <span>Photo</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleImageUpload(e.target.files?.[0], (url) => {
                                  const next = [...employees];
                                  next[idx] = { ...emp, photoUrl: url };
                                  setEmployees(next);
                                })
                              }
                            />
                          </label>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:col-span-10">
                          <input
                            type="text"
                            value={emp.fullName}
                            onChange={(e) => {
                              const next = [...employees];
                              next[idx] = { ...emp, fullName: e.target.value };
                              setEmployees(next);
                            }}
                            placeholder="Full Name"
                            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                          />
                          <input
                            type="text"
                            value={emp.designation}
                            onChange={(e) => {
                              const next = [...employees];
                              next[idx] = { ...emp, designation: e.target.value };
                              setEmployees(next);
                            }}
                            placeholder="Designation"
                            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                          />
                          <input
                            type="text"
                            value={emp.department}
                            onChange={(e) => {
                              const next = [...employees];
                              next[idx] = { ...emp, department: e.target.value };
                              setEmployees(next);
                            }}
                            placeholder="Department"
                            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                          />
                          <input
                            type="text"
                            value={emp.experience}
                            onChange={(e) => {
                              const next = [...employees];
                              next[idx] = { ...emp, experience: e.target.value };
                              setEmployees(next);
                            }}
                            placeholder="Experience (e.g. 6 years)"
                            className="rounded border border-slate-300 px-3 py-1.5 text-sm"
                          />
                          <textarea
                            rows={2}
                            value={emp.bio}
                            onChange={(e) => {
                              const next = [...employees];
                              next[idx] = { ...emp, bio: e.target.value };
                              setEmployees(next);
                            }}
                            placeholder="Short biography"
                            className="rounded border border-slate-300 px-3 py-1.5 text-sm sm:col-span-2"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                    Government Documents
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Original PDFs stay strictly private by default. Upload redacted copies to allow safe public verification.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => saveDocumentsList()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Permissions</span>
                </button>
              </div>
              <div className="space-y-4">
                {documents.map((doc, idx) => (
                  <div key={doc.id} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">
                        {doc.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={doc.isPublic}
                            onChange={(e) => {
                              const next = [...documents];
                              next[idx] = { ...doc, isPublic: e.target.checked };
                              setDocuments(next);
                            }}
                          />
                          Listed Publicly
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={doc.allowPublicView}
                            onChange={(e) => {
                              const next = [...documents];
                              next[idx] = { ...doc, allowPublicView: e.target.checked };
                              setDocuments(next);
                            }}
                          />
                          Allow View (Redacted)
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={doc.allowPublicDownload}
                            onChange={(e) => {
                              const next = [...documents];
                              next[idx] = { ...doc, allowPublicDownload: e.target.checked };
                              setDocuments(next);
                            }}
                          />
                          Allow Download (Redacted)
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-bold text-slate-800">Original PDF (Always Private)</p>
                        <p className="mt-1 text-xs text-slate-600">
                          {doc.originalFileName || 'No file uploaded yet'}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[var(--brand-navy)] px-3 py-1.5 text-xs font-semibold text-white">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Original PDF</span>
                            <input
                              type="file"
                              accept="application/pdf"
                              className="hidden"
                              onChange={(e) => handleDocPdfUpload(doc.id, 'original', e.target.files?.[0])}
                            />
                          </label>
                          {doc.originalFileName && (
                            <button
                              type="button"
                              onClick={() => handleOpenAdminPdf(doc.id, 'original')}
                              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                            >
                              Preview Private
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-bold text-slate-800">Redacted Public Copy (PDF)</p>
                        <p className="mt-1 text-xs text-slate-600">
                          {doc.redactedFileName || 'No redacted copy uploaded yet'}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[var(--brand-orange)] px-3 py-1.5 text-xs font-semibold text-white">
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Redacted PDF</span>
                            <input
                              type="file"
                              accept="application/pdf"
                              className="hidden"
                              onChange={(e) => handleDocPdfUpload(doc.id, 'redacted', e.target.files?.[0])}
                            />
                          </label>
                          {doc.redactedFileName && (
                            <button
                              type="button"
                              onClick={() => handleOpenAdminPdf(doc.id, 'redacted')}
                              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                            >
                              Preview Copy
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'drive' && (
            <DrivePanel
              linkedFiles={driveFiles}
              projects={projects}
              onSaveLinkedFiles={async (next) => {
                const res = await api.saveDriveFiles(next);
                setDriveFiles(res.driveFiles);
                await syncPublicSite();
              }}
              onNotice={showNotice}
            />
          )}

          {activeTab === 'contact' && (
            <div className="space-y-8">
              <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[var(--brand-navy)]">
                    Business Contact Information
                  </h2>
                  <button
                    type="button"
                    onClick={saveCompanySection}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save Contact Info</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Office Address</label>
                    <input
                      type="text"
                      value={company.officeAddress}
                      onChange={(e) => setCompany({ ...company, officeAddress: e.target.value })}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Workshop Address</label>
                    <input
                      type="text"
                      value={company.workshopAddress}
                      onChange={(e) => setCompany({ ...company, workshopAddress: e.target.value })}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      WhatsApp Numbers (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={company.whatsappNumbers.join(', ')}
                      onChange={(e) =>
                        setCompany({
                          ...company,
                          whatsappNumbers: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Emails (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={company.emails.join(', ')}
                      onChange={(e) =>
                        setCompany({
                          ...company,
                          emails: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Facebook URL</label>
                    <input
                      type="url"
                      value={company.facebookUrl}
                      onChange={(e) => setCompany({ ...company, facebookUrl: e.target.value })}
                      placeholder="https://www.facebook.com/..."
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">LinkedIn URL</label>
                    <input
                      type="url"
                      value={company.linkedinUrl || ''}
                      onChange={(e) => setCompany({ ...company, linkedinUrl: e.target.value })}
                      placeholder="https://www.linkedin.com/in/..."
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-lg font-bold text-[var(--brand-navy)]">
                  Contact Form Submissions ({messages.length})
                </h3>
                {messages.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">No inquiries submitted yet.</p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-200">
                    {messages.map((msg) => (
                      <div key={msg.id} className="py-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[var(--brand-navy)]">
                              {msg.subject} — {msg.name}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {msg.email} {msg.phone ? `· ${msg.phone}` : ''} ·{' '}
                              {new Date(msg.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={msg.status}
                              onChange={async (e) => {
                                const res = await api.updateMessageStatus(
                                  msg.id,
                                  e.target.value as ContactSubmission['status']
                                );
                                setMessages(res.messages);
                              }}
                              className="rounded border border-slate-300 px-2 py-1 text-xs"
                            >
                              <option value="New">New</option>
                              <option value="Reviewed">Reviewed</option>
                              <option value="Archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await api.deleteMessage(msg.id);
                                setMessages(res.messages);
                              }}
                              className="rounded p-1 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 whitespace-pre-line">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'admins' && (
            <div className="max-w-3xl space-y-6">
              <h2 className="font-display text-2xl font-bold text-[var(--brand-navy)]">
                Administrator Accounts
              </h2>
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                  Active Administrators
                </h3>
                <ul className="mt-3 divide-y divide-slate-100 text-sm">
                  {admins.map((a) => (
                    <li key={a.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {a.username} ({a.role})
                        </p>
                        <p className="text-xs text-slate-500">{a.email}</p>
                      </div>
                      {admins.length > 1 && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await api.deleteAdminUser(a.id);
                              setAdmins(res.admins);
                              showNotice('Administrator removed.', 'ok');
                            } catch (err) {
                              showNotice(err instanceof Error ? err.message : 'Failed.', 'error');
                            }
                          }}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const res = await api.addAdminUser(newAdmin);
                      setAdmins(res.admins);
                      setNewAdmin({ username: '', email: '', password: '', role: 'Editor' });
                      showNotice('Administrator account added.', 'ok');
                    } catch (err) {
                      showNotice(err instanceof Error ? err.message : 'Failed to add admin.', 'error');
                    }
                  }}
                  className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2"
                >
                  <input
                    required
                    placeholder="Username"
                    value={newAdmin.username}
                    onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                    className="rounded border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    className="rounded border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    minLength={8}
                    type="password"
                    placeholder="Password (8+ chars)"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                    className="rounded border border-slate-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={newAdmin.role}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, role: e.target.value as 'Owner' | 'Editor' })
                    }
                    className="rounded border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Editor">Editor</option>
                    <option value="Owner">Owner</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-md bg-[var(--brand-navy)] px-4 py-2 text-sm font-semibold text-white sm:col-span-2"
                  >
                    Add Administrator
                  </button>
                </form>
              </div>

              {currentUser.id !== 'env-owner' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.changePassword(pwdForm);
                      setPwdForm({ currentPassword: '', newPassword: '' });
                      showNotice('Password updated successfully.', 'ok');
                    } catch (err) {
                      showNotice(err instanceof Error ? err.message : 'Password change failed.', 'error');
                    }
                  }}
                  className="space-y-3 rounded-lg border border-slate-200 bg-white p-6"
                >
                  <h3 className="font-display text-base font-bold text-[var(--brand-navy)]">
                    Change Your Password
                  </h3>
                  <input
                    required
                    type="password"
                    placeholder="Current password"
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    minLength={8}
                    type="password"
                    placeholder="New password (8+ characters)"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Update Password
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'django' && <DjangoExportPanel />}
        </div>
      </div>
    </main>
  );
}
