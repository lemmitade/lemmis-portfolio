import 'dotenv/config';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS, SITE_META } from '../src/data/portfolio.js';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.NEON_DATABASE_URL ||
  process.env.NEON_POSTGRES_URL ||
  Object.entries(process.env).find(
    ([k, v]) =>
      Boolean(v) &&
      (k.endsWith('_DATABASE_URL') || k.endsWith('_POSTGRES_URL')) &&
      String(v).startsWith('postgres')
  )?.[1];
if (!DATABASE_URL) {
  console.warn(
    '[Neon DB] DATABASE_URL / POSTGRES_URL is not set. Add it to Vercel Environment Variables (Production & Preview) or .env.'
  );
}

export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl:
    DATABASE_URL && !DATABASE_URL.includes('localhost')
      ? { rejectUnauthorized: false }
      : undefined,
});

const UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(process.cwd(), 'server', 'uploads');
try {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch {
  // Ignore on read-only serverless environments
}

export const DEFAULT_WORK_CATEGORIES = [
  {
    slug: 'all-work',
    name: 'ALL WORK',
    description:
      'Complete archive of published brand identities, campaigns, packaging, editorial publications, and digital experiences.',
    cover_image: '/images/projects/bekur-general-trading/mockups/mockup_01.jpg',
    is_all_work: true,
    seo_title: 'All Work — LEMMI® Brand Designer',
    seo_description: 'Explore all published brand identity, packaging, editorial, and campaign projects by Lemmi.',
  },
  {
    slug: 'brand-identity',
    name: 'BRAND IDENTITY',
    description:
      'Strategic logo systems, monograms, brand guidelines, and cohesive corporate identities.',
    cover_image: '/images/projects/bekur-general-trading/hero.png',
    is_all_work: false,
    seo_title: 'Brand Identity — LEMMI®',
    seo_description: 'Brand identity systems, guidelines, and logo design by Lemmi.',
  },
  {
    slug: 'campaigns',
    name: 'CAMPAIGNS',
    description:
      'Integrated marketing campaigns, product launches, and event activations built for audience engagement.',
    cover_image: '/images/projects/pizzahut-et/hero.png',
    is_all_work: false,
    seo_title: 'Campaigns — LEMMI®',
    seo_description: 'Marketing campaigns and event brand activations by Lemmi.',
  },
  {
    slug: 'social-media',
    name: 'SOCIAL MEDIA',
    description:
      'Scroll-stopping social media systems, seasonal storytelling, and digital content series.',
    cover_image: '/images/projects/enku-coffee/social.png',
    is_all_work: false,
    seo_title: 'Social Media — LEMMI®',
    seo_description: 'Social media design and digital campaign content by Lemmi.',
  },
  {
    slug: 'packaging',
    name: 'PACKAGING',
    description:
      'Tactile retail packaging, coffee pouches, structural dielines, and print-ready product systems.',
    cover_image: '/images/projects/giftycof/mockups/mockup_02.jpg',
    is_all_work: false,
    seo_title: 'Packaging Design — LEMMI®',
    seo_description: 'Product packaging and structural design by Lemmi.',
  },
  {
    slug: 'editorial-design',
    name: 'EDITORIAL DESIGN',
    description:
      'Company profiles, multi-page corporate magazines, notebooks, and print collateral.',
    cover_image: '/images/projects/global-bank-birtuagar/hero.png',
    is_all_work: false,
    seo_title: 'Editorial Design — LEMMI®',
    seo_description: 'Editorial publications, company profiles, and print design by Lemmi.',
  },
  {
    slug: 'motion-and-digital',
    name: 'MOTION & DIGITAL',
    description:
      'Digital brand experiences, interactive campaign assets, and motion-ready visual systems.',
    cover_image: '/images/projects/logofolio/hero.png',
    is_all_work: false,
    seo_title: 'Motion & Digital — LEMMI®',
    seo_description: 'Digital design and interactive brand systems by Lemmi.',
  },
];

export const DEFAULT_WORK_PAGE_SETTINGS = {
  mainHeading: 'Brand Identity & Campaign Case Studies',
  supportingDescription:
    'Verified projects across brand identity, packaging, editorial print, event branding, and social campaigns—filter by discipline or open any case study.',
  introText: 'Selected Works & Independent Disciplines',
  sectionLabel: 'Selected Work',
  gridLayout: 'editorial',
  emptyStateMessage: 'No published projects in this category yet. Check back soon or explore All Work.',
  footerCtaHeading: 'Have a brand or campaign in mind?',
  footerCtaLabel: 'Start a Project',
  footerCtaDestination: '#contact',
  accentColor: '#111110',
  backgroundTone: '#f6f4ef',
};

function mapProjectToCategorySlugs(slug: string, category: string, tags: string[]): string[] {
  const joined = `${slug} ${category} ${tags.join(' ')}`.toLowerCase();
  const matched = new Set<string>();
  if (joined.includes('brand') || joined.includes('logo') || joined.includes('bekur') || joined.includes('enku') || joined.includes('giftycof')) {
    matched.add('brand-identity');
  }
  if (joined.includes('campaign') || joined.includes('event') || joined.includes('pizzahut') || joined.includes('coldstone') || joined.includes('long-tea') || joined.includes('radbest')) {
    matched.add('campaigns');
  }
  if (joined.includes('social') || joined.includes('golden-tulip') || joined.includes('lewis') || joined.includes('enku') || joined.includes('gm-furniture')) {
    matched.add('social-media');
  }
  if (joined.includes('packaging') || joined.includes('giftycof')) {
    matched.add('packaging');
  }
  if (joined.includes('editorial') || joined.includes('profile') || joined.includes('publication') || joined.includes('global-bank') || joined.includes('gm-furniture') || joined.includes('bekur')) {
    matched.add('editorial-design');
  }
  if (joined.includes('digital') || joined.includes('motion')) {
    matched.add('motion-and-digital');
  }
  if (matched.size === 0) matched.add('brand-identity');
  return Array.from(matched);
}

function buildInitialContentBlocks(p: {
  slug: string;
  title: string;
  short_descriptor?: string;
  cover_image?: string;
  background?: string;
  challenge?: string;
  strategy?: string;
  concept?: string;
  identity_system?: string;
  gallery?: string;
}) {
  const blocks: Array<Record<string, unknown>> = [];
  let idx = 1;
  const nextId = () => `blk_${p.slug}_${idx++}`;

  if (p.background) {
    blocks.push({
      id: nextId(),
      type: 'project-introduction',
      title: 'Brand Background',
      body: p.background,
    });
  }
  if (p.challenge) {
    blocks.push({
      id: nextId(),
      type: 'challenge',
      title: 'Challenge & Objectives',
      body: p.challenge,
    });
  }
  if (p.strategy) {
    blocks.push({
      id: nextId(),
      type: 'creative-strategy',
      title: 'Creative Strategy',
      body: p.strategy,
    });
  }
  if (p.concept) {
    blocks.push({
      id: nextId(),
      type: 'concept-development',
      title: 'Concept & Visual Direction',
      body: p.concept,
    });
  }
  const idSys = JSON.parse(p.identity_system || '{}');
  if (idSys?.colors?.length) {
    blocks.push({
      id: nextId(),
      type: 'color-palette',
      title: 'Color Palette',
      meta: idSys.colors,
    });
  }
  if (idSys?.typography?.length) {
    blocks.push({
      id: nextId(),
      type: 'typography',
      title: 'Typography System',
      body: idSys.clearSpaceNote || '',
      meta: idSys.typography,
    });
  }
  const gal = JSON.parse(p.gallery || '[]');
  if (Array.isArray(gal) && gal.length > 0) {
    blocks.push({
      id: nextId(),
      type: 'image-gallery',
      title: 'Brand Applications & Mockups',
      gallery: gal,
    });
  }
  return blocks;
}

export async function initDatabase() {
  if (!DATABASE_URL) {
    throw new Error(
      'Missing DATABASE_URL (or POSTGRES_URL) environment variable. Check Vercel Project Settings -> Environment Variables.'
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cms_users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL DEFAULT 'Admin',
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS work_categories (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_all_work BOOLEAN NOT NULL DEFAULT FALSE,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      client TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      discipline_tags TEXT NOT NULL DEFAULT '[]',
      year TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '',
      accent_color TEXT NOT NULL DEFAULT '#111110',
      status TEXT NOT NULL DEFAULT 'published',
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      display_order INTEGER NOT NULL DEFAULT 0,
      short_descriptor TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      cover_alt TEXT NOT NULL DEFAULT '',
      background TEXT NOT NULL DEFAULT '',
      challenge TEXT NOT NULL DEFAULT '',
      strategy TEXT NOT NULL DEFAULT '',
      concept TEXT NOT NULL DEFAULT '',
      identity_system TEXT NOT NULL DEFAULT '{}',
      gallery TEXT NOT NULL DEFAULT '[]',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE projects ADD COLUMN IF NOT EXISTS credits TEXT NOT NULL DEFAULT '';
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS services_list TEXT NOT NULL DEFAULT '[]';
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS video_preview TEXT NOT NULL DEFAULT '';
    ALTER TABLE projects ADD COLUMN IF NOT EXISTS content_blocks TEXT NOT NULL DEFAULT '[]';

    CREATE TABLE IF NOT EXISTS project_categories (
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES work_categories(id) ON DELETE CASCADE,
      PRIMARY KEY (project_id, category_id)
    );

    CREATE TABLE IF NOT EXISTS logos (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      brand_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      format TEXT NOT NULL DEFAULT 'PNG',
      category TEXT NOT NULL DEFAULT 'Combination marks',
      industry TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      related_project_slug TEXT NOT NULL DEFAULT '',
      background_pref TEXT NOT NULL DEFAULT 'dark',
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      display_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      variations TEXT NOT NULL DEFAULT '[]',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS media (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      project_slug TEXT NOT NULL DEFAULT '',
      alt_text TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id SERIAL PRIMARY KEY,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_title TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed or sync admin user
  const defaultPass = process.env.ADMIN_PASSWORD || 'lemmi-admin-2026';
  const userRes = await pool.query('SELECT id, password_hash FROM cms_users WHERE LOWER(email) = $1', [
    'lemmitade20@gmail.com',
  ]);
  if (userRes.rows.length === 0) {
    const hash = bcrypt.hashSync(defaultPass, 10);
    await pool.query(
      'INSERT INTO cms_users (email, password_hash, name, role) VALUES ($1, $2, $3, $4)',
      ['lemmitade20@gmail.com', hash, 'Lemmi Tadesse', 'admin']
    );
  } else if (process.env.ADMIN_PASSWORD || !userRes.rows[0].password_hash) {
    const hash = bcrypt.hashSync(defaultPass, 10);
    await pool.query("UPDATE cms_users SET password_hash = $1, role = 'admin' WHERE id = $2", [
      hash,
      userRes.rows[0].id,
    ]);
  }

  // Seed settings if empty + ensure workPageSettings & navigationItems exist
  const settingsRes = await pool.query('SELECT COUNT(*)::int AS c FROM site_settings');
  if (settingsRes.rows[0].c === 0) {
    const defaultSettings = {
      brand: SITE_META.brand,
      name: SITE_META.name,
      role: SITE_META.role,
      location: SITE_META.location,
      availability: SITE_META.availability,
      heroHeadline: SITE_META.heroHeadline,
      positioning: SITE_META.positioning,
      ctaPrimaryText: 'Explore Selected Work',
      ctaSecondaryText: 'Let’s Work Together',
      philosophy: SITE_META.philosophy,
      introductionLead: SITE_META.introductionLead,
      pillars: SITE_META.pillars,
      bio: SITE_META.about.bio,
      profileImage: '',
      experience: SITE_META.about.experience,
      services: SITE_META.about.services,
      tools: SITE_META.about.tools,
      contactHeadline: SITE_META.contact.headline,
      email: SITE_META.contact.email,
      phone: SITE_META.contact.phone,
      socials: SITE_META.contact.socials,
      cvUrl: '/Lemmi-Brand-Portfolio.pdf',
      footerNote: '© 2026 Lemmi Tadesse — Brand Designer. Built with strategic clarity.',
      seoTitle: 'LEMMI. — Brand Designer & Creative Strategist',
      seoDescription:
        'Personal brand design portfolio of Lemmi Tadesse: brand identity systems, packaging, editorial print, art direction, and campaign design.',
      workPageSettings: DEFAULT_WORK_PAGE_SETTINGS,
      navigationItems: [
        { label: 'Work', target: '#work' },
        { label: 'Logofolio', target: '#logofolio' },
        { label: 'Services', target: '#services' },
        { label: 'About', target: '#about' },
        { label: 'Contact', target: '#contact' },
      ],
    };
    for (const [k, v] of Object.entries(defaultSettings)) {
      await pool.query(
        'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [k, JSON.stringify(v)]
      );
    }
  } else {
    await pool.query(
      'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
      ['workPageSettings', JSON.stringify(DEFAULT_WORK_PAGE_SETTINGS)]
    );
    await pool.query(
      'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
      [
        'navigationItems',
        JSON.stringify([
          { label: 'Work', target: '#work' },
          { label: 'Logofolio', target: '#logofolio' },
          { label: 'Services', target: '#services' },
          { label: 'About', target: '#about' },
          { label: 'Contact', target: '#contact' },
        ]),
      ]
    );
  }

  // Seed work_categories if empty
  const catRes = await pool.query('SELECT COUNT(*)::int AS c FROM work_categories');
  if (catRes.rows[0].c === 0) {
    for (let i = 0; i < DEFAULT_WORK_CATEGORIES.length; i++) {
      const c = DEFAULT_WORK_CATEGORIES[i];
      await pool.query(
        `INSERT INTO work_categories (
          slug, name, description, cover_image, display_order, status, is_all_work, seo_title, seo_description
        ) VALUES ($1,$2,$3,$4,$5,'published',$6,$7,$8) ON CONFLICT (slug) DO NOTHING`,
        [
          c.slug,
          c.name,
          c.description,
          c.cover_image,
          i + 1,
          c.is_all_work,
          c.seo_title,
          c.seo_description,
        ]
      );
    }
  }

  // Seed projects if empty
  const projRes = await pool.query('SELECT COUNT(*)::int AS c FROM projects');
  if (projRes.rows[0].c === 0) {
    const coverOverrides: Record<string, string> = {
      'bekur-general-trading': '/images/projects/bekur-general-trading/cover.jpg',
      'enku-coffee': '/images/projects/enku-coffee/mockups/mockup_01.jpg',
      giftycof: '/images/projects/giftycof/cover.png',
      'gm-furniture': '/images/projects/gm-furniture/mockups/mockup_01.jpg',
      'golden-tulip': '/images/projects/golden-tulip/social-grid.jpg',
      lewis: '/images/projects/lewis/social-grid.jpg',
      radbest: '/images/projects/radbest/social-grid.jpg',
      'coldstone-et': '/images/projects/coldstone-et/social-grid.jpg',
      'long-tea': '/images/projects/long-tea/social-grid.jpg',
      'pizzahut-et': '/images/projects/pizzahut-et/social-grid.jpg',
    };

    for (let idx = 0; idx < PROJECTS.length; idx++) {
      const p = PROJECTS[idx];
      const mockupDir = path.resolve(
        process.cwd(),
        'public',
        'images',
        'projects',
        p.slug,
        'mockups'
      );
      const mockupFiles = fs.existsSync(mockupDir)
        ? fs.readdirSync(mockupDir).sort()
        : [];

      const mockupItems = mockupFiles.map((f, i) => ({
        url: `/images/projects/${p.slug}/mockups/${f}`,
        alt: `${p.title} mockup ${i + 1}`,
        slotTitle: `Brand Mockup ${String(i + 1).padStart(2, '0')}`,
        aspect: '4x3',
        isMockup: true,
      }));

      const baseGallery = [...(p.applications || []), ...(p.closingGallery || [])]
        .filter((m) => m.src)
        .map((m) => ({
          url: m.src!,
          alt: m.alt,
          caption: m.slotTitle,
          slotTitle: m.slotTitle,
          aspect: m.aspect || '16x9',
          isMockup: Boolean(m.isMockup),
        }));

      const galleryItems = [...mockupItems, ...baseGallery];
      const coverImg = coverOverrides[p.slug] || p.coverMedia?.src || '';

      const blocks = buildInitialContentBlocks({
        slug: p.slug,
        title: p.title,
        short_descriptor: p.shortDescriptor,
        cover_image: coverImg,
        background: p.background || '',
        challenge: p.challenge,
        strategy: p.strategy || '',
        concept: p.concept,
        identity_system: JSON.stringify(p.identitySystem || {}),
        gallery: JSON.stringify(galleryItems),
      });

      await pool.query(
        `INSERT INTO projects (
          slug, title, client, category, discipline_tags, year, role, scope,
          accent_color, status, featured, display_order, short_descriptor,
          cover_image, cover_alt, background, challenge, strategy, concept,
          identity_system, gallery, content_blocks
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
        [
          p.slug,
          p.title,
          p.client || p.title,
          p.category,
          JSON.stringify(p.disciplineTags || []),
          p.year || '',
          p.role || 'Brand Designer',
          p.scope || '',
          p.accentColor,
          p.isDraft ? 'draft' : 'published',
          Boolean(p.featured),
          idx + 1,
          p.shortDescriptor,
          coverImg,
          p.coverMedia?.alt || p.title,
          p.background || '',
          p.challenge,
          p.strategy || '',
          p.concept,
          JSON.stringify(p.identitySystem || {}),
          JSON.stringify(galleryItems),
          JSON.stringify(blocks),
        ]
      );
    }
  }

  // Migrate existing projects -> project_categories & content_blocks if empty
  const pcRes = await pool.query('SELECT COUNT(*)::int AS c FROM project_categories');
  if (pcRes.rows[0].c === 0) {
    const cats = (await pool.query('SELECT id, slug FROM work_categories')).rows as Array<{
      id: number;
      slug: string;
    }>;
    const catBySlug = new Map(cats.map((c) => [c.slug, c.id]));
    const allProjs = (await pool.query('SELECT * FROM projects')).rows;

    for (const p of allProjs) {
      const tags = JSON.parse((p.discipline_tags as string) || '[]') as string[];
      const slugs = mapProjectToCategorySlugs(p.slug, p.category, tags);
      for (const s of slugs) {
        const cid = catBySlug.get(s);
        if (cid) {
          await pool.query(
            'INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [p.id, cid]
          );
        }
      }
      const existingBlocks = JSON.parse((p.content_blocks as string) || '[]');
      if (!Array.isArray(existingBlocks) || existingBlocks.length === 0) {
        const blocks = buildInitialContentBlocks(p);
        await pool.query('UPDATE projects SET content_blocks = $1 WHERE id = $2', [
          JSON.stringify(blocks),
          p.id,
        ]);
      }
    }
  }

  // Ensure giftycof uses only the new mockups (remove old hero.png / identity.png from gallery & blocks)
  const giftyRow = await pool.query(
    "SELECT id, gallery, content_blocks FROM projects WHERE slug = 'giftycof'"
  );
  if (giftyRow.rows[0]) {
    const oldSet = new Set([
      '/images/projects/giftycof/hero.png',
      '/images/projects/giftycof/identity.png',
      '/images/projects/giftycof/mockups/mockup_02.jpg',
    ]);
    const extraGifty = [
      {
        url: '/images/projects/giftycof/mockups/mockup_07.jpg',
        alt: 'Giftycof barista apron, cap, and 250g filter coffee pouch mockup',
        slotTitle: 'Apron & Packaging Mockup',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/giftycof/mockups/mockup_08.jpg',
        alt: 'Giftycof espresso machine drip tray with cups and 250g coffee bag',
        slotTitle: 'Espresso Bar & Bag Mockup',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/giftycof/mockups/mockup_09.jpg',
        alt: 'Giftycof branded burlap coffee sacks',
        slotTitle: 'Burlap Coffee Sacks',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/giftycof/mockups/mockup_10.jpg',
        alt: 'Giftycof stacked teal takeaway cups on espresso machine',
        slotTitle: 'Teal Cups & Espresso Bar',
        aspect: '4x3',
        isMockup: true,
      },
    ];
    const gGalFiltered = (
      JSON.parse((giftyRow.rows[0].gallery as string) || '[]') as Array<{ url: string }>
    ).filter((g) => !oldSet.has(g.url));
    const existingUrls = new Set(gGalFiltered.map((g) => g.url));
    const gGal = [...gGalFiltered, ...extraGifty.filter((x) => !existingUrls.has(x.url))];
    const gBlocks = (
      JSON.parse((giftyRow.rows[0].content_blocks as string) || '[]') as Array<{
        type?: string;
        gallery?: Array<{ url: string }>;
        [k: string]: unknown;
      }>
    ).map((b) =>
      b.type === 'image-gallery' && Array.isArray(b.gallery)
        ? { ...b, gallery: gGal }
        : b
    );
    await pool.query(
      "UPDATE projects SET cover_image = '/images/projects/giftycof/cover.png', gallery = $1, content_blocks = $2 WHERE id = $3",
      [JSON.stringify(gGal), JSON.stringify(gBlocks), giftyRow.rows[0].id]
    );
  }

  // Ensure bekur-general-trading uses only the new mockups (remove old hero.png / stationery.png / spreads.png)
  const bekurRow = await pool.query(
    "SELECT id, gallery, content_blocks FROM projects WHERE slug = 'bekur-general-trading'"
  );
  if (bekurRow.rows[0]) {
    const oldBekur = new Set([
      '/images/projects/bekur-general-trading/hero.png',
      '/images/projects/bekur-general-trading/stationery.png',
      '/images/projects/bekur-general-trading/spreads.png',
    ]);
    const bGal = (
      JSON.parse((bekurRow.rows[0].gallery as string) || '[]') as Array<{ url: string }>
    ).filter((g) => !oldBekur.has(g.url));
    const bBlocks = (
      JSON.parse((bekurRow.rows[0].content_blocks as string) || '[]') as Array<{
        type?: string;
        gallery?: Array<{ url: string }>;
        [k: string]: unknown;
      }>
    ).map((b) =>
      b.type === 'image-gallery' && Array.isArray(b.gallery)
        ? { ...b, gallery: bGal }
        : b
    );
    await pool.query(
      "UPDATE projects SET cover_image = '/images/projects/bekur-general-trading/cover.jpg', gallery = $1, content_blocks = $2 WHERE id = $3",
      [JSON.stringify(bGal), JSON.stringify(bBlocks), bekurRow.rows[0].id]
    );
  }

  // Ensure enku-coffee uses only the new mockups (remove old hero.png / social.png from gallery & blocks)
  const enkuRow = await pool.query(
    "SELECT id, gallery, content_blocks FROM projects WHERE slug = 'enku-coffee'"
  );
  if (enkuRow.rows[0]) {
    const oldEnku = new Set([
      '/images/projects/enku-coffee/hero.png',
      '/images/projects/enku-coffee/social.png',
    ]);
    const eGal = (
      JSON.parse((enkuRow.rows[0].gallery as string) || '[]') as Array<{ url: string }>
    ).filter((g) => !oldEnku.has(g.url));
    const eBlocks = (
      JSON.parse((enkuRow.rows[0].content_blocks as string) || '[]') as Array<{
        gallery?: Array<{ url: string }>;
        [k: string]: unknown;
      }>
    ).map((b) =>
      Array.isArray(b.gallery)
        ? { ...b, gallery: b.gallery.filter((g) => !oldEnku.has(g.url)) }
        : b
    );
    await pool.query(
      'UPDATE projects SET gallery = $1, content_blocks = $2 WHERE id = $3',
      [JSON.stringify(eGal), JSON.stringify(eBlocks), enkuRow.rows[0].id]
    );
  }

  // Keep logofolio, radbest, coldstone-et, lewis, long-tea, and pizzahut-et galleries empty
  for (const emptySlug of ['logofolio', 'radbest', 'coldstone-et', 'lewis', 'long-tea', 'pizzahut-et']) {
    const emptyRow = await pool.query(
      'SELECT id, content_blocks FROM projects WHERE slug = $1',
      [emptySlug]
    );
    if (emptyRow.rows[0]) {
      const blocks = JSON.parse((emptyRow.rows[0].content_blocks as string) || '[]') as Array<{
        type?: string;
      }>;
      const filteredBlocks = blocks.filter((b) => b.type !== 'image-gallery');
      const coverMap: Record<string, string> = {
        radbest: '/images/projects/radbest/social-grid.jpg',
        'coldstone-et': '/images/projects/coldstone-et/social-grid.jpg',
        'long-tea': '/images/projects/long-tea/social-grid.jpg',
        'pizzahut-et': '/images/projects/pizzahut-et/social-grid.jpg',
      };
      const newCov = coverMap[emptySlug];
      await pool.query(
        newCov
          ? 'UPDATE projects SET cover_image = $1, gallery = \'[]\', content_blocks = $2 WHERE id = $3'
          : "UPDATE projects SET gallery = '[]', content_blocks = $1 WHERE id = $2",
        newCov
          ? [newCov, JSON.stringify(filteredBlocks), emptyRow.rows[0].id]
          : [JSON.stringify(filteredBlocks), emptyRow.rows[0].id]
      );
    }
  }

  const gmRow = await pool.query(
    "SELECT id, content_blocks FROM projects WHERE slug = 'gm-furniture'"
  );
  if (gmRow.rows[0]) {
    const gmGallery = [
      {
        url: '/images/projects/gm-furniture/mockups/mockup_01.jpg',
        alt: 'GM Furniture Instagram carousel and social media grid mockup',
        slotTitle: 'Social Media Campaign Grid',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/gm-furniture/mockups/mockup_02.jpg',
        alt: 'GM Furniture Live Simple crimson hardcover notebook mockup',
        slotTitle: '"Live Simple." Branded Notebook',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/gm-furniture/mockups/mockup_03.png',
        alt: 'GM Furniture 2024 Company Profile booklet mockup',
        slotTitle: '2024 Company Profile Booklet',
        aspect: '4x3',
        isMockup: true,
      },
      {
        url: '/images/projects/gm-furniture/mockups/mockup_04.jpg',
        alt: 'GM Furniture Merry Christmas postcard and Job Fair leaflet mockup',
        slotTitle: 'Holiday Card & Job Fair Leaflet',
        aspect: '4x3',
        isMockup: true,
      },
    ];
    const blocks = (
      JSON.parse((gmRow.rows[0].content_blocks as string) || '[]') as Array<{
        type?: string;
        [k: string]: unknown;
      }>
    ).filter((b) => b.type !== 'image-gallery');
    blocks.push({
      id: 'blk_gm_gallery',
      type: 'image-gallery',
      title: 'Brand Applications & Mockups',
      gallery: gmGallery,
    });
    await pool.query(
      "UPDATE projects SET cover_image = '/images/projects/gm-furniture/mockups/mockup_01.jpg', gallery = $1, content_blocks = $2 WHERE id = $3",
      [JSON.stringify(gmGallery), JSON.stringify(blocks), gmRow.rows[0].id]
    );
  }

  // Sync updated social-grid.jpg mockups for Long Tea, Pizza Hut ET, Cold Stone ET, Golden Tulip, and Lewis
  const socialUpdates: Array<{ slug: string; oldUrl: string; newUrl: string; setCover: boolean }> = [
    {
      slug: 'long-tea',
      oldUrl: '/images/projects/long-tea/social.png',
      newUrl: '/images/projects/long-tea/social-grid.jpg',
      setCover: false,
    },
    {
      slug: 'pizzahut-et',
      oldUrl: '/images/projects/pizzahut-et/social.png',
      newUrl: '/images/projects/pizzahut-et/social-grid.jpg',
      setCover: false,
    },
    {
      slug: 'coldstone-et',
      oldUrl: '/images/projects/coldstone-et/social.png',
      newUrl: '/images/projects/coldstone-et/social-grid.jpg',
      setCover: false,
    },
    {
      slug: 'golden-tulip',
      oldUrl: '/images/projects/golden-tulip/hero.png',
      newUrl: '/images/projects/golden-tulip/social-grid.jpg',
      setCover: true,
    },
    {
      slug: 'lewis',
      oldUrl: '/images/projects/lewis/hero.png',
      newUrl: '/images/projects/lewis/social-grid.jpg',
      setCover: true,
    },
  ];
  for (const su of socialUpdates) {
    const sRow = await pool.query(
      'SELECT id, cover_image, gallery, content_blocks FROM projects WHERE slug = $1',
      [su.slug]
    );
    if (sRow.rows[0]) {
      const r = sRow.rows[0];
      const nextCover = su.setCover ? su.newUrl : r.cover_image;
      const nextGal = (
        JSON.parse((r.gallery as string) || '[]') as Array<{ url: string; [k: string]: unknown }>
      ).map((g) => (g.url === su.oldUrl ? { ...g, url: su.newUrl } : g));
      const nextBlocks = (
        JSON.parse((r.content_blocks as string) || '[]') as Array<{
          gallery?: Array<{ url: string; [k: string]: unknown }>;
          [k: string]: unknown;
        }>
      ).map((b) =>
        Array.isArray(b.gallery)
          ? {
              ...b,
              gallery: b.gallery.map((g) =>
                g.url === su.oldUrl ? { ...g, url: su.newUrl } : g
              ),
            }
          : b
      );
      await pool.query(
        'UPDATE projects SET cover_image = $1, gallery = $2, content_blocks = $3 WHERE id = $4',
        [nextCover, JSON.stringify(nextGal), JSON.stringify(nextBlocks), r.id]
      );
    }
  }

  // Seed Logofolio if empty
  const logoRes = await pool.query('SELECT COUNT(*)::int AS c FROM logos');
  if (logoRes.rows[0].c === 0) {
    const SEED_LOGOS = [
      {
        slug: 'bekur-general-trading',
        brand_name: 'Bekur General Trading',
        image_url: '/images/logos/bekur general trading.png',
        format: 'PNG',
        category: 'Monograms',
        industry: 'Trading, Smart Tech & Infrastructure',
        year: '2026',
        description: 'Geometric "B" monogram balancing architectural strength and modern clarity.',
        related_project_slug: 'bekur-general-trading',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'enku-coffee',
        brand_name: 'Enku Coffee',
        image_url: '/images/logos/enku coffe.png',
        format: 'PNG',
        category: 'Symbol marks',
        industry: 'Specialty Coffee Export',
        year: '2024',
        description: 'Organic coffee-bean and leaf mark crafted for Ethiopian specialty coffee exporter Enku Coffee.',
        related_project_slug: 'enku-coffee',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'giftycof',
        brand_name: 'Giftycof',
        image_url: '/images/logos/giftycof.png',
        format: 'PNG',
        category: 'Emblems',
        industry: 'Semi-Forest Coffee & Packaging',
        year: '2025',
        description: 'Circular "G" and mountain emblem symbolizing the forest-to-cup journey.',
        related_project_slug: 'giftycof',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'tommy-mining',
        brand_name: 'Tommy Mining PLC',
        image_url: '/images/logos/tommy mining.png',
        format: 'PNG',
        category: 'Monograms',
        industry: 'Mining & Industrial',
        year: '2024',
        description: 'Interlocking "M" monogram integrated with a mining pickaxe silhouette.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'kegnumam',
        brand_name: 'Kegnumam PLC',
        image_url: '/images/logos/kegnumam.png',
        format: 'PNG',
        category: 'Emblems',
        industry: 'Construction Input Production',
        year: '2024',
        description: 'Industrial badge emblem featuring structural pillars and bold corporate typography.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: false,
      },
      {
        slug: 'taap-cards',
        brand_name: 'Taap Cards',
        image_url: '/images/logos/taap cards.png',
        format: 'PNG',
        category: 'Wordmarks',
        industry: 'Fintech & NFC Digital Cards',
        year: '2024',
        description: 'Minimalist wordmark incorporating contactless NFC wave arcs above the letterforms.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'efe-trading',
        brand_name: 'EFE Trading',
        image_url: '/images/logos/efe trading.png',
        format: 'PNG',
        category: 'Wordmarks',
        industry: 'Trading & Exchange',
        year: '2023',
        description: 'Custom typographic wordmark integrating directional exchange arrows.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: false,
      },
      {
        slug: 'wub-enjera',
        brand_name: 'Wub Enjera',
        image_url: '/images/logos/wub enjera.png',
        format: 'PNG',
        category: 'Combination marks',
        industry: 'Food & Ethiopian Culinary',
        year: '2023',
        description: 'Circular silhouette emblem pairing cultural portrait profile with teff grain.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: true,
      },
      {
        slug: 'amapiano',
        brand_name: 'Amapiano Production',
        image_url: '/images/logos/amapiano.png',
        format: 'PNG',
        category: 'Symbol marks',
        industry: 'Music & Media Production',
        year: '2023',
        description: 'Dynamic geometric camera/sound mark for entertainment production.',
        related_project_slug: '',
        background_pref: 'dark',
        featured: false,
      },
    ];

    for (let i = 0; i < SEED_LOGOS.length; i++) {
      const l = SEED_LOGOS[i];
      await pool.query(
        `INSERT INTO logos (
          slug, brand_name, image_url, format, category, industry, year,
          description, related_project_slug, background_pref, featured, display_order, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'published')`,
        [
          l.slug,
          l.brand_name,
          l.image_url,
          l.format,
          l.category,
          l.industry,
          l.year,
          l.description,
          l.related_project_slug,
          l.background_pref,
          l.featured,
          i + 1,
        ]
      );
    }
  }

  // Seed Media index if empty
  const mediaRes = await pool.query('SELECT COUNT(*)::int AS c FROM media');
  if (mediaRes.rows[0].c === 0) {
    const pubProjects = path.resolve(process.cwd(), 'public', 'images', 'projects');
    if (fs.existsSync(pubProjects)) {
      for (const slug of fs.readdirSync(pubProjects)) {
        const dir = path.join(pubProjects, slug);
        if (!fs.statSync(dir).isDirectory()) continue;
        for (const entry of fs.readdirSync(dir)) {
          const full = path.join(dir, entry);
          if (fs.statSync(full).isDirectory() && entry === 'mockups') {
            for (const mfile of fs.readdirSync(full)) {
              const mfull = path.join(full, mfile);
              const stat = fs.statSync(mfull);
              await pool.query(
                `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
                 VALUES ($1,$2,$3,'image/jpeg',$4,$5,$6,$7)`,
                [
                  mfile,
                  mfile,
                  `/images/projects/${slug}/mockups/${mfile}`,
                  stat.size,
                  slug,
                  `${slug} ${mfile}`,
                  `Brand mockup for ${slug}`,
                ]
              );
            }
          } else if (fs.statSync(full).isFile()) {
            const stat = fs.statSync(full);
            await pool.query(
              `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
               VALUES ($1,$2,$3,'image/png',$4,$5,$6,$7)`,
              [
                entry,
                entry,
                `/images/projects/${slug}/${entry}`,
                stat.size,
                slug,
                `${slug} ${entry.replace('.png', '')}`,
                `Project presentation for ${slug}`,
              ]
            );
          }
        }
      }
    }
    const pubLogos = path.resolve(process.cwd(), 'public', 'images', 'logos');
    if (fs.existsSync(pubLogos)) {
      for (const file of fs.readdirSync(pubLogos)) {
        const full = path.join(pubLogos, file);
        const stat = fs.statSync(full);
        await pool.query(
          `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
           VALUES ($1,$2,$3,'image/png',$4,'logofolio',$5,'Logofolio brand mark')`,
          [file, file, `/images/logos/${file}`, stat.size, file.replace('.png', '')]
        );
      }
    }
  }
}

export async function logActivity(action: string, entityType: string, entityTitle: string) {
  await pool.query(
    'INSERT INTO activity_log (action, entity_type, entity_title) VALUES ($1, $2, $3)',
    [action, entityType, entityTitle]
  );
}
