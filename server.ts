import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { createInitialSiteData } from './src/lib/defaults.ts';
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
} from './src/types/site.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'site_store.json');
const PUBLIC_UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads', 'public');
const PRIVATE_UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads', 'private');
const DJANGO_DIR = path.resolve(ROOT_DIR, 'django_project');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_PASSCODE_ENV = (process.env.ADMIN_PASSCODE || '').trim();

for (const dir of [DATA_DIR, PUBLIC_UPLOADS_DIR, PRIVATE_UPLOADS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

interface StoredAdminUser extends AdminUserSummary {
  passwordSalt: string;
  passwordHash: string;
}

interface StoredDocumentFiles {
  originalStoredFile?: string;
  redactedStoredFile?: string;
}

interface PersistentStore {
  site: PublicSiteData;
  messages: ContactSubmission[];
  admins: StoredAdminUser[];
  documentFiles: Record<string, StoredDocumentFiles>;
}

interface SessionRecord {
  user: AdminUserSummary;
  expiresAt: number;
}

const activeSessions = new Map<string, SessionRecord>();
const challengeStore = new Map<string, { answer: number; expiresAt: number }>();
const contactRateLimit = new Map<string, { count: number; resetAt: number }>();

function safeResolveInside(baseDir: string, relativeOrName: string): string | null {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, relativeOrName);
  if (resolved.startsWith(normalizedBase + path.sep)) {
    return resolved;
  }
  return null;
}

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const aHash = crypto.createHmac('sha256', SESSION_SECRET).update(a).digest();
  const bHash = crypto.createHmac('sha256', SESSION_SECRET).update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function loadStore(): PersistentStore {
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as PersistentStore;
      if (parsed && parsed.site && Array.isArray(parsed.messages) && Array.isArray(parsed.admins)) {
        return {
          site: parsed.site,
          messages: parsed.messages,
          admins: parsed.admins,
          documentFiles: parsed.documentFiles || {},
        };
      }
    } catch {
      // Fall back to fresh store below if file is unreadable
    }
  }
  const initial: PersistentStore = {
    site: createInitialSiteData(),
    messages: [],
    admins: [],
    documentFiles: {},
  };
  saveStore(initial);
  return initial;
}

function saveStore(store: PersistentStore): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store = loadStore();

function toAdminSummary(admin: StoredAdminUser): AdminUserSummary {
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    createdAt: admin.createdAt,
  };
}

function createSession(user: AdminUserSummary): string {
  const token = crypto.randomBytes(32).toString('base64url');
  activeSessions.set(token, {
    user,
    expiresAt: Date.now() + 1000 * 60 * 60 * 12,
  });
  return token;
}

