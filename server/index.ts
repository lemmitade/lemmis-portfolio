import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { initDatabase, logActivity, pool } from './db.js';

const execFileAsync = promisify(execFile);

const app = express();
const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'lemmi-portfolio-secret-key-2026';
const UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/uploads'
  : path.resolve(process.cwd(), 'server', 'uploads');
try {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch {
  // Ignore on read-only serverless environments
}

app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
  },
});

interface AuthRequest extends Request {
  user?: { id: number; email: string; name: string; role: string };
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: number;
      email: string;
      name: string;
      role: string;
    };
    if (decoded.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required' });
      return;
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

function parseProjectRow(
  row: Record<string, unknown>,
  catMap?: Map<number, Array<{ id: number; slug: string; name: string }>>
) {
  const id = Number(row.id);
  const cats = catMap?.get(id) || [];
  return {
    id,
    slug: row.slug,
    title: row.title,
    client: row.client,
    category: row.category,
    disciplineTags: JSON.parse((row.discipline_tags as string) || '[]'),
    categoryIds: cats.map((c) => c.id),
    categorySlugs: cats.map((c) => c.slug),
    year: row.year,
    role: row.role,
    scope: row.scope,
    credits: row.credits || '',
    servicesList: JSON.parse((row.services_list as string) || '[]'),
    videoPreview: row.video_preview || '',
    accentColor: row.accent_color,
    status: row.status,
    isDraft: row.status !== 'published',
    featured: Boolean(row.featured),
    displayOrder: row.display_order,
    shortDescriptor: row.short_descriptor,
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    background: row.background,
    challenge: row.challenge,
    strategy: row.strategy,
    concept: row.concept,
    identitySystem: JSON.parse((row.identity_system as string) || '{}'),
    gallery: JSON.parse((row.gallery as string) || '[]'),
    contentBlocks: JSON.parse((row.content_blocks as string) || '[]'),
    updatedAt: row.updated_at,
  };
}

function parseCategoryRow(row: Record<string, unknown>, countMap?: Map<number, number>) {
  const id = Number(row.id);
  return {
    id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    coverImage: row.cover_image,
    displayOrder: row.display_order,
    status: row.status,
    isAllWork: Boolean(row.is_all_work),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    projectCount: countMap?.get(id) ?? 0,
    updatedAt: row.updated_at,
  };
}

function parseLogoRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    slug: row.slug,
    brandName: row.brand_name,
    imageUrl: row.image_url,
    format: row.format,
    category: row.category,
    industry: row.industry,
    year: row.year,
    description: row.description,
    relatedProjectSlug: row.related_project_slug,
    backgroundPref: row.background_pref,
    featured: Boolean(row.featured),
    displayOrder: row.display_order,
    status: row.status,
    variations: JSON.parse((row.variations as string) || '[]'),
    updatedAt: row.updated_at,
  };
}

async function getProjectCategoryMaps(publishedOnly = false) {
  const joinRes = await pool.query(`
    SELECT pc.project_id, wc.id AS cat_id, wc.slug, wc.name, p.status AS project_status
    FROM project_categories pc
    JOIN work_categories wc ON wc.id = pc.category_id
    JOIN projects p ON p.id = pc.project_id
  `);
  const catMap = new Map<number, Array<{ id: number; slug: string; name: string }>>();
  const countMap = new Map<number, number>();
  for (const r of joinRes.rows) {
    const arr = catMap.get(r.project_id) || [];
    arr.push({ id: r.cat_id, slug: r.slug, name: r.name });
    catMap.set(r.project_id, arr);
    if (!publishedOnly || r.project_status === 'published') {
      countMap.set(r.cat_id, (countMap.get(r.cat_id) || 0) + 1);
    }
  }
  return { catMap, countMap };
}

async function syncProjectCategories(projectId: number, categoryIds?: number[]) {
  if (!Array.isArray(categoryIds)) return;
  await pool.query('DELETE FROM project_categories WHERE project_id = $1', [projectId]);
  for (const cid of categoryIds) {
    await pool.query(
      'INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [projectId, Number(cid)]
    );
  }
}

async function getAllSettings(): Promise<Record<string, unknown>> {
  const { rows } = await pool.query('SELECT key, value FROM site_settings');
  const out: Record<string, unknown> = {};
  for (const r of rows) {
    try {
      out[r.key] = JSON.parse(r.value);
    } catch {
      out[r.key] = r.value;
    }
  }
  return out;
}

