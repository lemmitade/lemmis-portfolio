import type { ProjectCaseStudy } from '../data/portfolio';

export type ContentBlockType =
  | 'hero-media'
  | 'project-introduction'
  | 'challenge'
  | 'creative-strategy'
  | 'concept-development'
  | 'logo-presentation'
  | 'typography'
  | 'color-palette'
  | 'brand-applications'
  | 'packaging-mockups'
  | 'campaign-visuals'
  | 'editorial-layouts'
  | 'image-gallery'
  | 'video-embed'
  | 'text-image'
  | 'full-width-visual'
  | 'results-outcomes';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  title: string;
  subtitle?: string;
  body?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  gallery?: Array<{
    url: string;
    alt?: string;
    caption?: string;
    slotTitle?: string;
    aspect?: '16x9' | '4x3';
    isMockup?: boolean;
  }>;
  meta?: unknown;
}

export interface WorkCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  coverImage: string;
  displayOrder: number;
  status: 'published' | 'draft';
  isAllWork: boolean;
  seoTitle: string;
  seoDescription: string;
  projectCount: number;
}

export interface WorkPageSettings {
  mainHeading: string;
  supportingDescription: string;
  introText: string;
  sectionLabel: string;
  gridLayout: 'editorial' | '2-col' | '3-col';
  emptyStateMessage: string;
  footerCtaHeading: string;
  footerCtaLabel: string;
  footerCtaDestination: string;
  accentColor?: string;
  backgroundTone?: string;
}

export interface LogoEntry {
  id: number;
  slug: string;
  brandName: string;
  imageUrl: string;
  format: string;
  category: 'Wordmarks' | 'Symbol marks' | 'Monograms' | 'Emblems' | 'Combination marks';
  industry: string;
  year: string;
  description: string;
  relatedProjectSlug: string;
  backgroundPref: 'dark' | 'light';
  featured: boolean;
  displayOrder: number;
  status: 'published' | 'draft';
  variations: string[];
}

export interface MediaItem {
  id: number;
  filename: string;
  original_name: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  project_slug: string;
  alt_text: string;
  description: string;
  created_at: string;
}

export interface AdminProjectRecord {
  id: number;
  slug: string;
  title: string;
  client: string;
  category: string;
  disciplineTags: string[];
  categoryIds: number[];
  categorySlugs: string[];
  year: string;
  role: string;
  scope: string;
  credits: string;
  servicesList: string[];
  videoPreview: string;
  accentColor: string;
  status: 'published' | 'draft' | 'archived';
  isDraft: boolean;
  featured: boolean;
  displayOrder: number;
  shortDescriptor: string;
  coverImage: string;
  coverAlt: string;
  background: string;
  challenge: string;
  strategy: string;
  concept: string;
  identitySystem: ProjectCaseStudy['identitySystem'];
  gallery: Array<{
    url: string;
    alt: string;
    caption?: string;
    slotTitle?: string;
    aspect?: '16x9' | '4x3';
    isMockup?: boolean;
  }>;
  contentBlocks: ContentBlock[];
}

export interface DynamicProjectCaseStudy extends ProjectCaseStudy {
  id?: number;
  categoryIds?: number[];
  categorySlugs?: string[];
  credits?: string;
  servicesList?: string[];
  videoPreview?: string;
  contentBlocks?: ContentBlock[];
}

export interface SiteSettings {
  brand: string;
  name: string;
  role: string;
  location: string;
  availability: string;
  heroHeadline: string;
  positioning: string;
  ctaPrimaryText: string;
  ctaSecondaryText: string;
  philosophy: string;
  introductionLead: string;
  pillars: Array<{ title: string; description: string }>;
  bio: string[];
  profileImage: string;
  experience: Array<{ role: string; company: string; period: string; mode?: string }>;
  services: string[];
  tools: string[];
  contactHeadline: string;
  email: string;
  phone: string;
  socials: Array<{ label: string; value: string }>;
  cvUrl: string;
  footerNote: string;
  seoTitle: string;
  seoDescription: string;
  workPageSettings?: WorkPageSettings;
  navigationItems?: Array<{ label: string; target: string }>;
}

const TOKEN_KEY = 'lemmi_admin_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function mapApiProjectToCaseStudy(p: AdminProjectRecord): DynamicProjectCaseStudy {
  const gallerySlots = (p.gallery || []).map((g, idx) => ({
    src: g.url,
    alt: g.alt || p.title,
    slotTitle: g.slotTitle || g.caption || `Application 0${idx + 1}`,
    slotHint: '',
    intakeFolder: '',
    aspect: g.aspect || ('4x3' as const),
    isMockup: g.isMockup ?? true,
  }));

  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    client: p.client || p.title,
    category: p.category,
    disciplineTags: (p.disciplineTags || []) as ProjectCaseStudy['disciplineTags'],
    categoryIds: p.categoryIds || [],
    categorySlugs: p.categorySlugs || [],
    year: p.year,
    role: p.role,
    scope: p.scope,
    credits: p.credits || '',
    servicesList: p.servicesList || [],
    videoPreview: p.videoPreview || '',
    accentColor: p.accentColor || '#111110',
    isDraft: p.status !== 'published',
    featured: p.featured,
    shortDescriptor: p.shortDescriptor,
    coverMedia: {
      src: p.coverImage,
      alt: p.coverAlt || p.title,
      slotTitle: p.title,
      slotHint: '',
      intakeFolder: '',
      aspect: '16x9',
      isMockup: true,
    },
    background: p.background,
    challenge: p.challenge,
    strategy: p.strategy,
    concept: p.concept,
    identitySystem: p.identitySystem || {
      primaryLogo: { alt: p.title, slotTitle: 'Primary Mark', slotHint: '', intakeFolder: '', aspect: '16x9' },
      secondaryLogo: { alt: p.title, slotTitle: 'Secondary', slotHint: '', intakeFolder: '', aspect: '16x9' },
      clearSpaceNote: '',
      colors: [],
      typography: [],
      graphicElements: { alt: p.title, slotTitle: 'Visual System', slotHint: '', intakeFolder: '', aspect: '16x9' },
    },
    applications: gallerySlots,
    closingGallery: p.coverImage
      ? [
          {
            src: p.coverImage,
            alt: p.coverAlt || p.title,
            slotTitle: 'Overview',
            slotHint: '',
            intakeFolder: '',
            aspect: '16x9',
            isMockup: true,
          },
        ]
      : [],
    contentBlocks: p.contentBlocks || [],
    missingAssets: [],
  };
}
