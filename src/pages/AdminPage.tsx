import { useEffect, useState } from 'react';
import {
  apiFetch,
  getAuthToken,
  setAuthToken,
  type AdminProjectRecord,
  type LogoEntry,
  type MediaItem,
  type SiteSettings,
} from '../lib/api';

type AdminTab = 'overview' | 'projects' | 'logofolio' | 'media' | 'profile' | 'settings';

interface AdminPageProps {
  initialTab?: AdminTab;
  onNavigatePublic: () => void;
  onDataChanged: () => void;
}

const PROJECT_CATEGORIES = [
  'Brand Identity',
  'Logo Design',
  'Art Direction',
  'Packaging Design',
  'Campaign Design',
  'Digital Design',
  'Editorial Design',
  'Visual Communication',
];

const LOGO_CATEGORIES: LogoEntry['category'][] = [
  'Wordmarks',
  'Symbol marks',
  'Monograms',
  'Emblems',
  'Combination marks',
];

export function AdminPage({
  initialTab = 'overview',
  onNavigatePublic,
  onDataChanged,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form
  const [email, setEmail] = useState('lemmitade20@gmail.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Data state
  const [stats, setStats] = useState({
    publishedProjects: 0,
    draftProjects: 0,
    totalLogos: 0,
    totalMedia: 0,
  });
  const [activity, setActivity] = useState<
    Array<{ id: number; action: string; entity_type: string; entity_title: string; created_at: string }>
  >([]);
  const [projects, setProjects] = useState<AdminProjectRecord[]>([]);
  const [logos, setLogos] = useState<LogoEntry[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState('');

  // Project Editor state
  const [editingProj, setEditingProj] = useState<Partial<AdminProjectRecord> | null>(null);

  // Logo Editor state
  const [editingLogo, setEditingLogo] = useState<Partial<LogoEntry> | null>(null);

  // Media filters
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaProjectFilter, setMediaProjectFilter] = useState('');
  const [uploading, setUploading] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAllAdminData = async () => {
    try {
      const [dash, projRes, logoRes, mediaRes, setRes] = await Promise.all([
        apiFetch<{ stats: typeof stats; recentActivity: typeof activity }>('/api/admin/dashboard'),
        apiFetch<{ projects: AdminProjectRecord[] }>('/api/admin/projects'),
        apiFetch<{ logos: LogoEntry[] }>('/api/admin/logos'),
        apiFetch<{ media: MediaItem[] }>('/api/admin/media'),
        apiFetch<{ settings: SiteSettings }>('/api/admin/settings'),
      ]);
      setStats(dash.stats);
      setActivity(dash.recentActivity);
      setProjects(projRes.projects);
      setLogos(logoRes.logos);
      setMedia(mediaRes.media);
      setSettings(setRes.settings);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    apiFetch<{ user: { email: string; name: string } }>('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        loadAllAdminData();
      })
      .catch(() => {
        setAuthToken(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await apiFetch<{ token: string; user: { email: string; name: string } }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      setAuthToken(res.token);
      setUser(res.user);
      await loadAllAdminData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const switchTab = (next: AdminTab) => {
    setTab(next);
    const targetPath = next === 'logofolio' ? '/admin/logofolio' : '/admin';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const uploadFiles = async (files: FileList | null, projectSlug = ''): Promise<MediaItem[]> => {
    if (!files || files.length === 0) return [];
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('projectSlug', projectSlug);
      Array.from(files).forEach((f) => fd.append('files', f));
      const res = await apiFetch<{ media: MediaItem[] }>('/api/admin/media/upload', {
        method: 'POST',
        body: fd,
      });
      await loadAllAdminData();
      notify(`Uploaded ${res.media.length} file(s)`);
      return res.media;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed');
      return [];
    } finally {
      setUploading(false);
    }
  };

  // ---------------- PROJECT ACTIONS ----------------
  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProj) return;
    try {
      if (editingProj.id) {
        await apiFetch(`/api/admin/projects/${editingProj.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingProj),
        });
        notify('Project updated');
      } else {
        await apiFetch('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(editingProj),
        });
        notify('Project created');
      }
      setEditingProj(null);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const toggleProjectStatus = async (p: AdminProjectRecord) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    await apiFetch(`/api/admin/projects/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAllAdminData();
    onDataChanged();
    notify(`Project marked as ${nextStatus}`);
  };

  const deleteProject = async (id: number) => {
    if (!window.confirm('Delete this project?')) return;
    await apiFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    await loadAllAdminData();
    onDataChanged();
    notify('Project deleted');
  };

  const moveProject = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setProjects(copy);
    await apiFetch('/api/admin/projects/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
    });
    onDataChanged();
  };

  // ---------------- LOGO ACTIONS ----------------
  const saveLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLogo) return;
    try {
      if (editingLogo.id) {
        await apiFetch(`/api/admin/logos/${editingLogo.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingLogo),
        });
        notify('Logo updated');
      } else {
        await apiFetch('/api/admin/logos', {
          method: 'POST',
          body: JSON.stringify(editingLogo),
        });
        notify('Logo added to Logofolio');
      }
      setEditingLogo(null);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const toggleLogoStatus = async (l: LogoEntry) => {
    const nextStatus = l.status === 'published' ? 'draft' : 'published';
    await apiFetch(`/api/admin/logos/${l.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAllAdminData();
    onDataChanged();
    notify(`Logo marked as ${nextStatus}`);
  };

  const deleteLogo = async (id: number) => {
    if (!window.confirm('Delete this logo entry?')) return;
    await apiFetch(`/api/admin/logos/${id}`, { method: 'DELETE' });
    await loadAllAdminData();
    onDataChanged();
    notify('Logo deleted');
  };

  const moveLogo = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= logos.length) return;
    const copy = [...logos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setLogos(copy);
    await apiFetch('/api/admin/logos/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds: copy.map((l) => l.id) }),
    });
    onDataChanged();
  };

  // ---------------- SETTINGS SAVE ----------------
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    await loadAllAdminData();
    onDataChanged();
    notify('Website settings saved');
  };

  if (checkingAuth) {
    return (
      <div className="admin-auth-wrap">
        <p className="meta-label">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-auth-wrap">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <span className="meta-label">Private CMS · LEMMI.</span>
          <h1 style={{ margin: '0.5rem 0 0.25rem', fontSize: '1.75rem' }}>Admin Sign In</h1>
          <p style={{ margin: '0 0 1.5rem', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
            Manage portfolio projects, Logofolio marks, media assets, and site settings.
          </p>

          {authError && <p className="admin-error">{authError}</p>}

          <label className="admin-label">
            <span>Email</span>
            <input
              type="email"
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="admin-label">
            <span>Password</span>
            <input
              type="password"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="submit" className="hero__cta" style={{ width: '100%', justifyContent: 'center' }}>
              Sign In to CMS
            </button>
          </div>
          <button
            type="button"
            className="admin-link-btn"
            style={{ marginTop: '1rem' }}
            onClick={onNavigatePublic}
          >
            ← Return to public portfolio
          </button>
        </form>
      </div>
    );
  }

  const filteredMedia = media.filter((m) => {
    const matchProj = !mediaProjectFilter || m.project_slug === mediaProjectFilter;
    const q = mediaSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      m.original_name.toLowerCase().includes(q) ||
      m.alt_text.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q);
    return matchProj && matchQ;
  });

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar__left">
          <strong>LEMMI. / CMS</strong>
          <nav className="admin-tabs" aria-label="Admin sections">
            {(
              [
                ['overview', 'Dashboard'],
                ['projects', 'Projects'],
                ['logofolio', 'Logofolio'],
                ['media', 'Media Library'],
                ['profile', 'About & Profile'],
                ['settings', 'Site Settings'],
              ] as Array<[AdminTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`admin-tab ${tab === key ? 'is-active' : ''}`}
                onClick={() => switchTab(key)}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="admin-topbar__right">
          <button type="button" className="admin-link-btn" onClick={onNavigatePublic}>
            View Public Site ↗
          </button>
          <button type="button" className="admin-link-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {toast && <div className="admin-toast">{toast}</div>}

      <main className="admin-main">
        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <div>
                <span className="meta-label">Overview</span>
                <h1>Portfolio Dashboard</h1>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="hero__cta"
                  onClick={() => {
                    switchTab('projects');
                    setEditingProj({
                      title: '',
                      client: '',
                      category: 'Brand Identity',
                      disciplineTags: ['Brand Identity'],
                      year: String(new Date().getFullYear()),
                      status: 'draft',
                      featured: false,
                      accentColor: '#111110',
                      gallery: [],
                    });
                  }}
                >
                  + New Project
                </button>
                <button
                  type="button"
                  className="hero__cta hero__cta--secondary"
                  onClick={() => switchTab('logofolio')}
                >
                  Manage Logofolio
                </button>
              </div>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <span className="meta-label">Published Projects</span>
                <strong>{stats.publishedProjects}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="meta-label">Draft Projects</span>
                <strong>{stats.draftProjects}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="meta-label">Total Logo Entries</span>
                <strong>{stats.totalLogos}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="meta-label">Uploaded Images &amp; Files</span>
                <strong>{stats.totalMedia}</strong>
              </div>
            </div>

            <div className="admin-card" style={{ marginTop: '2rem' }}>
              <span className="meta-label">Recent Content Updates</span>
              <ul className="info-list" style={{ marginTop: '1rem' }}>
                {activity.length === 0 && <li>No recent updates yet.</li>}
                {activity.map((act) => (
                  <li
                    key={act.id}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}
                  >
                    <span>
                      <strong>{act.action}</strong> {act.entity_type}: {act.entity_title}
                    </span>
                    <span className="meta-label">{act.created_at}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {tab === 'projects' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <div>
                <span className="meta-label">Project Management</span>
                <h1>Portfolio Projects ({projects.length})</h1>
              </div>
              <button
                type="button"
                className="hero__cta"
                onClick={() =>
                  setEditingProj({
                    title: '',
                    client: '',
                    category: 'Brand Identity',
                    disciplineTags: ['Brand Identity'],
                    year: String(new Date().getFullYear()),
                    status: 'draft',
                    featured: false,
                    accentColor: '#111110',
                    gallery: [],
                  })
                }
              >
                + Create Project
              </button>
            </div>

            {editingProj && (
              <form className="admin-card admin-form" onSubmit={saveProject}>
                <div className="admin-section-head" style={{ marginBottom: '1.25rem' }}>
                  <h2 style={{ margin: 0 }}>
                    {editingProj.id ? `Edit: ${editingProj.title}` : 'New Project'}
                  </h2>
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => setEditingProj(null)}
                  >
                    Cancel
                  </button>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Project Title</span>
                    <input
                      className="admin-input"
                      value={editingProj.title || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, title: e.target.value })}
                      required
                    />
                  </label>
                  <label className="admin-label">
                    <span>Client / Brand</span>
                    <input
                      className="admin-input"
                      value={editingProj.client || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, client: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>Category</span>
                    <select
                      className="admin-input"
                      value={editingProj.category || 'Brand Identity'}
                      onChange={(e) => setEditingProj({ ...editingProj, category: e.target.value })}
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="admin-label">
                    <span>Year / Date</span>
                    <input
                      className="admin-input"
                      value={editingProj.year || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, year: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>Role</span>
                    <input
                      className="admin-input"
                      value={editingProj.role || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, role: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>Scope</span>
                    <input
                      className="admin-input"
                      value={editingProj.scope || ''}
                      onChange={(e) => setEditingProj({ ...editingProj, scope: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>Status</span>
                    <select
                      className="admin-input"
                      value={editingProj.status || 'draft'}
                      onChange={(e) =>
                        setEditingProj({
                          ...editingProj,
                          status: e.target.value as 'published' | 'draft',
                        })
                      }
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </label>
                  <label className="admin-label">
                    <span>Accent Color</span>
                    <input
                      type="color"
                      className="admin-input"
                      style={{ height: '42px', padding: '4px' }}
                      value={editingProj.accentColor || '#111110'}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, accentColor: e.target.value })
                      }
                    />
                  </label>
                </div>

                <label className="admin-label" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.6rem', margin: '0.75rem 0' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(editingProj.featured)}
                    onChange={(e) =>
                      setEditingProj({ ...editingProj, featured: e.target.checked })
                    }
                  />
                  <span>Featured Project (shown in Hero showcase)</span>
                </label>

                <label className="admin-label">
                  <span>Tags (comma separated: Brand Identity, Packaging, Art Direction, Campaign Design, Visual Communication)</span>
                  <input
                    className="admin-input"
                    value={(editingProj.disciplineTags || []).join(', ')}
                    onChange={(e) =>
                      setEditingProj({
                        ...editingProj,
                        disciplineTags: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </label>

                <label className="admin-label">
                  <span>Short Description</span>
                  <textarea
                    className="admin-input"
                    rows={2}
                    value={editingProj.shortDescriptor || ''}
                    onChange={(e) =>
                      setEditingProj({ ...editingProj, shortDescriptor: e.target.value })
                    }
                  />
                </label>

                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Brand Background</span>
                    <textarea
                      className="admin-input"
                      rows={3}
                      value={editingProj.background || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, background: e.target.value })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Challenge &amp; Objectives</span>
                    <textarea
                      className="admin-input"
                      rows={3}
                      value={editingProj.challenge || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, challenge: e.target.value })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Creative Strategy</span>
                    <textarea
                      className="admin-input"
                      rows={3}
                      value={editingProj.strategy || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, strategy: e.target.value })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Concept &amp; Direction</span>
                    <textarea
                      className="admin-input"
                      rows={3}
                      value={editingProj.concept || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, concept: e.target.value })
                      }
                    />
                  </label>
                </div>

                {/* Cover Image Upload / URL */}
                <div className="admin-label">
                  <span>Cover Image (Upload or URL)</span>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input
                      className="admin-input"
                      value={editingProj.coverImage || ''}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, coverImage: e.target.value })
                      }
                      placeholder="/images/projects/..."
                    />
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg"
                      onChange={async (e) => {
                        const uploaded = await uploadFiles(e.target.files, editingProj.slug || '');
                        if (uploaded[0]) {
                          setEditingProj({ ...editingProj, coverImage: uploaded[0].url });
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Gallery Manager */}
                <div className="admin-label" style={{ marginTop: '1rem' }}>
                  <span>Project Gallery Images ({(editingProj.gallery || []).length})</span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    onChange={async (e) => {
                      const uploaded = await uploadFiles(e.target.files, editingProj.slug || '');
                      if (uploaded.length > 0) {
                        const nextGal = [
                          ...(editingProj.gallery || []),
                          ...uploaded.map((u) => ({
                            url: u.url,
                            alt: u.alt_text,
                            slotTitle: u.original_name,
                            aspect: '4x3' as const,
                            isMockup: true,
                          })),
                        ];
                        setEditingProj({ ...editingProj, gallery: nextGal });
                      }
                    }}
                  />
                  <div className="admin-gallery-list">
                    {(editingProj.gallery || []).map((g, gi) => (
                      <div key={`${g.url}-${gi}`} className="admin-gallery-item">
                        <img src={g.url} alt={g.alt} />
                        <span style={{ fontSize: '0.8rem', flex: 1 }}>{g.slotTitle || g.url}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (gi === 0) return;
                            const arr = [...(editingProj.gallery || [])];
                            [arr[gi - 1], arr[gi]] = [arr[gi], arr[gi - 1]];
                            setEditingProj({ ...editingProj, gallery: arr });
                          }}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const arr = [...(editingProj.gallery || [])];
                            if (gi === arr.length - 1) return;
                            [arr[gi + 1], arr[gi]] = [arr[gi], arr[gi + 1]];
                            setEditingProj({ ...editingProj, gallery: arr });
                          }}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const arr = (editingProj.gallery || []).filter((_, i) => i !== gi);
                            setEditingProj({ ...editingProj, gallery: arr });
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="hero__cta" disabled={uploading}>
                    {editingProj.id ? 'Save Project Changes' : 'Create Project'}
                  </button>
                </div>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Preview</th>
                    <th>Title &amp; Client</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p, idx) => (
                    <tr key={p.id}>
                      <td>
                        <button type="button" onClick={() => moveProject(idx, -1)}>
                          ↑
                        </button>{' '}
                        <button type="button" onClick={() => moveProject(idx, 1)}>
                          ↓
                        </button>
                      </td>
                      <td>
                        {p.coverImage && (
                          <img
                            src={p.coverImage}
                            alt={p.title}
                            style={{ width: '96px', height: '54px', objectFit: 'cover' }}
                          />
                        )}
                      </td>
                      <td>
                        <strong>{p.title}</strong>
                        <div className="meta-label">{p.client}</div>
                      </td>
                      <td>{p.category}</td>
                      <td>
                        <button
                          type="button"
                          className="draft-tag"
                          onClick={() => toggleProjectStatus(p)}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="admin-link-btn"
                          onClick={() => setEditingProj(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-link-btn"
                          style={{ color: '#b91c1c' }}
                          onClick={() => deleteProject(p.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOGOFOLIO TAB */}
        {tab === 'logofolio' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <div>
                <span className="meta-label">Logofolio Management</span>
                <h1>Logo Showcase ({logos.length})</h1>
              </div>
              <button
                type="button"
                className="hero__cta"
                onClick={() =>
                  setEditingLogo({
                    brandName: '',
                    imageUrl: '',
                    format: 'PNG',
                    category: 'Combination marks',
                    industry: '',
                    year: String(new Date().getFullYear()),
                    description: '',
                    relatedProjectSlug: '',
                    backgroundPref: 'dark',
                    featured: false,
                    status: 'published',
                  })
                }
              >
                + Add Logo
              </button>
            </div>

            {editingLogo && (
              <form className="admin-card admin-form" onSubmit={saveLogo}>
                <div className="admin-section-head" style={{ marginBottom: '1rem' }}>
                  <h2 style={{ margin: 0 }}>
                    {editingLogo.id ? `Edit: ${editingLogo.brandName}` : 'New Logo Entry'}
                  </h2>
                  <button
                    type="button"
                    className="admin-link-btn"
                    onClick={() => setEditingLogo(null)}
                  >
                    Cancel
                  </button>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Brand Name</span>
                    <input
                      className="admin-input"
                      value={editingLogo.brandName || ''}
                      onChange={(e) =>
                        setEditingLogo({ ...editingLogo, brandName: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label className="admin-label">
                    <span>Category</span>
                    <select
                      className="admin-input"
                      value={editingLogo.category || 'Combination marks'}
                      onChange={(e) =>
                        setEditingLogo({
                          ...editingLogo,
                          category: e.target.value as LogoEntry['category'],
                        })
                      }
                    >
                      {LOGO_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="admin-label">
                    <span>Industry</span>
                    <input
                      className="admin-input"
                      value={editingLogo.industry || ''}
                      onChange={(e) =>
                        setEditingLogo({ ...editingLogo, industry: e.target.value })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Year</span>
                    <input
                      className="admin-input"
                      value={editingLogo.year || ''}
                      onChange={(e) => setEditingLogo({ ...editingLogo, year: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>Background Preference</span>
                    <select
                      className="admin-input"
                      value={editingLogo.backgroundPref || 'dark'}
                      onChange={(e) =>
                        setEditingLogo({
                          ...editingLogo,
                          backgroundPref: e.target.value as 'dark' | 'light',
                        })
                      }
                    >
                      <option value="dark">Dark Surface (#141413)</option>
                      <option value="light">Light Surface (#FBF9F5)</option>
                    </select>
                  </label>
                  <label className="admin-label">
                    <span>Related Brand Project</span>
                    <select
                      className="admin-input"
                      value={editingLogo.relatedProjectSlug || ''}
                      onChange={(e) =>
                        setEditingLogo({ ...editingLogo, relatedProjectSlug: e.target.value })
                      }
                    >
                      <option value="">None</option>
                      {projects.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="admin-label">
                  <span>Logo Artwork (SVG, PNG, WEBP, JPG)</span>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input
                      className="admin-input"
                      value={editingLogo.imageUrl || ''}
                      onChange={(e) =>
                        setEditingLogo({ ...editingLogo, imageUrl: e.target.value })
                      }
                      required
                    />
                    <input
                      type="file"
                      accept=".svg,.png,.jpg,.jpeg,.webp"
                      onChange={async (e) => {
                        const uploaded = await uploadFiles(e.target.files, 'logofolio');
                        if (uploaded[0]) {
                          setEditingLogo({
                            ...editingLogo,
                            imageUrl: uploaded[0].url,
                            format: uploaded[0].mime_type.includes('svg') ? 'SVG' : 'PNG',
                          });
                        }
                      }}
                    />
                  </div>
                </div>

                <label className="admin-label">
                  <span>Short Description</span>
                  <textarea
                    className="admin-input"
                    rows={2}
                    value={editingLogo.description || ''}
                    onChange={(e) =>
                      setEditingLogo({ ...editingLogo, description: e.target.value })
                    }
                  />
                </label>

                <div style={{ display: 'flex', gap: '1.5rem', margin: '0.75rem 0' }}>
                  <label style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editingLogo.featured)}
                      onChange={(e) =>
                        setEditingLogo({ ...editingLogo, featured: e.target.checked })
                      }
                    />
                    <span>Featured Logo</span>
                  </label>
                  <select
                    className="admin-input"
                    style={{ width: 'auto' }}
                    value={editingLogo.status || 'published'}
                    onChange={(e) =>
                      setEditingLogo({
                        ...editingLogo,
                        status: e.target.value as 'published' | 'draft',
                      })
                    }
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <button type="submit" className="hero__cta" disabled={uploading}>
                  {editingLogo.id ? 'Save Logo' : 'Add to Logofolio'}
                </button>
              </form>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Mark</th>
                    <th>Brand Name</th>
                    <th>Category</th>
                    <th>Bg</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {logos.map((l, idx) => (
                    <tr key={l.id}>
                      <td>
                        <button type="button" onClick={() => moveLogo(idx, -1)}>
                          ↑
                        </button>{' '}
                        <button type="button" onClick={() => moveLogo(idx, 1)}>
                          ↓
                        </button>
                      </td>
                      <td>
                        <div
                          className={`logo-exhibit-card--${l.backgroundPref}`}
                          style={{
                            width: '72px',
                            height: '48px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '6px',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <img
                            src={l.imageUrl}
                            alt={l.brandName}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          />
                        </div>
                      </td>
                      <td>
                        <strong>{l.brandName}</strong>
                        <div className="meta-label">{l.industry}</div>
                      </td>
                      <td>{l.category}</td>
                      <td>{l.backgroundPref}</td>
                      <td>
                        <button
                          type="button"
                          className="draft-tag"
                          onClick={() => toggleLogoStatus(l)}
                        >
                          {l.status}
                        </button>
                      </td>
                      <td style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="admin-link-btn"
                          onClick={() => setEditingLogo(l)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-link-btn"
                          style={{ color: '#b91c1c' }}
                          onClick={() => deleteLogo(l.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MEDIA LIBRARY TAB */}
        {tab === 'media' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <div>
                <span className="meta-label">Media Library</span>
                <h1>Assets &amp; PDF Extractor ({filteredMedia.length})</h1>
              </div>
              <label className="hero__cta" style={{ cursor: 'pointer' }}>
                <span>{uploading ? 'Uploading...' : '+ Upload Images / PDFs'}</span>
                <input
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                  style={{ display: 'none' }}
                  onChange={(e) => uploadFiles(e.target.files, mediaProjectFilter)}
                />
              </label>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <input
                className="admin-input"
                style={{ maxWidth: '320px' }}
                placeholder="Search media..."
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
              />
              <select
                className="admin-input"
                style={{ maxWidth: '260px' }}
                value={mediaProjectFilter}
                onChange={(e) => setMediaProjectFilter(e.target.value)}
              >
                <option value="">All Projects</option>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-media-grid">
              {filteredMedia.map((m) => (
                <div key={m.id} className="admin-media-card">
                  <div className="admin-media-thumb">
                    {m.mime_type === 'application/pdf' ? (
                      <span className="meta-label">PDF Document</span>
                    ) : (
                      <img src={m.url} alt={m.alt_text || m.original_name} />
                    )}
                  </div>
                  <div className="admin-media-body">
                    <strong style={{ fontSize: '0.85rem', wordBreak: 'break-word' }}>
                      {m.original_name}
                    </strong>
                    <span className="meta-label">{m.project_slug || 'Unassigned'}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                      {m.mime_type === 'application/pdf' && (
                        <button
                          type="button"
                          className="draft-tag"
                          onClick={async () => {
                            notify('Extracting PDF pages...');
                            await apiFetch(`/api/admin/media/${m.id}/extract-pdf`, {
                              method: 'POST',
                            });
                            await loadAllAdminData();
                            notify('PDF pages extracted to Media Library');
                          }}
                        >
                          Extract Pages
                        </button>
                      )}
                      <button
                        type="button"
                        className="admin-link-btn"
                        style={{ color: '#b91c1c' }}
                        onClick={async () => {
                          await apiFetch(`/api/admin/media/${m.id}`, { method: 'DELETE' });
                          await loadAllAdminData();
                          notify('Media deleted');
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE & ABOUT TAB */}
        {tab === 'profile' && settings && (
          <form className="admin-section admin-form" onSubmit={saveSettings}>
            <div className="admin-section-head">
              <div>
                <span className="meta-label">About &amp; Profile Management</span>
                <h1>Designer Profile</h1>
              </div>
              <button type="submit" className="hero__cta">
                Save Profile Changes
              </button>
            </div>

            <div className="admin-card">
              <div className="admin-form-grid">
                <label className="admin-label">
                  <span>Full Name</span>
                  <input
                    className="admin-input"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>Professional Title</span>
                  <input
                    className="admin-input"
                    value={settings.role}
                    onChange={(e) => setSettings({ ...settings, role: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>Availability Status</span>
                  <input
                    className="admin-input"
                    value={settings.availability}
                    onChange={(e) => setSettings({ ...settings, availability: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>Location</span>
                  <input
                    className="admin-input"
                    value={settings.location}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>Contact Email</span>
                  <input
                    className="admin-input"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>Phone</span>
                  <input
                    className="admin-input"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  />
                </label>
              </div>

              <label className="admin-label">
                <span>Biography (one paragraph per line)</span>
                <textarea
                  className="admin-input"
                  rows={4}
                  value={(settings.bio || []).join('\n\n')}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bio: e.target.value
                        .split(/\n\n+/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </label>

              <div className="admin-form-grid">
                <label className="admin-label">
                  <span>Services (one per line)</span>
                  <textarea
                    className="admin-input"
                    rows={5}
                    value={(settings.services || []).join('\n')}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        services: e.target.value.split('\n').filter(Boolean),
                      })
                    }
                  />
                </label>
                <label className="admin-label">
                  <span>Skills &amp; Tools (one per line)</span>
                  <textarea
                    className="admin-input"
                    rows={5}
                    value={(settings.tools || []).join('\n')}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        tools: e.target.value.split('\n').filter(Boolean),
                      })
                    }
                  />
                </label>
              </div>

              <div className="admin-form-grid">
                <div className="admin-label">
                  <span>Profile Image URL or Upload</span>
                  <input
                    className="admin-input"
                    value={settings.profileImage || ''}
                    onChange={(e) => setSettings({ ...settings, profileImage: e.target.value })}
                  />
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp"
                    onChange={async (e) => {
                      const up = await uploadFiles(e.target.files, 'profile');
                      if (up[0]) setSettings({ ...settings, profileImage: up[0].url });
                    }}
                  />
                </div>
                <div className="admin-label">
                  <span>CV / Portfolio PDF URL or Upload</span>
                  <input
                    className="admin-input"
                    value={settings.cvUrl || ''}
                    onChange={(e) => setSettings({ ...settings, cvUrl: e.target.value })}
                  />
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={async (e) => {
                      const up = await uploadFiles(e.target.files, 'cv');
                      if (up[0]) setSettings({ ...settings, cvUrl: up[0].url });
                    }}
                  />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* WEBSITE SETTINGS TAB */}
        {tab === 'settings' && settings && (
          <form className="admin-section admin-form" onSubmit={saveSettings}>
            <div className="admin-section-head">
              <div>
                <span className="meta-label">Website Content Settings</span>
                <h1>Hero, Copy &amp; SEO</h1>
              </div>
              <button type="submit" className="hero__cta">
                Save Website Settings
              </button>
            </div>

            <div className="admin-card">
              <label className="admin-label">
                <span>Hero Headline</span>
                <input
                  className="admin-input"
                  value={settings.heroHeadline}
                  onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                />
              </label>

              <label className="admin-label">
                <span>Hero Description</span>
                <textarea
                  className="admin-input"
                  rows={2}
                  value={settings.positioning}
                  onChange={(e) => setSettings({ ...settings, positioning: e.target.value })}
                />
              </label>

              <div className="admin-form-grid">
                <label className="admin-label">
                  <span>Primary CTA Text</span>
                  <input
                    className="admin-input"
                    value={settings.ctaPrimaryText || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, ctaPrimaryText: e.target.value })
                    }
                  />
                </label>
                <label className="admin-label">
                  <span>Secondary CTA Text</span>
                  <input
                    className="admin-input"
                    value={settings.ctaSecondaryText || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, ctaSecondaryText: e.target.value })
                    }
                  />
                </label>
              </div>

              <label className="admin-label">
                <span>Core Philosophy Quote</span>
                <textarea
                  className="admin-input"
                  rows={2}
                  value={settings.philosophy || ''}
                  onChange={(e) => setSettings({ ...settings, philosophy: e.target.value })}
                />
              </label>

              <label className="admin-label">
                <span>Footer Content</span>
                <input
                  className="admin-input"
                  value={settings.footerNote || ''}
                  onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                />
              </label>

              <div className="admin-form-grid">
                <label className="admin-label">
                  <span>SEO Title</span>
                  <input
                    className="admin-input"
                    value={settings.seoTitle || ''}
                    onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                  />
                </label>
                <label className="admin-label">
                  <span>SEO Description</span>
                  <input
                    className="admin-input"
                    value={settings.seoDescription || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, seoDescription: e.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
