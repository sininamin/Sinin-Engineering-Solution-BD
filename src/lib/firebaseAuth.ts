import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

export const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];

export const DEFAULT_DRIVE_EMAIL = 'sininamin60@gmail.com';

const provider = new GoogleAuthProvider();
DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({
  prompt: 'select_account',
  login_hint: DEFAULT_DRIVE_EMAIL,
});

let isSigningIn = false;
// Access token is kept strictly in memory — never persisted in localStorage or sessionStorage.
let cachedAccessToken: string | null = null;

export function initDriveAuth(
  onAuthSuccess?: (user: User, accessToken: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      if (!user) cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function connectGoogleDrive(
  preferredEmail: string = DEFAULT_DRIVE_EMAIL
): Promise<{ user: User; accessToken: string }> {
  isSigningIn = true;
  try {
    const params: Record<string, string> = { prompt: 'select_account' };
    if (preferredEmail.trim()) {
      params.login_hint = preferredEmail.trim();
    }
    provider.setCustomParameters(params);
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain a Google Drive access token. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getDriveAccessToken(): string | null {
  return cachedAccessToken;
}

export async function disconnectGoogleDrive(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}

export interface GoogleDriveApiFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  thumbnailLink?: string;
  parents?: string[];
}

export async function listDriveFiles(
  accessToken: string,
  options: { folderId?: string; search?: string; filter?: 'all' | 'image' | 'pdf' | 'folder' }
): Promise<GoogleDriveApiFile[]> {
  const clauses = ['trashed = false'];
  if (options.search && options.search.trim()) {
    const safe = options.search.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    clauses.push(`name contains '${safe}'`);
  } else {
    clauses.push(`'${options.folderId || 'root'}' in parents`);
  }

  if (options.filter === 'folder') {
    clauses.push(`mimeType = 'application/vnd.google-apps.folder'`);
  } else if (options.filter === 'image') {
    clauses.push(`(mimeType contains 'image/' or mimeType = 'application/vnd.google-apps.folder')`);
  } else if (options.filter === 'pdf') {
    clauses.push(`(mimeType = 'application/pdf' or mimeType = 'application/vnd.google-apps.folder')`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: '60',
    orderBy: 'folder,modifiedTime desc',
    fields: 'files(id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink,parents)',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive request failed (${res.status}): ${errText.slice(0, 140)}`);
  }

  const data = (await res.json()) as { files?: GoogleDriveApiFile[] };
  return data.files || [];
}

export async function getDriveFileMetadata(
  accessToken: string,
  fileId: string
): Promise<GoogleDriveApiFile> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink,parents',
  });
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }
  if (!res.ok) {
    throw new Error(`Failed to refresh file metadata (${res.status})`);
  }
  return (await res.json()) as GoogleDriveApiFile;
}
