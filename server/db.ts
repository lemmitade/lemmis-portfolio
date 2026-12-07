import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS, SITE_META } from '../src/data/portfolio';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'portfolio.db');
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      featured INTEGER NOT NULL DEFAULT 0,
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
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS logos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      featured INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      variations TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      project_slug TEXT NOT NULL DEFAULT '',
      alt_text TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed admin user if none exists
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (userCount.c === 0) {
    const defaultPass = process.env.ADMIN_PASSWORD || 'lemmi-admin-2026';
    const hash = bcrypt.hashSync(defaultPass, 10);
    db.prepare(
      'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)'
    ).run('lemmitade20@gmail.com', hash, 'Lemmi Tadesse', 'admin');
  }

  // Seed settings if empty
  const settingsCount = db.prepare('SELECT COUNT(*) as c FROM site_settings').get() as { c: number };
  if (settingsCount.c === 0) {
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
    const stmt = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaultSettings)) {
      stmt.run(k, JSON.stringify(v));
    }
  }

  // Seed projects if empty
  const projCount = db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number };
  if (projCount.c === 0) {
    const insertProj = db.prepare(`
      INSERT INTO projects (
        slug, title, client, category, discipline_tags, year, role, scope,
        accent_color, status, featured, display_order, short_descriptor,
        cover_image, cover_alt, background, challenge, strategy, concept,
        identity_system, gallery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    PROJECTS.forEach((p, idx) => {
      const galleryItems = [
        ...(p.applications || []),
        ...(p.closingGallery || []),
      ]
        .filter((m) => m.src)
        .map((m) => ({
          url: m.src!,
          alt: m.alt,
          caption: m.slotTitle,
          slotTitle: m.slotTitle,
          aspect: m.aspect || '16x9',
          isMockup: Boolean(m.isMockup),
        }));

      insertProj.run(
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
        p.featured ? 1 : 0,
        idx + 1,
        p.shortDescriptor,
        p.coverMedia?.src || '',
        p.coverMedia?.alt || p.title,
        p.background || '',
        p.challenge,
        p.strategy || '',
        p.concept,
        JSON.stringify(p.identitySystem || {}),
        JSON.stringify(galleryItems)
      );
    });
  }

  // Seed Logofolio if empty
  const logoCount = db.prepare('SELECT COUNT(*) as c FROM logos').get() as { c: number };
  if (logoCount.c === 0) {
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
        featured: 1,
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
        featured: 1,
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
        featured: 1,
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
        featured: 1,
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
        featured: 0,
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
        featured: 1,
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
        featured: 0,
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
        featured: 1,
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
        featured: 0,
      },
    ];

    const insertLogo = db.prepare(`
      INSERT INTO logos (
        slug, brand_name, image_url, format, category, industry, year,
        description, related_project_slug, background_pref, featured, display_order, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
    `);

    SEED_LOGOS.forEach((l, i) => {
      insertLogo.run(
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
        i + 1
      );
    });
  }

  // Seed Media index from public/images/projects & public/images/logos if empty
  const mediaCount = db.prepare('SELECT COUNT(*) as c FROM media').get() as { c: number };
  if (mediaCount.c === 0) {
    const insertMedia = db.prepare(`
      INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const pubProjects = path.resolve(process.cwd(), 'public', 'images', 'projects');
    if (fs.existsSync(pubProjects)) {
      for (const slug of fs.readdirSync(pubProjects)) {
        const dir = path.join(pubProjects, slug);
        if (!fs.statSync(dir).isDirectory()) continue;
        for (const file of fs.readdirSync(dir)) {
          const full = path.join(dir, file);
          const stat = fs.statSync(full);
          insertMedia.run(
            file,
            file,
            `/images/projects/${slug}/${file}`,
            'image/png',
            stat.size,
            slug,
            `${slug} ${file.replace('.png', '')}`,
            `Project mockup for ${slug}`
          );
        }
      }
    }
    const pubLogos = path.resolve(process.cwd(), 'public', 'images', 'logos');
    if (fs.existsSync(pubLogos)) {
      for (const file of fs.readdirSync(pubLogos)) {
        const full = path.join(pubLogos, file);
        const stat = fs.statSync(full);
        insertMedia.run(
          file,
          file,
          `/images/logos/${file}`,
          'image/png',
          stat.size,
          'logofolio',
          file.replace('.png', ''),
          'Logofolio brand mark'
        );
      }
    }
  }
}

export function logActivity(action: string, entityType: string, entityTitle: string) {
  db.prepare(
    'INSERT INTO activity_log (action, entity_type, entity_title) VALUES (?, ?, ?)'
  ).run(action, entityType, entityTitle);
}