// ---------------- PUBLIC ROUTES ----------------
app.get('/api/health', (_req, res) => {
  const dbKeys = Object.keys(process.env).filter(
    (k) => k.includes('DATABASE') || k.includes('POSTGRES') || k.includes('NEON')
  );
  res.json({ ok: true, dbConfigured: dbKeys.length > 0, dbKeys });
});

app.get('/api/public/portfolio', async (_req, res) => {
  try {
    const settings = await getAllSettings();
    const { catMap, countMap } = await getProjectCategoryMaps(true);
    const projectRes = await pool.query(
      "SELECT * FROM projects WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    );
    const catRes = await pool.query(
      "SELECT * FROM work_categories WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    );
    const logoRes = await pool.query(
      "SELECT * FROM logos WHERE status = 'published' ORDER BY display_order ASC, id ASC"
    );

    const publishedProjects = projectRes.rows.map((r) => parseProjectRow(r, catMap));
    const categories = catRes.rows.map((r) => {
      const parsed = parseCategoryRow(r, countMap);
      if (parsed.isAllWork) {
        parsed.projectCount = publishedProjects.length;
      }
      return parsed;
    });

    res.json({
      settings,
      categories,
      projects: publishedProjects,
      logos: logoRes.rows.map(parseLogoRow),
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ---------------- AUTH ROUTES ----------------
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const { rows } = await pool.query(
      'SELECT * FROM cms_users WHERE LOWER(TRIM(email)) = LOWER(TRIM($1))',
      [String(email)]
    );
    const user = rows[0];
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

// ---------------- ADMIN DASHBOARD ----------------
app.get('/api/admin/dashboard', requireAuth, async (_req, res) => {
  try {
    const pubRes = await pool.query(
      "SELECT COUNT(*)::int AS c FROM projects WHERE status = 'published'"
    );
    const draftRes = await pool.query(
      "SELECT COUNT(*)::int AS c FROM projects WHERE status != 'published'"
    );
    const catRes = await pool.query('SELECT COUNT(*)::int AS c FROM work_categories');
    const logoRes = await pool.query('SELECT COUNT(*)::int AS c FROM logos');
    const mediaRes = await pool.query('SELECT COUNT(*)::int AS c FROM media');
    const actRes = await pool.query(
      'SELECT * FROM activity_log ORDER BY id DESC LIMIT 12'
    );

    res.json({
      stats: {
        publishedProjects: pubRes.rows[0].c,
        draftProjects: draftRes.rows[0].c,
        totalCategories: catRes.rows[0].c,
        totalLogos: logoRes.rows[0].c,
        totalMedia: mediaRes.rows[0].c,
      },
      recentActivity: actRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ---------------- ADMIN WORK CATEGORIES ----------------
app.get('/api/admin/categories', requireAuth, async (_req, res) => {
  const { countMap } = await getProjectCategoryMaps(false);
  const { rows } = await pool.query(
    'SELECT * FROM work_categories ORDER BY display_order ASC, id ASC'
  );
  const totalProj = (await pool.query('SELECT COUNT(*)::int AS c FROM projects')).rows[0].c;
  res.json({
    categories: rows.map((r) => {
      const c = parseCategoryRow(r, countMap);
      if (c.isAllWork) c.projectCount = totalProj;
      return c;
    }),
  });
});

app.post('/api/admin/categories', requireAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const name = String(b.name || 'NEW CATEGORY').trim();
    const slug = (
      b.slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
    ).trim();
    const maxRes = await pool.query(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM work_categories'
    );
    const { rows } = await pool.query(
      `INSERT INTO work_categories (
        slug, name, description, cover_image, display_order, status, is_all_work, seo_title, seo_description
      ) VALUES ($1,$2,$3,$4,$5,$6,FALSE,$7,$8) RETURNING *`,
      [
        slug,
        name,
        b.description || '',
        b.coverImage || '',
        b.displayOrder ?? maxRes.rows[0].m + 1,
        b.status || 'published',
        b.seoTitle || `${name} — LEMMI®`,
        b.seoDescription || b.description || '',
      ]
    );
    await logActivity('Created', 'category', name);
    res.status(201).json({ category: parseCategoryRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put('/api/admin/categories/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const exRes = await pool.query('SELECT * FROM work_categories WHERE id = $1', [id]);
    const existing = exRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    const b = req.body || {};
    const { rows } = await pool.query(
      `UPDATE work_categories SET
        slug = $1, name = $2, description = $3, cover_image = $4,
        display_order = $5, status = $6, seo_title = $7, seo_description = $8,
        updated_at = NOW()
      WHERE id = $9 RETURNING *`,
      [
        b.slug ?? existing.slug,
        b.name ?? existing.name,
        b.description ?? existing.description,
        b.coverImage ?? existing.cover_image,
        b.displayOrder ?? existing.display_order,
        b.status ?? existing.status,
        b.seoTitle ?? existing.seo_title,
        b.seoDescription ?? existing.seo_description,
        id,
      ]
    );
    await logActivity('Updated', 'category', (b.name ?? existing.name) as string);
    res.json({ category: parseCategoryRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete('/api/admin/categories/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const exRes = await pool.query('SELECT * FROM work_categories WHERE id = $1', [id]);
    const existing = exRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    if (existing.is_all_work) {
      res.status(400).json({ error: 'Cannot delete the primary ALL WORK category' });
      return;
    }
    const reassignTo = req.query.reassignTo ? Number(req.query.reassignTo) : null;
    if (reassignTo && reassignTo !== id) {
      const affected = await pool.query(
        'SELECT project_id FROM project_categories WHERE category_id = $1',
        [id]
      );
      for (const r of affected.rows) {
        await pool.query(
          'INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [r.project_id, reassignTo]
        );
      }
    }
    await pool.query('DELETE FROM work_categories WHERE id = $1', [id]);
    await logActivity('Deleted', 'category', existing.name);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/admin/categories/reorder', requireAuth, async (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array required' });
    return;
  }
  for (let i = 0; i < orderedIds.length; i++) {
    await pool.query('UPDATE work_categories SET display_order = $1 WHERE id = $2', [
      i + 1,
      orderedIds[i],
    ]);
  }
  await logActivity('Reordered', 'category', `${orderedIds.length} categories`);
  res.json({ ok: true });
});

// ---------------- ADMIN PROJECTS ----------------
app.get('/api/admin/projects', requireAuth, async (_req, res) => {
  const { catMap } = await getProjectCategoryMaps(false);
  const { rows } = await pool.query(
    'SELECT * FROM projects ORDER BY display_order ASC, id ASC'
  );
  res.json({ projects: rows.map((r) => parseProjectRow(r, catMap)) });
});

app.post('/api/admin/projects', requireAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const slug =
      b.slug ||
      String(b.title || 'project')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    const maxRes = await pool.query(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM projects'
    );
    const maxOrder = maxRes.rows[0].m;

    const { rows } = await pool.query(
      `INSERT INTO projects (
        slug, title, client, category, discipline_tags, year, role, scope,
        credits, services_list, video_preview,
        accent_color, status, featured, display_order, short_descriptor,
        cover_image, cover_alt, background, challenge, strategy, concept,
        identity_system, gallery, content_blocks
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25)
      RETURNING *`,
      [
        slug,
        b.title || 'Untitled Project',
        b.client || '',
        b.category || 'Brand Identity',
        JSON.stringify(b.disciplineTags || []),
        b.year || String(new Date().getFullYear()),
        b.role || 'Brand Designer',
        b.scope || '',
        b.credits || '',
        JSON.stringify(b.servicesList || []),
        b.videoPreview || '',
        b.accentColor || '#111110',
        b.status || 'draft',
        Boolean(b.featured),
        b.displayOrder ?? maxOrder + 1,
        b.shortDescriptor || '',
        b.coverImage || '',
        b.coverAlt || b.title || '',
        b.background || '',
        b.challenge || '',
        b.strategy || '',
        b.concept || '',
        JSON.stringify(b.identitySystem || { colors: [], typography: [] }),
        JSON.stringify(b.gallery || []),
        JSON.stringify(b.contentBlocks || []),
      ]
    );

    const createdId = rows[0].id as number;
    await syncProjectCategories(createdId, b.categoryIds);
    const { catMap } = await getProjectCategoryMaps(false);
    await logActivity('Created', 'project', b.title || slug);
    res.status(201).json({ project: parseProjectRow(rows[0], catMap) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put('/api/admin/projects/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const exRes = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
    const existing = exRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const b = req.body || {};
    const { rows } = await pool.query(
      `UPDATE projects SET
        title = $1, client = $2, category = $3, discipline_tags = $4, year = $5,
        role = $6, scope = $7, credits = $8, services_list = $9, video_preview = $10,
        accent_color = $11, status = $12, featured = $13,
        display_order = $14, short_descriptor = $15, cover_image = $16, cover_alt = $17,
        background = $18, challenge = $19, strategy = $20, concept = $21,
        identity_system = $22, gallery = $23, content_blocks = $24, updated_at = NOW()
      WHERE id = $25 RETURNING *`,
      [
        b.title ?? existing.title,
        b.client ?? existing.client,
        b.category ?? existing.category,
        b.disciplineTags ? JSON.stringify(b.disciplineTags) : existing.discipline_tags,
        b.year ?? existing.year,
        b.role ?? existing.role,
        b.scope ?? existing.scope,
        b.credits ?? existing.credits,
        b.servicesList ? JSON.stringify(b.servicesList) : existing.services_list,
        b.videoPreview ?? existing.video_preview,
        b.accentColor ?? existing.accent_color,
        b.status ?? existing.status,
        b.featured !== undefined ? Boolean(b.featured) : existing.featured,
        b.displayOrder ?? existing.display_order,
        b.shortDescriptor ?? existing.short_descriptor,
        b.coverImage ?? existing.cover_image,
        b.coverAlt ?? existing.cover_alt,
        b.background ?? existing.background,
        b.challenge ?? existing.challenge,
        b.strategy ?? existing.strategy,
        b.concept ?? existing.concept,
        b.identitySystem ? JSON.stringify(b.identitySystem) : existing.identity_system,
        b.gallery ? JSON.stringify(b.gallery) : existing.gallery,
        b.contentBlocks ? JSON.stringify(b.contentBlocks) : existing.content_blocks,
        id,
      ]
    );
    await syncProjectCategories(id, b.categoryIds);
    const { catMap } = await getProjectCategoryMaps(false);
    await logActivity('Updated', 'project', (b.title ?? existing.title) as string);
    res.json({ project: parseProjectRow(rows[0], catMap) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/admin/projects/:id/duplicate', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const exRes = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
    const ex = exRes.rows[0];
    if (!ex) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const newSlug = `${ex.slug}-copy-${Date.now().toString().slice(-4)}`;
    const maxRes = await pool.query(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM projects'
    );
    const { rows } = await pool.query(
      `INSERT INTO projects (
        slug, title, client, category, discipline_tags, year, role, scope,
        credits, services_list, video_preview,
        accent_color, status, featured, display_order, short_descriptor,
        cover_image, cover_alt, background, challenge, strategy, concept,
        identity_system, gallery, content_blocks
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'draft',FALSE,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
      RETURNING *`,
      [
        newSlug,
        `${ex.title} (Copy)`,
        ex.client,
        ex.category,
        ex.discipline_tags,
        ex.year,
        ex.role,
        ex.scope,
        ex.credits || '',
        ex.services_list || '[]',
        ex.video_preview || '',
        ex.accent_color,
        maxRes.rows[0].m + 1,
        ex.short_descriptor,
        ex.cover_image,
        ex.cover_alt,
        ex.background,
        ex.challenge,
        ex.strategy,
        ex.concept,
        ex.identity_system,
        ex.gallery,
        ex.content_blocks,
      ]
    );
    const copyId = rows[0].id as number;
    const catLinks = await pool.query(
      'SELECT category_id FROM project_categories WHERE project_id = $1',
      [id]
    );
    await syncProjectCategories(
      copyId,
      catLinks.rows.map((r) => r.category_id as number)
    );
    const { catMap } = await getProjectCategoryMaps(false);
    await logActivity('Duplicated', 'project', `${ex.title} (Copy)`);
    res.status(201).json({ project: parseProjectRow(rows[0], catMap) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete('/api/admin/projects/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING title', [id]);
  if (rows.length === 0) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  await logActivity('Deleted', 'project', rows[0].title);
  res.json({ ok: true });
});

app.post('/api/admin/projects/reorder', requireAuth, async (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array required' });
    return;
  }
  for (let i = 0; i < orderedIds.length; i++) {
    await pool.query('UPDATE projects SET display_order = $1 WHERE id = $2', [
      i + 1,
      orderedIds[i],
    ]);
  }
  await logActivity('Reordered', 'project', `${orderedIds.length} projects`);
  res.json({ ok: true });
});

// ---------------- ADMIN LOGOFOLIO ----------------
app.get('/api/admin/logos', requireAuth, async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM logos ORDER BY display_order ASC, id ASC');
  res.json({ logos: rows.map(parseLogoRow) });
});

app.post('/api/admin/logos', requireAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const slug =
      b.slug ||
      String(b.brandName || 'logo')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString().slice(-4);
    const maxRes = await pool.query(
      'SELECT COALESCE(MAX(display_order), 0)::int AS m FROM logos'
    );
    const maxOrder = maxRes.rows[0].m;

    const { rows } = await pool.query(
      `INSERT INTO logos (
        slug, brand_name, image_url, format, category, industry, year,
        description, related_project_slug, background_pref, featured,
        display_order, status, variations
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [
        slug,
        b.brandName || 'Untitled Mark',
        b.imageUrl || '',
        b.format || 'PNG',
        b.category || 'Combination marks',
        b.industry || '',
        b.year || String(new Date().getFullYear()),
        b.description || '',
        b.relatedProjectSlug || '',
        b.backgroundPref || 'dark',
        Boolean(b.featured),
        b.displayOrder ?? maxOrder + 1,
        b.status || 'published',
        JSON.stringify(b.variations || []),
      ]
    );
    await logActivity('Created', 'logo', b.brandName || slug);
    res.status(201).json({ logo: parseLogoRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put('/api/admin/logos/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const exRes = await pool.query('SELECT * FROM logos WHERE id = $1', [id]);
    const existing = exRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Logo not found' });
      return;
    }
    const b = req.body || {};
    const { rows } = await pool.query(
      `UPDATE logos SET
        brand_name = $1, image_url = $2, format = $3, category = $4, industry = $5,
        year = $6, description = $7, related_project_slug = $8, background_pref = $9,
        featured = $10, display_order = $11, status = $12, variations = $13,
        updated_at = NOW()
      WHERE id = $14 RETURNING *`,
      [
        b.brandName ?? existing.brand_name,
        b.imageUrl ?? existing.image_url,
        b.format ?? existing.format,
        b.category ?? existing.category,
        b.industry ?? existing.industry,
        b.year ?? existing.year,
        b.description ?? existing.description,
        b.relatedProjectSlug ?? existing.related_project_slug,
        b.backgroundPref ?? existing.background_pref,
        b.featured !== undefined ? Boolean(b.featured) : existing.featured,
        b.displayOrder ?? existing.display_order,
        b.status ?? existing.status,
        b.variations ? JSON.stringify(b.variations) : existing.variations,
        id,
      ]
    );
    await logActivity('Updated', 'logo', (b.brandName ?? existing.brand_name) as string);
    res.json({ logo: parseLogoRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete('/api/admin/logos/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await pool.query('DELETE FROM logos WHERE id = $1 RETURNING brand_name', [id]);
  if (rows.length === 0) {
    res.status(404).json({ error: 'Logo not found' });
    return;
  }
  await logActivity('Deleted', 'logo', rows[0].brand_name);
  res.json({ ok: true });
});

app.post('/api/admin/logos/reorder', requireAuth, async (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array required' });
    return;
  }
  for (let i = 0; i < orderedIds.length; i++) {
    await pool.query('UPDATE logos SET display_order = $1 WHERE id = $2', [
      i + 1,
      orderedIds[i],
    ]);
  }
  await logActivity('Reordered', 'logo', `${orderedIds.length} logos`);
  res.json({ ok: true });
});

// ---------------- ADMIN MEDIA & PDF EXTRACTION ----------------
app.get('/api/admin/media', requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const project = String(req.query.project || '').trim();
  const { rows } = await pool.query('SELECT * FROM media ORDER BY id DESC');
  let filtered = rows as Array<Record<string, unknown>>;
  if (project) {
    filtered = filtered.filter((r) => r.project_slug === project);
  }
  if (q) {
    filtered = filtered.filter(
      (r) =>
        String(r.original_name).toLowerCase().includes(q) ||
        String(r.alt_text).toLowerCase().includes(q) ||
        String(r.description).toLowerCase().includes(q)
    );
  }
  res.json({ media: filtered });
});

app.post(
  '/api/admin/media/upload',
  requireAuth,
  upload.array('files', 20),
  async (req, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    const projectSlug = String(req.body?.projectSlug || '');
    const created: unknown[] = [];
    for (const f of files) {
      const url = `/uploads/${f.filename}`;
      const { rows } = await pool.query(
        `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          f.filename,
          f.originalname,
          url,
          f.mimetype,
          f.size,
          projectSlug,
          f.originalname.replace(/\.[^.]+$/, ''),
          '',
        ]
      );
      created.push(rows[0]);
    }
    if (files.length > 0) {
      await logActivity('Uploaded', 'media', `${files.length} file(s)`);
    }
    res.status(201).json({ media: created });
  }
);

app.put('/api/admin/media/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const exRes = await pool.query('SELECT * FROM media WHERE id = $1', [id]);
  const existing = exRes.rows[0];
  if (!existing) {
    res.status(404).json({ error: 'Media item not found' });
    return;
  }
  const b = req.body || {};
  const { rows } = await pool.query(
    'UPDATE media SET project_slug = $1, alt_text = $2, description = $3 WHERE id = $4 RETURNING *',
    [
      b.project_slug ?? existing.project_slug,
      b.alt_text ?? existing.alt_text,
      b.description ?? existing.description,
      id,
    ]
  );
  res.json({ media: rows[0] });
});

app.delete('/api/admin/media/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    'DELETE FROM media WHERE id = $1 RETURNING filename, url, original_name',
    [id]
  );
  if (rows.length === 0) {
    res.status(404).json({ error: 'Media item not found' });
    return;
  }
  const existing = rows[0];
  if (existing.url.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, existing.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  await logActivity('Deleted', 'media', existing.original_name);
  res.json({ ok: true });
});

app.post('/api/admin/media/:id/extract-pdf', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await pool.query('SELECT * FROM media WHERE id = $1', [id]);
  const item = rows[0];
  if (!item || !item.url.toLowerCase().endsWith('.pdf')) {
    res.status(400).json({ error: 'Valid uploaded PDF media item required' });
    return;
  }
  const pdfPath = path.join(UPLOADS_DIR, item.filename);
  if (!fs.existsSync(pdfPath)) {
    res.status(404).json({ error: 'PDF file not found on disk' });
    return;
  }

  const outPrefix = `${Date.now()}_pdf`;
  const pyCode = `
import fitz, sys, os, json
pdf_path, out_dir, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
doc = fitz.open(pdf_path)
files = []
for i in range(min(len(doc), 12)):
    pix = doc[i].get_pixmap(dpi=150, alpha=False)
    fname = f"{prefix}_p{i+1:02d}.png"
    out = os.path.join(out_dir, fname)
    pix.save(out)
    files.append({"filename": fname, "size": os.path.getsize(out), "page": i+1})
print(json.dumps(files))
`;
  try {
    const { stdout } = await execFileAsync('uv', [
      'run',
      '--with',
      'pymupdf',
      'python',
      '-c',
      pyCode,
      pdfPath,
      UPLOADS_DIR,
      outPrefix,
    ]);
    const extracted = JSON.parse(stdout.trim()) as Array<{
      filename: string;
      size: number;
      page: number;
    }>;
    const created: unknown[] = [];
    for (const ex of extracted) {
      const ins = await pool.query(
        `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
         VALUES ($1,$2,$3,'image/png',$4,$5,$6,$7) RETURNING *`,
        [
          ex.filename,
          `${item.original_name} (p.${ex.page})`,
          `/uploads/${ex.filename}`,
          ex.size,
          item.project_slug,
          `${item.original_name} page ${ex.page}`,
          `Extracted from ${item.original_name}`,
        ]
      );
      created.push(ins.rows[0]);
    }
    await logActivity('Extracted PDF', 'media', `${item.original_name} (${created.length} pages)`);
    res.json({ extracted: created });
  } catch (err) {
    res.status(500).json({ error: `PDF extraction failed: ${String(err)}` });
  }
});

// ---------------- ADMIN SETTINGS & PROFILE ----------------
app.get('/api/admin/settings', requireAuth, async (_req, res) => {
  res.json({ settings: await getAllSettings() });
});

app.put('/api/admin/settings', requireAuth, async (req, res) => {
  const updates = req.body || {};
  for (const [k, v] of Object.entries(updates)) {
    await pool.query(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [k, JSON.stringify(v)]
    );
  }
  await logActivity('Updated', 'settings', Object.keys(updates).join(', '));
  res.json({ settings: await getAllSettings() });
});

// ---------------- PRODUCTION STATIC + SPA FALLBACK ----------------
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR) && process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

let dbInitPromise: Promise<void> | null = null;
export function ensureDbInitialized() {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase();
  }
  return dbInitPromise;
}

if (!process.env.VERCEL) {
  ensureDbInitialized()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Lemmi Portfolio API (Neon PostgreSQL) running at http://localhost:${PORT}`);
      });
    })
    .catch((err: unknown) => {
      console.error('Failed to initialize Neon PostgreSQL database:', err);
      process.exit(1);
    });
}

export default app;
