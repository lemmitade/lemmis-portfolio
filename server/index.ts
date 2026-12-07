import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { db, initDatabase, logActivity } from './db';

const execFileAsync = promisify(execFile);
initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'lemmi-portfolio-secret-key-2026';
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Multer storage & validation
const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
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
  limits: { fileSize: 25 * 1024 * 1024 },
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
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

function parseProjectRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    client: row.client,
    category: row.category,
    disciplineTags: JSON.parse((row.discipline_tags as string) || '[]'),
    year: row.year,
    role: row.role,
    scope: row.scope,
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

function getAllSettings(): Record<string, unknown> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{
    key: string;
    value: string;
  }>;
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
app.get('/api/public/portfolio', (_req, res) => {
  const settings = getAllSettings();
  const projectRows = db
    .prepare("SELECT * FROM projects WHERE status = 'published' ORDER BY display_order ASC, id ASC")
    .all() as Record<string, unknown>[];
  const logoRows = db
    .prepare("SELECT * FROM logos WHERE status = 'published' ORDER BY display_order ASC, id ASC")
    .all() as Record<string, unknown>[];

  res.json({
    settings,
    projects: projectRows.map(parseProjectRow),
    logos: logoRows.map(parseLogoRow),
  });
});

// ---------------- AUTH ROUTES ----------------
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | { id: number; email: string; password_hash: string; name: string; role: string }
    | undefined;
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
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

// ---------------- ADMIN DASHBOARD ----------------
app.get('/api/admin/dashboard', requireAuth, (_req, res) => {
  const publishedProjects = (
    db.prepare("SELECT COUNT(*) as c FROM projects WHERE status = 'published'").get() as { c: number }
  ).c;
  const draftProjects = (
    db.prepare("SELECT COUNT(*) as c FROM projects WHERE status != 'published'").get() as { c: number }
  ).c;
  const totalLogos = (db.prepare('SELECT COUNT(*) as c FROM logos').get() as { c: number }).c;
  const totalMedia = (db.prepare('SELECT COUNT(*) as c FROM media').get() as { c: number }).c;
  const recentActivity = db
    .prepare('SELECT * FROM activity_log ORDER BY id DESC LIMIT 12')
    .all();

  res.json({
    stats: { publishedProjects, draftProjects, totalLogos, totalMedia },
    recentActivity,
  });
});

// ---------------- ADMIN PROJECTS ----------------
app.get('/api/admin/projects', requireAuth, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM projects ORDER BY display_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  res.json({ projects: rows.map(parseProjectRow) });
});

app.post('/api/admin/projects', requireAuth, (req, res) => {
  const b = req.body || {};
  const slug =
    b.slug ||
    String(b.title || 'project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);

  const maxOrder = (
    db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM projects').get() as { m: number }
  ).m;

  const info = db
    .prepare(`
      INSERT INTO projects (
        slug, title, client, category, discipline_tags, year, role, scope,
        accent_color, status, featured, display_order, short_descriptor,
        cover_image, cover_alt, background, challenge, strategy, concept,
        identity_system, gallery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      b.title || 'Untitled Project',
      b.client || '',
      b.category || 'Brand Identity',
      JSON.stringify(b.disciplineTags || []),
      b.year || String(new Date().getFullYear()),
      b.role || 'Brand Designer',
      b.scope || '',
      b.accentColor || '#111110',
      b.status || 'draft',
      b.featured ? 1 : 0,
      b.displayOrder ?? maxOrder + 1,
      b.shortDescriptor || '',
      b.coverImage || '',
      b.coverAlt || b.title || '',
      b.background || '',
      b.challenge || '',
      b.strategy || '',
      b.concept || '',
      JSON.stringify(b.identitySystem || { colors: [], typography: [] }),
      JSON.stringify(b.gallery || [])
    );

  logActivity('Created', 'project', b.title || slug);
  const created = db.prepare('SELECT * FROM projects WHERE id = ?').get(info.lastInsertRowid) as Record<
    string,
    unknown
  >;
  res.status(201).json({ project: parseProjectRow(created) });
});

app.put('/api/admin/projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const b = req.body || {};
  db.prepare(`
    UPDATE projects SET
      title = ?, client = ?, category = ?, discipline_tags = ?, year = ?,
      role = ?, scope = ?, accent_color = ?, status = ?, featured = ?,
      display_order = ?, short_descriptor = ?, cover_image = ?, cover_alt = ?,
      background = ?, challenge = ?, strategy = ?, concept = ?,
      identity_system = ?, gallery = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.title ?? existing.title,
    b.client ?? existing.client,
    b.category ?? existing.category,
    b.disciplineTags ? JSON.stringify(b.disciplineTags) : existing.discipline_tags,
    b.year ?? existing.year,
    b.role ?? existing.role,
    b.scope ?? existing.scope,
    b.accentColor ?? existing.accent_color,
    b.status ?? existing.status,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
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
    id
  );

  logActivity('Updated', 'project', (b.title ?? existing.title) as string);
  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Record<
    string,
    unknown
  >;
  res.json({ project: parseProjectRow(updated) });
});

app.delete('/api/admin/projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT title FROM projects WHERE id = ?').get(id) as
    | { title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  logActivity('Deleted', 'project', existing.title);
  res.json({ ok: true });
});

