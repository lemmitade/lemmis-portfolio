import 'dotenv/config';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS, SITE_META } from '../src/data/portfolio';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.warn(
    '[Neon DB] DATABASE_URL is not set. Add it to .env or environment variables to connect to Neon PostgreSQL.'
  );
}

export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL && !DATABASE_URL.includes('localhost')
    ? { rejectUnauthorized: false }
    : undefined,
});

const UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(process.cwd(), 'server', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export async function initDatabase() {
  if (!DATABASE_URL) {
    throw new Error(
      'Missing DATABASE_URL environment variable. Please set your Neon PostgreSQL connection string in .env'
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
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
  const userRes = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [
    'lemmitade20@gmail.com',
  ]);
  if (userRes.rows.length === 0) {
    const hash = bcrypt.hashSync(defaultPass, 10);
    await pool.query(
      'INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4)',
      ['lemmitade20@gmail.com', hash, 'Lemmi Tadesse', 'admin']
    );
  } else if (process.env.ADMIN_PASSWORD) {
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      hash,
      userRes.rows[0].id,
    ]);
  }

  // Seed settings if empty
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
    };
    for (const [k, v] of Object.entries(defaultSettings)) {
      await pool.query(
        'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [k, JSON.stringify(v)]
      );
    }
  }

  // Seed projects if empty (including any mockups in public/images/projects/<slug>/mockups)
  const projRes = await pool.query('SELECT COUNT(*)::int AS c FROM projects');
  if (projRes.rows[0].c === 0) {
    const coverOverrides: Record<string, string> = {
      'bekur-general-trading': '/images/projects/bekur-general-trading/mockups/mockup_01.jpg',
      'enku-coffee': '/images/projects/enku-coffee/mockups/mockup_01.jpg',
      giftycof: '/images/projects/giftycof/mockups/mockup_02.jpg',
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

      await pool.query(
        `INSERT INTO projects (
          slug, title, client, category, discipline_tags, year, role, scope,
          accent_color, status, featured, display_order, short_descriptor,
          cover_image, cover_alt, background, challenge, strategy, concept,
          identity_system, gallery
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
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
        ]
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
