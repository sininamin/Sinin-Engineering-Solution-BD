export interface ThemeConfig {
  navy: string;
  black: string;
  orange: string;
  surface: string;
}

export interface HomepageSectionConfig {
  id: 'hero' | 'intro' | 'stats' | 'services' | 'projects' | 'clients' | 'documents' | 'cta';
  label: string;
  visible: boolean;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface CompanyInfo {
  name: string;
  shortName: string;
  tagline: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroCtaText: string;
  introHeading: string;
  introBody: string;
  background: string;
  mission: string;
  vision: string;
  history: string;
  coreValues: Array<{ id: string; title: string; description: string }>;
  officeImageUrl: string;
  workshopImageUrl: string;
  officeAddress: string;
  workshopAddress: string;
  whatsappNumbers: string[];
  emails: string[];
  facebookUrl: string;
  linkedinUrl: string;
  businessHours: string;
  seoTitle: string;
  seoDescription: string;
  theme: ThemeConfig;
  homepageSections: HomepageSectionConfig[];
  stats: StatItem[];
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  imageUrl: string;
  order: number;
  isPublished: boolean;
  relatedProjectIds: string[];
}

export interface DriveLinkedFile {
  id: string;
  driveFileId: string;
  name: string;
  mimeType: string;
  sizeBytes?: number;
  modifiedTime?: string;
  webViewLink?: string;
  thumbnailLink?: string;
  projectId: string | null;
  category: 'image' | 'pdf' | 'document';
  isPublished: boolean;
  lastRefreshedAt: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  clientCompany: string;
  category: string;
  location: string;
  completionDate: string;
  status: 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
  summary: string;
  description: string;
  images: string[];
  driveLinks: Array<{ label: string; url: string; driveFileId?: string; type: 'image' | 'pdf' | 'folder' }>;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface ClientCompany {
  id: string;
  name: string;
  logoUrl: string;
  workDescription: string;
  websiteUrl: string;
  relatedProjectIds: string[];
  isPublished: boolean;
}

export interface EmployeeProfile {
  id: string;
  fullName: string;
  designation: string;
  department: string;
  experience: string;
  bio: string;
  photoUrl: string;
  order: number;
  isPublished: boolean;
}

export interface ProprietorProfile {
  name: string;
  designation: string;
  photoUrl: string;
  biography: string;
  qualifications: string[];
  message: string;
  isPublished: boolean;
}

export interface GovernmentDocument {
  id: string;
  type: 'Trade License' | 'BIN Certificate' | 'TIN Certificate' | 'Other';
  title: string;
  issuingAuthority: string;
  referenceLabel: string;
  description: string;
  originalFileName: string | null;
  originalUploadedAt: string | null;
  redactedFileName: string | null;
  redactedUploadedAt: string | null;
  isPublic: boolean;
  allowPublicView: boolean;
  allowPublicDownload: boolean;
  updatedAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Archived';
  createdAt: string;
}

export interface PublicSiteData {
  company: CompanyInfo;
  services: ServiceItem[];
  projects: ProjectItem[];
  clients: ClientCompany[];
  employees: EmployeeProfile[];
  proprietor: ProprietorProfile;
  documents: GovernmentDocument[];
  driveFiles: DriveLinkedFile[];
}

export interface AdminUserSummary {
  id: string;
  username: string;
  email: string;
  role: 'Owner' | 'Editor';
  createdAt: string;
}

export type RoutePath =
  | '/'
  | '/about'
  | '/services'
  | '/projects'
  | '/companies'
  | '/employees'
  | '/proprietor'
  | '/documents'
  | '/contact'
  | '/admin';