app.post('/api/admin/projects/reorder', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array required' });
    return;
  }
  const stmt = db.prepare('UPDATE projects SET display_order = ? WHERE id = ?');
  const tx = db.transaction((ids: number[]) => {
    ids.forEach((id, idx) => stmt.run(idx + 1, id));
  });
  tx(orderedIds);
  logActivity('Reordered', 'project', `${orderedIds.length} projects`);
  res.json({ ok: true });
});

// ---------------- ADMIN LOGOFOLIO ----------------
app.get('/api/admin/logos', requireAuth, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM logos ORDER BY display_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  res.json({ logos: rows.map(parseLogoRow) });
});

app.post('/api/admin/logos', requireAuth, (req, res) => {
  const b = req.body || {};
  const slug =
    b.slug ||
    String(b.brandName || 'logo')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);
  const maxOrder = (
    db.prepare('SELECT COALESCE(MAX(display_order), 0) as m FROM logos').get() as { m: number }
  ).m;

  const info = db
    .prepare(`
      INSERT INTO logos (
        slug, brand_name, image_url, format, category, industry, year,
        description, related_project_slug, background_pref, featured,
        display_order, status, variations
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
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
      b.featured ? 1 : 0,
      b.displayOrder ?? maxOrder + 1,
      b.status || 'published',
      JSON.stringify(b.variations || [])
    );

  logActivity('Created', 'logo', b.brandName || slug);
  const created = db.prepare('SELECT * FROM logos WHERE id = ?').get(info.lastInsertRowid) as Record<
    string,
    unknown
  >;
  res.status(201).json({ logo: parseLogoRow(created) });
});

app.put('/api/admin/logos/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM logos WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Logo not found' });
    return;
  }
  const b = req.body || {};
  db.prepare(`
    UPDATE logos SET
      brand_name = ?, image_url = ?, format = ?, category = ?, industry = ?,
      year = ?, description = ?, related_project_slug = ?, background_pref = ?,
      featured = ?, display_order = ?, status = ?, variations = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.brandName ?? existing.brand_name,
    b.imageUrl ?? existing.image_url,
    b.format ?? existing.format,
    b.category ?? existing.category,
    b.industry ?? existing.industry,
    b.year ?? existing.year,
    b.description ?? existing.description,
    b.relatedProjectSlug ?? existing.related_project_slug,
    b.backgroundPref ?? existing.background_pref,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    b.displayOrder ?? existing.display_order,
    b.status ?? existing.status,
    b.variations ? JSON.stringify(b.variations) : existing.variations,
    id
  );

  logActivity('Updated', 'logo', (b.brandName ?? existing.brand_name) as string);
  const updated = db.prepare('SELECT * FROM logos WHERE id = ?').get(id) as Record<
    string,
    unknown
  >;
  res.json({ logo: parseLogoRow(updated) });
});

app.delete('/api/admin/logos/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT brand_name FROM logos WHERE id = ?').get(id) as
    | { brand_name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Logo not found' });
    return;
  }
  db.prepare('DELETE FROM logos WHERE id = ?').run(id);
  logActivity('Deleted', 'logo', existing.brand_name);
  res.json({ ok: true });
});

app.post('/api/admin/logos/reorder', requireAuth, (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ error: 'orderedIds array required' });
    return;
  }
  const stmt = db.prepare('UPDATE logos SET display_order = ? WHERE id = ?');
  const tx = db.transaction((ids: number[]) => {
    ids.forEach((id, idx) => stmt.run(idx + 1, id));
  });
  tx(orderedIds);
  logActivity('Reordered', 'logo', `${orderedIds.length} logos`);
  res.json({ ok: true });
});

