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

// Admin session token is held strictly in JS memory (never localStorage or sessionStorage).
let adminToken: string | null = null;

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (adminToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${adminToken}`);
  }
  const res = await fetch(url, { ...init, headers });
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const payload = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return payload as T;
}

export const api = {
  getPublicSite: () => request<PublicSiteData>('/api/site'),

  submitContact: (data: {
    name: string;
    email: string;
    phone: string;
    company: string;
    subject: string;
    message: string;
    website?: string;
    challengeAnswer: number;
    challengeToken: string;
  }) => request<{ ok: boolean; id: string }>('/api/contact', { method: 'POST', body: JSON.stringify(data) }),

  getContactChallenge: () =>
    request<{ question: string; token: string }>('/api/contact/challenge'),

  getAuthStatus: () =>
    request<{
      needsBootstrap: boolean;
      envOverrideActive: boolean;
      authenticated: boolean;
      user: AdminUserSummary | null;
    }>('/api/admin/status'),

  bootstrapAdmin: (data: { username: string; email: string; password: string }) =>
    request<{ token: string; user: AdminUserSummary }>('/api/admin/bootstrap', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  loginAdmin: (data: { username: string; password: string }) =>
    request<{ token: string; user: AdminUserSummary }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logoutAdmin: () =>
    request<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }),

  getAdminDashboard: () =>
    request<{
      site: PublicSiteData;
      messages: ContactSubmission[];
      admins: AdminUserSummary[];
    }>('/api/admin/dashboard'),

  saveCompany: (company: CompanyInfo) =>
    request<{ company: CompanyInfo }>('/api/admin/company', {
      method: 'PUT',
      body: JSON.stringify(company),
    }),

  saveServices: (services: ServiceItem[]) =>
    request<{ services: ServiceItem[] }>('/api/admin/services', {
      method: 'PUT',
      body: JSON.stringify({ services }),
    }),

  saveProjects: (projects: ProjectItem[]) =>
    request<{ projects: ProjectItem[] }>('/api/admin/projects', {
      method: 'PUT',
      body: JSON.stringify({ projects }),
    }),

  saveClients: (clients: ClientCompany[]) =>
    request<{ clients: ClientCompany[] }>('/api/admin/clients', {
      method: 'PUT',
      body: JSON.stringify({ clients }),
    }),

  saveEmployees: (employees: EmployeeProfile[]) =>
    request<{ employees: EmployeeProfile[] }>('/api/admin/employees', {
      method: 'PUT',
      body: JSON.stringify({ employees }),
    }),

  saveProprietor: (proprietor: ProprietorProfile) =>
    request<{ proprietor: ProprietorProfile }>('/api/admin/proprietor', {
      method: 'PUT',
      body: JSON.stringify(proprietor),
    }),

  saveDocuments: (documents: GovernmentDocument[]) =>
    request<{ documents: GovernmentDocument[] }>('/api/admin/documents', {
      method: 'PUT',
      body: JSON.stringify({ documents }),
    }),

  uploadImage: (file: { filename: string; mimeType: string; dataBase64: string }) =>
    request<{ url: string; filename: string }>('/api/admin/upload/image', {
      method: 'POST',
      body: JSON.stringify(file),
    }),

  uploadDocumentPdf: (payload: {
    documentId: string;
    variant: 'original' | 'redacted';
    filename: string;
    dataBase64: string;
  }) =>
    request<{ document: GovernmentDocument }>('/api/admin/documents/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  downloadAdminDocumentBlob: async (docId: string, variant: 'original' | 'redacted'): Promise<Blob> => {
    const headers = new Headers();
    if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
    const res = await fetch(
      `/api/admin/documents/${encodeURIComponent(docId)}/file?variant=${variant}`,
      { headers }
    );
    if (!res.ok) throw new Error('Could not open document PDF.');
    return res.blob();
  },

  saveDriveFiles: (driveFiles: DriveLinkedFile[]) =>
    request<{ driveFiles: DriveLinkedFile[] }>('/api/admin/drive-files', {
      method: 'PUT',
      body: JSON.stringify({ driveFiles }),
    }),

  updateMessageStatus: (id: string, status: ContactSubmission['status']) =>
    request<{ messages: ContactSubmission[] }>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteMessage: (id: string) =>
    request<{ messages: ContactSubmission[] }>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  addAdminUser: (data: { username: string; email: string; password: string; role: 'Owner' | 'Editor' }) =>
    request<{ admins: AdminUserSummary[] }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteAdminUser: (id: string) =>
    request<{ admins: AdminUserSummary[] }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getDjangoManifest: () =>
    request<{ files: Array<{ path: string; size: number }> }>('/api/django/manifest'),

  getDjangoFile: (filePath: string) =>
    request<{ path: string; content: string }>(`/api/django/file?path=${encodeURIComponent(filePath)}`),
};

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}