function getAuthenticatedUser(req: Request): AdminUserSummary | null {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  const record = activeSessions.get(token);
  if (!record) return null;
  if (Date.now() > record.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  return record.user;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  (req as Request & { adminUser?: AdminUserSummary }).adminUser = user;
  next();
}

function sanitizeSafeUrl(value: string): string {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeHexColor(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function isPdfMagic(buf: Buffer): boolean {
  return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
}

function detectImageExtension(buf: Buffer): '.png' | '.jpg' | '.webp' | null {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return '.png';
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

function getPublicSitePayload(): PublicSiteData {
  return {
    company: store.site.company,
    services: store.site.services
      .filter((s) => s.isPublished)
      .sort((a, b) => a.order - b.order),
    projects: store.site.projects.filter((p) => p.isPublished),
    clients: store.site.clients.filter((c) => c.isPublished),
    employees: store.site.employees
      .filter((e) => e.isPublished)
      .sort((a, b) => a.order - b.order),
    proprietor: store.site.proprietor,
    documents: store.site.documents.filter((d) => d.isPublic),
    driveFiles: store.site.driveFiles.filter((f) => f.isPublished),
  };
}

function listFilesRecursive(baseDir: string, currentDir = baseDir): Array<{ path: string; size: number }> {
  if (!fs.existsSync(currentDir)) return [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const results: Array<{ path: string; size: number }> = [];
  for (const entry of entries) {
    if (entry.name.startsWith('__pycache__') || entry.name.endsWith('.pyc')) continue;
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(baseDir, full));
    } else if (entry.isFile()) {
      const stat = fs.statSync(full);
      results.push({
        path: path.relative(baseDir, full).replace(/\\/g, '/'),
        size: stat.size,
      });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '15mb' }));

  // Public uploaded images only (private documents are NEVER served statically)
  app.use('/uploads/public', express.static(PUBLIC_UPLOADS_DIR, { dotfiles: 'ignore', index: false }));

  // --- PUBLIC ROUTES ---
  app.get('/api/site', (_req, res) => {
    res.json(getPublicSitePayload());
  });

  app.get('/api/documents/:id/public', (req, res) => {
    const doc = store.site.documents.find((d) => d.id === req.params.id);
    if (!doc || !doc.isPublic) {
      res.status(404).json({ error: 'Document not available.' });
      return;
    }
    const mode = req.query.download === '1' ? 'download' : 'view';
    if (mode === 'view' && !doc.allowPublicView) {
      res.status(403).json({ error: 'Public viewing is disabled for this document.' });
      return;
    }
    if (mode === 'download' && !doc.allowPublicDownload) {
      res.status(403).json({ error: 'Public downloading is disabled for this document.' });
      return;
    }

    const fileMeta = store.documentFiles[doc.id];
    const storedName = fileMeta?.redactedStoredFile;
    if (!storedName) {
      res.status(404).json({ error: 'No public redacted copy has been uploaded yet.' });
      return;
    }
    const fullPath = safeResolveInside(PRIVATE_UPLOADS_DIR, storedName);
    if (!fullPath || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Document file not found.' });
      return;
    }

    const safeDisplayName = (doc.redactedFileName || `${doc.type}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${mode === 'download' ? 'attachment' : 'inline'}; filename="${safeDisplayName}"`
    );
    res.sendFile(fullPath);
  });

  app.get('/api/contact/challenge', (_req, res) => {
    const a = crypto.randomInt(2, 10);
    const b = crypto.randomInt(2, 10);
    const token = crypto.randomBytes(16).toString('hex');
    challengeStore.set(token, {
      answer: a + b,
      expiresAt: Date.now() + 1000 * 60 * 15,
    });
    res.json({ question: `What is ${a} + ${b}?`, token });
  });

  app.post('/api/contact', (req, res) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const rate = contactRateLimit.get(ip);
    if (rate && now < rate.resetAt) {
      if (rate.count >= 6) {
        res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
        return;
      }
      rate.count += 1;
    } else {
      contactRateLimit.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    }

    const body = req.body as Record<string, unknown>;
    // Honeypot check for bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, id: 'accepted' });
      return;
    }

    const challengeToken = String(body.challengeToken || '');
    const challengeAnswer = Number(body.challengeAnswer);
    const challenge = challengeStore.get(challengeToken);
    if (!challenge || Date.now() > challenge.expiresAt || challenge.answer !== challengeAnswer) {
      res.status(400).json({ error: 'Verification answer is incorrect or expired. Please refresh and try again.' });
      return;
    }
    challengeStore.delete(challengeToken);

    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 160);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const company = String(body.company || '').trim().slice(0, 120);
    const subject = String(body.subject || '').trim().slice(0, 160);
    const message = String(body.message || '').trim().slice(0, 2500);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const submission: ContactSubmission = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      company,
      subject: subject || 'General Engineering Inquiry',
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    store.messages.unshift(submission);
    saveStore(store);
    res.status(201).json({ ok: true, id: submission.id });
  });

  // --- ADMIN AUTH ---
  app.get('/api/admin/status', (req, res) => {
    const user = getAuthenticatedUser(req);
    const envOverrideActive = Boolean(ADMIN_PASSCODE_ENV);
    const needsBootstrap = !envOverrideActive && store.admins.length === 0;
    res.json({
      needsBootstrap,
      envOverrideActive,
      authenticated: Boolean(user),
      user,
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    if (ADMIN_PASSCODE_ENV || store.admins.length > 0) {
      res.status(403).json({ error: 'Administrator setup is already locked.' });
      return;
    }
    const username = String(req.body?.username || '').trim().slice(0, 60);
    const email = String(req.body?.email || '').trim().slice(0, 160);
    const password = String(req.body?.password || '');
    if (username.length < 3 || password.length < 8) {
      res.status(400).json({ error: 'Username must be 3+ characters and password must be 8+ characters.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const admin: StoredAdminUser = {
      id: crypto.randomUUID(),
      username,
      email: email || 'sininengineeringsolution78@gmail.com',
      role: 'Owner',
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hash,
    };
    store.admins.push(admin);
    saveStore(store);
    const summary = toAdminSummary(admin);
    const token = createSession(summary);
    res.status(201).json({ token, user: summary });
  });

  app.post('/api/admin/login', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    if (ADMIN_PASSCODE_ENV && timingSafeStringMatch(password, ADMIN_PASSCODE_ENV)) {
      const envAdmin: AdminUserSummary = {
        id: 'env-owner',
        username: username || 'owner',
        email: 'engineeringsolution29@gmail.com',
        role: 'Owner',
        createdAt: new Date().toISOString(),
      };
      const token = createSession(envAdmin);
      res.json({ token, user: envAdmin });
      return;
    }

    const found = store.admins.find(
      (a) => a.username.toLowerCase() === username.toLowerCase() || a.email.toLowerCase() === username.toLowerCase()
    );
    if (!found || !verifyPassword(password, found.passwordSalt, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const summary = toAdminSummary(found);
    const token = createSession(summary);
    res.json({ token, user: summary });
  });

  app.post('/api/admin/logout', (req, res) => {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      activeSessions.delete(header.slice('Bearer '.length).trim());
    }
    res.json({ ok: true });
  });

  // --- PROTECTED ADMIN ROUTES ---
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    res.json({
      site: store.site,
      messages: store.messages,
      admins: store.admins.map(toAdminSummary),
    });
  });

  app.put('/api/admin/company', requireAdmin, (req, res) => {
    const body = req.body as Partial<CompanyInfo>;
    const current = store.site.company;
    const updated: CompanyInfo = {
      ...current,
      name: String(body.name ?? current.name).trim().slice(0, 120) || current.name,
      shortName: String(body.shortName ?? current.shortName).trim().slice(0, 40) || current.shortName,
      tagline: String(body.tagline ?? current.tagline).trim().slice(0, 160),
      logoUrl: sanitizeSafeUrl(String(body.logoUrl ?? current.logoUrl)) || current.logoUrl,
      heroTitle: String(body.heroTitle ?? current.heroTitle).trim().slice(0, 140),
      heroSubtitle: String(body.heroSubtitle ?? current.heroSubtitle).trim().slice(0, 450),
      heroImageUrl: sanitizeSafeUrl(String(body.heroImageUrl ?? current.heroImageUrl)) || current.heroImageUrl,
      heroImageAlt: String(body.heroImageAlt ?? current.heroImageAlt).trim().slice(0, 160),
      heroCtaText: String(body.heroCtaText ?? current.heroCtaText).trim().slice(0, 60),
      introHeading: String(body.introHeading ?? current.introHeading).trim().slice(0, 160),
      introBody: String(body.introBody ?? current.introBody).trim().slice(0, 1500),
      background: String(body.background ?? current.background).trim().slice(0, 2000),
      mission: String(body.mission ?? current.mission).trim().slice(0, 800),
      vision: String(body.vision ?? current.vision).trim().slice(0, 800),
      history: String(body.history ?? current.history).trim().slice(0, 2000),
      coreValues: Array.isArray(body.coreValues)
        ? body.coreValues.slice(0, 12).map((v) => ({
            id: String(v.id || crypto.randomUUID()),
            title: String(v.title || '').trim().slice(0, 80),
            description: String(v.description || '').trim().slice(0, 400),
          }))
        : current.coreValues,
      officeImageUrl: sanitizeSafeUrl(String(body.officeImageUrl ?? current.officeImageUrl)) || current.officeImageUrl,
      workshopImageUrl:
        sanitizeSafeUrl(String(body.workshopImageUrl ?? current.workshopImageUrl)) || current.workshopImageUrl,
      officeAddress: String(body.officeAddress ?? current.officeAddress).trim().slice(0, 240),
      workshopAddress: String(body.workshopAddress ?? current.workshopAddress).trim().slice(0, 240),
      whatsappNumbers: Array.isArray(body.whatsappNumbers)
        ? body.whatsappNumbers.map((n) => String(n).trim()).filter(Boolean).slice(0, 5)
        : current.whatsappNumbers,
      emails: Array.isArray(body.emails)
        ? body.emails.map((e) => String(e).trim()).filter(Boolean).slice(0, 5)
        : current.emails,
      facebookUrl: sanitizeSafeUrl(String(body.facebookUrl ?? current.facebookUrl)),
      linkedinUrl: sanitizeSafeUrl(String(body.linkedinUrl ?? current.linkedinUrl ?? '')),
      businessHours: String(body.businessHours ?? current.businessHours).trim().slice(0, 160),
      seoTitle: String(body.seoTitle ?? current.seoTitle).trim().slice(0, 120),
      seoDescription: String(body.seoDescription ?? current.seoDescription).trim().slice(0, 300),
      theme: {
        navy: sanitizeHexColor(String(body.theme?.navy || ''), current.theme.navy),
        black: sanitizeHexColor(String(body.theme?.black || ''), current.theme.black),
        orange: sanitizeHexColor(String(body.theme?.orange || ''), current.theme.orange),
        surface: sanitizeHexColor(String(body.theme?.surface || ''), current.theme.surface),
      },
      homepageSections: Array.isArray(body.homepageSections)
        ? body.homepageSections.map((sec) => ({
            id: sec.id,
            label: String(sec.label || sec.id).slice(0, 60),
            visible: Boolean(sec.visible),
          }))
        : current.homepageSections,
      stats: Array.isArray(body.stats)
        ? body.stats.slice(0, 8).map((st) => ({
            id: String(st.id || crypto.randomUUID()),
            value: String(st.value || '').trim().slice(0, 32),
            label: String(st.label || '').trim().slice(0, 60),
            detail: String(st.detail || '').trim().slice(0, 120),
          }))
        : current.stats,
    };
    store.site.company = updated;
    saveStore(store);
    res.json({ company: updated });
  });

  app.put('/api/admin/services', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.services) ? (req.body.services as ServiceItem[]) : [];
    store.site.services = list.slice(0, 40).map((s, idx) => ({
      id: String(s.id || crypto.randomUUID()),
      title: String(s.title || '').trim().slice(0, 120),
      summary: String(s.summary || '').trim().slice(0, 260),
      description: String(s.description || '').trim().slice(0, 2500),
      imageUrl: sanitizeSafeUrl(String(s.imageUrl || '')),
      order: Number.isFinite(Number(s.order)) ? Number(s.order) : idx + 1,
      isPublished: Boolean(s.isPublished),
      relatedProjectIds: Array.isArray(s.relatedProjectIds) ? s.relatedProjectIds.map(String) : [],
    }));
    saveStore(store);
    res.json({ services: store.site.services });
  });

  app.put('/api/admin/projects', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.projects) ? (req.body.projects as ProjectItem[]) : [];
    store.site.projects = list.slice(0, 100).map((p) => {
      const name = String(p.name || '').trim().slice(0, 160);
      const slug =
        String(p.slug || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80) || crypto.randomUUID();
      return {
        id: String(p.id || crypto.randomUUID()),
        slug,
        name,
        clientCompany: String(p.clientCompany || '').trim().slice(0, 140),
        category: String(p.category || 'General Engineering').trim().slice(0, 80),
        location: String(p.location || '').trim().slice(0, 140),
        completionDate: String(p.completionDate || '').trim().slice(0, 40),
        status: (['Planning', 'In Progress', 'Completed', 'On Hold'].includes(p.status)
          ? p.status
          : 'In Progress') as ProjectItem['status'],
        summary: String(p.summary || '').trim().slice(0, 300),
        description: String(p.description || '').trim().slice(0, 4000),
        images: Array.isArray(p.images) ? p.images.map((u) => sanitizeSafeUrl(String(u))).filter(Boolean) : [],
        driveLinks: Array.isArray(p.driveLinks)
          ? p.driveLinks
              .map((dl) => ({
                label: String(dl.label || 'Linked Drive File').trim().slice(0, 120),
                url: sanitizeSafeUrl(String(dl.url || '')),
                driveFileId: dl.driveFileId ? String(dl.driveFileId) : undefined,
                type: (['image', 'pdf', 'folder'].includes(dl.type) ? dl.type : 'pdf') as 'image' | 'pdf' | 'folder',
              }))
              .filter((dl) => Boolean(dl.url))
          : [],
        isFeatured: Boolean(p.isFeatured),
        isPublished: Boolean(p.isPublished),
      };
    });
    saveStore(store);
    res.json({ projects: store.site.projects });
  });

  app.put('/api/admin/clients', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.clients) ? (req.body.clients as ClientCompany[]) : [];
    store.site.clients = list.slice(0, 80).map((c) => ({
      id: String(c.id || crypto.randomUUID()),
      name: String(c.name || '').trim().slice(0, 140),
      logoUrl: sanitizeSafeUrl(String(c.logoUrl || '')),
      workDescription: String(c.workDescription || '').trim().slice(0, 800),
      websiteUrl: sanitizeSafeUrl(String(c.websiteUrl || '')),
      relatedProjectIds: Array.isArray(c.relatedProjectIds) ? c.relatedProjectIds.map(String) : [],
      isPublished: Boolean(c.isPublished),
    }));
    saveStore(store);
    res.json({ clients: store.site.clients });
  });

  app.put('/api/admin/employees', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.employees) ? (req.body.employees as EmployeeProfile[]) : [];
    store.site.employees = list.slice(0, 120).map((e, idx) => ({
      id: String(e.id || crypto.randomUUID()),
      fullName: String(e.fullName || '').trim().slice(0, 120),
      designation: String(e.designation || '').trim().slice(0, 120),
      department: String(e.department || '').trim().slice(0, 80),
      experience: String(e.experience || '').trim().slice(0, 80),
      bio: String(e.bio || '').trim().slice(0, 800),
      photoUrl: sanitizeSafeUrl(String(e.photoUrl || '')),
      order: Number.isFinite(Number(e.order)) ? Number(e.order) : idx + 1,
      isPublished: Boolean(e.isPublished),
    }));
    saveStore(store);
    res.json({ employees: store.site.employees });
  });

  app.put('/api/admin/proprietor', requireAdmin, (req, res) => {
    const p = req.body as Partial<ProprietorProfile>;
    store.site.proprietor = {
      name: String(p.name || '').trim().slice(0, 120),
      designation: String(p.designation || 'Proprietor').trim().slice(0, 120),
      photoUrl: sanitizeSafeUrl(String(p.photoUrl || '')),
      biography: String(p.biography || '').trim().slice(0, 3000),
      qualifications: Array.isArray(p.qualifications)
        ? p.qualifications.map((q) => String(q).trim().slice(0, 160)).filter(Boolean)
        : [],
      message: String(p.message || '').trim().slice(0, 3000),
      isPublished: Boolean(p.isPublished),
    };
    saveStore(store);
    res.json({ proprietor: store.site.proprietor });
  });

  app.put('/api/admin/documents', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.documents) ? (req.body.documents as GovernmentDocument[]) : [];
    const existingById = new Map(store.site.documents.map((d) => [d.id, d]));
    store.site.documents = list.slice(0, 20).map((d) => {
      const prev = existingById.get(d.id);
      return {
        id: String(d.id || crypto.randomUUID()),
        type: (['Trade License', 'BIN Certificate', 'TIN Certificate', 'Other'].includes(d.type)
          ? d.type
          : 'Other') as GovernmentDocument['type'],
        title: String(d.title || '').trim().slice(0, 140),
        issuingAuthority: String(d.issuingAuthority || '').trim().slice(0, 160),
        referenceLabel: String(d.referenceLabel || '').trim().slice(0, 140),
        description: String(d.description || '').trim().slice(0, 800),
        originalFileName: prev?.originalFileName ?? null,
        originalUploadedAt: prev?.originalUploadedAt ?? null,
        redactedFileName: prev?.redactedFileName ?? null,
        redactedUploadedAt: prev?.redactedUploadedAt ?? null,
        isPublic: Boolean(d.isPublic),
        allowPublicView: Boolean(d.allowPublicView),
        allowPublicDownload: Boolean(d.allowPublicDownload),
        updatedAt: new Date().toISOString(),
      };
    });
    saveStore(store);
    res.json({ documents: store.site.documents });
  });

  app.post('/api/admin/upload/image', requireAdmin, (req, res) => {
    const rawBase64 = String(req.body?.dataBase64 || '');
    if (!rawBase64) {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }
    const buf = Buffer.from(rawBase64, 'base64');
    if (buf.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 8 MB.' });
      return;
    }
    const ext = detectImageExtension(buf);
    if (!ext) {
      res.status(400).json({ error: 'Only PNG, JPG, and WebP image files are accepted.' });
      return;
    }
    const storedFilename = `${crypto.randomUUID()}${ext}`;
    const fullPath = safeResolveInside(PUBLIC_UPLOADS_DIR, storedFilename);
    if (!fullPath) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(fullPath, buf);
    res.status(201).json({
      url: `/uploads/public/${storedFilename}`,
      filename: storedFilename,
    });
  });

  app.post('/api/admin/documents/upload', requireAdmin, (req, res) => {
    const documentId = String(req.body?.documentId || '');
    const variant = req.body?.variant === 'redacted' ? 'redacted' : 'original';
    const rawFilename = String(req.body?.filename || `${variant}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');
    const rawBase64 = String(req.body?.dataBase64 || '');

    const doc = store.site.documents.find((d) => d.id === documentId);
    if (!doc) {
      res.status(404).json({ error: 'Document record not found.' });
      return;
    }
    const buf = Buffer.from(rawBase64, 'base64');
    if (buf.length === 0 || buf.length > 10 * 1024 * 1024) {
      res.status(400).json({ error: 'PDF file must be between 1 byte and 10 MB.' });
      return;
    }
    if (!isPdfMagic(buf)) {
      res.status(400).json({ error: 'Invalid file format. Please upload a genuine PDF document.' });
      return;
    }

    const storedName = `${crypto.randomUUID()}.pdf`;
    const fullPath = safeResolveInside(PRIVATE_UPLOADS_DIR, storedName);
    if (!fullPath) {
      res.status(400).json({ error: 'Invalid storage path.' });
      return;
    }
    fs.writeFileSync(fullPath, buf);

    const existing = store.documentFiles[doc.id] || {};
    const previousFile = variant === 'redacted' ? existing.redactedStoredFile : existing.originalStoredFile;
    if (previousFile) {
      const prevPath = safeResolveInside(PRIVATE_UPLOADS_DIR, previousFile);
      if (prevPath && fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
    }

    if (variant === 'redacted') {
      existing.redactedStoredFile = storedName;
      doc.redactedFileName = rawFilename;
      doc.redactedUploadedAt = new Date().toISOString();
    } else {
      existing.originalStoredFile = storedName;
      doc.originalFileName = rawFilename;
      doc.originalUploadedAt = new Date().toISOString();
    }
    doc.updatedAt = new Date().toISOString();
    store.documentFiles[doc.id] = existing;
    saveStore(store);
    res.status(201).json({ document: doc });
  });

  app.get('/api/admin/documents/:id/file', requireAdmin, (req, res) => {
    const doc = store.site.documents.find((d) => d.id === req.params.id);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const variant = req.query.variant === 'redacted' ? 'redacted' : 'original';
    const fileMeta = store.documentFiles[doc.id];
    const storedName = variant === 'redacted' ? fileMeta?.redactedStoredFile : fileMeta?.originalStoredFile;
    if (!storedName) {
      res.status(404).json({ error: `No ${variant} PDF uploaded yet.` });
      return;
    }
    const fullPath = safeResolveInside(PRIVATE_UPLOADS_DIR, storedName);
    if (!fullPath || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Stored PDF file missing.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${variant}-${doc.id}.pdf"`);
    res.sendFile(fullPath);
  });

  app.put('/api/admin/drive-files', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.driveFiles) ? (req.body.driveFiles as DriveLinkedFile[]) : [];
    store.site.driveFiles = list.slice(0, 200).map((f) => ({
      id: String(f.id || crypto.randomUUID()),
      driveFileId: String(f.driveFileId || ''),
      name: String(f.name || '').trim().slice(0, 200),
      mimeType: String(f.mimeType || ''),
      sizeBytes: typeof f.sizeBytes === 'number' ? f.sizeBytes : undefined,
      modifiedTime: f.modifiedTime ? String(f.modifiedTime) : undefined,
      webViewLink: sanitizeSafeUrl(String(f.webViewLink || '')),
      thumbnailLink: sanitizeSafeUrl(String(f.thumbnailLink || '')),
      projectId: f.projectId ? String(f.projectId) : null,
      category: (['image', 'pdf', 'document'].includes(f.category) ? f.category : 'document') as DriveLinkedFile['category'],
      isPublished: Boolean(f.isPublished),
      lastRefreshedAt: String(f.lastRefreshedAt || new Date().toISOString()),
    }));
    saveStore(store);
    res.json({ driveFiles: store.site.driveFiles });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const msg = store.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    const nextStatus = req.body?.status;
    if (nextStatus === 'New' || nextStatus === 'Reviewed' || nextStatus === 'Archived') {
      msg.status = nextStatus;
      saveStore(store);
    }
    res.json({ messages: store.messages });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    store.messages = store.messages.filter((m) => m.id !== req.params.id);
    saveStore(store);
    res.json({ messages: store.messages });
  });

  app.post('/api/admin/users', requireAdmin, (req, res) => {
    const username = String(req.body?.username || '').trim().slice(0, 60);
    const email = String(req.body?.email || '').trim().slice(0, 160);
    const password = String(req.body?.password || '');
    const role = req.body?.role === 'Owner' ? 'Owner' : 'Editor';
    if (username.length < 3 || password.length < 8) {
      res.status(400).json({ error: 'Username must be 3+ chars and password 8+ chars.' });
      return;
    }
    if (store.admins.some((a) => a.username.toLowerCase() === username.toLowerCase())) {
      res.status(409).json({ error: 'Username already exists.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    store.admins.push({
      id: crypto.randomUUID(),
      username,
      email,
      role,
      createdAt: new Date().toISOString(),
      passwordSalt: salt,
      passwordHash: hash,
    });
    saveStore(store);
    res.status(201).json({ admins: store.admins.map(toAdminSummary) });
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
    if (store.admins.length <= 1) {
      res.status(400).json({ error: 'Cannot remove the last administrator account.' });
      return;
    }
    store.admins = store.admins.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json({ admins: store.admins.map(toAdminSummary) });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const user = (req as Request & { adminUser?: AdminUserSummary }).adminUser;
    if (!user || user.id === 'env-owner') {
      res.status(400).json({ error: 'Password changes apply to stored administrator accounts.' });
      return;
    }
    const target = store.admins.find((a) => a.id === user.id);
    if (!target) {
      res.status(404).json({ error: 'Administrator account not found.' });
      return;
    }
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!verifyPassword(currentPassword, target.passwordSalt, target.passwordHash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    target.passwordSalt = salt;
    target.passwordHash = hash;
    saveStore(store);
    res.json({ ok: true });
  });

  // --- DJANGO SOURCE CODE VIEWER (Admin-gated) ---
  app.get('/api/django/manifest', requireAdmin, (_req, res) => {
    res.json({ files: listFilesRecursive(DJANGO_DIR) });
  });

  app.get('/api/django/file', requireAdmin, (req, res) => {
    const rel = String(req.query.path || '');
    if (!rel) {
      res.status(400).json({ error: 'Missing file path.' });
      return;
    }
    const full = safeResolveInside(DJANGO_DIR, rel);
    if (!full || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.json({ path: rel, content: fs.readFileSync(full, 'utf-8') });
  });

  // --- VITE / STATIC FRONTEND ---
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sinin Engineering Solution server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