// ---------------- ADMIN MEDIA & PDF EXTRACTION ----------------
app.get('/api/admin/media', requireAuth, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const project = String(req.query.project || '').trim();
  let rows = db.prepare('SELECT * FROM media ORDER BY id DESC').all() as Array<
    Record<string, unknown>
  >;
  if (project) {
    rows = rows.filter((r) => r.project_slug === project);
  }
  if (q) {
    rows = rows.filter(
      (r) =>
        String(r.original_name).toLowerCase().includes(q) ||
        String(r.alt_text).toLowerCase().includes(q) ||
        String(r.description).toLowerCase().includes(q)
    );
  }
  res.json({ media: rows });
});

app.post(
  '/api/admin/media/upload',
  requireAuth,
  upload.array('files', 20),
  (req, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    const projectSlug = String(req.body?.projectSlug || '');
    const insert = db.prepare(`
      INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const created: unknown[] = [];
    for (const f of files) {
      const url = `/uploads/${f.filename}`;
      const info = insert.run(
        f.filename,
        f.originalname,
        url,
        f.mimetype,
        f.size,
        projectSlug,
        f.originalname.replace(/\.[^.]+$/, ''),
        ''
      );
      created.push(db.prepare('SELECT * FROM media WHERE id = ?').get(info.lastInsertRowid));
    }
    if (files.length > 0) {
      logActivity('Uploaded', 'media', `${files.length} file(s)`);
    }
    res.status(201).json({ media: created });
  }
);

app.put('/api/admin/media/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Media item not found' });
    return;
  }
  const b = req.body || {};
  db.prepare(
    'UPDATE media SET project_slug = ?, alt_text = ?, description = ? WHERE id = ?'
  ).run(
    b.project_slug ?? existing.project_slug,
    b.alt_text ?? existing.alt_text,
    b.description ?? existing.description,
    id
  );
  const updated = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
  res.json({ media: updated });
});

app.delete('/api/admin/media/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM media WHERE id = ?').get(id) as
    | { filename: string; url: string; original_name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Media item not found' });
    return;
  }
  if (existing.url.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, existing.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  db.prepare('DELETE FROM media WHERE id = ?').run(id);
  logActivity('Deleted', 'media', existing.original_name);
  res.json({ ok: true });
});

app.post('/api/admin/media/:id/extract-pdf', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const item = db.prepare('SELECT * FROM media WHERE id = ?').get(id) as
    | { filename: string; url: string; project_slug: string; original_name: string }
    | undefined;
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
    const insert = db.prepare(`
      INSERT INTO media (filename, original_name, url, mime_type, size_bytes, project_slug, alt_text, description)
      VALUES (?, ?, ?, 'image/png', ?, ?, ?, ?)
    `);
    const created: unknown[] = [];
    for (const ex of extracted) {
      const info = insert.run(
        ex.filename,
        `${item.original_name} (p.${ex.page})`,
        `/uploads/${ex.filename}`,
        ex.size,
        item.project_slug,
        `${item.original_name} page ${ex.page}`,
        `Extracted from ${item.original_name}`
      );
      created.push(db.prepare('SELECT * FROM media WHERE id = ?').get(info.lastInsertRowid));
    }
    logActivity('Extracted PDF', 'media', `${item.original_name} (${created.length} pages)`);
    res.json({ extracted: created });
  } catch (err) {
    res.status(500).json({ error: `PDF extraction failed: ${String(err)}` });
  }
});

// ---------------- ADMIN SETTINGS & PROFILE ----------------
app.get('/api/admin/settings', requireAuth, (_req, res) => {
  res.json({ settings: getAllSettings() });
});

app.put('/api/admin/settings', requireAuth, (req, res) => {
  const updates = req.body || {};
  const stmt = db.prepare(
    'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  const tx = db.transaction((obj: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(obj)) {
      stmt.run(k, JSON.stringify(v));
    }
  });
  tx(updates);
  logActivity('Updated', 'settings', Object.keys(updates).join(', '));
  res.json({ settings: getAllSettings() });
});

// ---------------- PRODUCTION STATIC + SPA FALLBACK ----------------
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR) && process.env.NODE_ENV === 'production') {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Lemmi Portfolio API running at http://localhost:${PORT}`);
});
