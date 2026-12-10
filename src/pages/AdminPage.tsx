import { useEffect, useState } from 'react';
import {
  apiFetch,
  getAuthToken,
  setAuthToken,
  type AdminProjectRecord,
  type ContentBlock,
  type ContentBlockType,
  type LogoEntry,
  type MediaItem,
  type SiteSettings,
  type WorkCategory,
  type WorkPageSettings,
} from '../lib/api';

type AdminTab =
  | 'overview'
  | 'work-page'
  | 'categories'
  | 'projects'
  | 'add-project'
  | 'case-study'
  | 'featured'
  | 'media'
  | 'logofolio'
  | 'website-content'
  | 'profile'
  | 'settings';

interface AdminPageProps {
  initialTab?: AdminTab;
  onNavigatePublic: () => void;
  onDataChanged: () => void;
}

const LOGO_CATEGORIES: LogoEntry['category'][] = [
  'Wordmarks',
  'Symbol marks',
  'Monograms',
  'Emblems',
  'Combination marks',
];

const BLOCK_TYPES: Array<{ value: ContentBlockType; label: string }> = [
  { value: 'hero-media', label: 'Hero Image or Video' },
  { value: 'project-introduction', label: 'Project Introduction' },
  { value: 'challenge', label: 'Challenge' },
  { value: 'creative-strategy', label: 'Creative Strategy' },
  { value: 'concept-development', label: 'Concept Development' },
  { value: 'logo-presentation', label: 'Logo Presentation' },
  { value: 'typography', label: 'Typography' },
  { value: 'color-palette', label: 'Color Palette' },
  { value: 'brand-applications', label: 'Brand Applications' },
  { value: 'packaging-mockups', label: 'Packaging Mockups' },
  { value: 'campaign-visuals', label: 'Campaign Visuals' },
  { value: 'editorial-layouts', label: 'Editorial Layouts' },
  { value: 'image-gallery', label: 'Image Gallery' },
  { value: 'video-embed', label: 'Video Embed' },
  { value: 'text-image', label: 'Text & Image Combination' },
  { value: 'full-width-visual', label: 'Full-Width Visual Presentation' },
  { value: 'results-outcomes', label: 'Results & Project Outcomes' },
];

const DEFAULT_WORK_PAGE: WorkPageSettings = {
  mainHeading: 'Brand Identity & Campaign Case Studies',
  supportingDescription:
    'Verified projects across brand identity, packaging, editorial print, event branding, and social campaigns.',
  introText: 'Selected Works & Independent Disciplines',
  sectionLabel: 'Selected Work',
  gridLayout: 'editorial',
  emptyStateMessage: 'No published projects in this category yet.',
  footerCtaHeading: 'Have a brand or campaign in mind?',
  footerCtaLabel: 'Start a Project',
  footerCtaDestination: '#contact',
};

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
    totalCategories: 0,
    totalLogos: 0,
    totalMedia: 0,
  });
  const [activity, setActivity] = useState<
    Array<{ id: number; action: string; entity_type: string; entity_title: string; created_at: string }>
  >([]);
  const [categories, setCategories] = useState<WorkCategory[]>([]);
  const [projects, setProjects] = useState<AdminProjectRecord[]>([]);
  const [logos, setLogos] = useState<LogoEntry[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState('');

  // Editors
  const [editingCat, setEditingCat] = useState<Partial<WorkCategory> | null>(null);
  const [deletingCat, setDeletingCat] = useState<WorkCategory | null>(null);
  const [reassignCatId, setReassignCatId] = useState<number | ''>('');
  const [dragCatIdx, setDragCatIdx] = useState<number | null>(null);

  const [editingProj, setEditingProj] = useState<Partial<AdminProjectRecord> | null>(null);
  const [caseStudyProjId, setCaseStudyProjId] = useState<number | null>(null);
  const [dragBlockIdx, setDragBlockIdx] = useState<number | null>(null);

  const [editingLogo, setEditingLogo] = useState<Partial<LogoEntry> | null>(null);

  // Media filters & preview toggles
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaProjectFilter, setMediaProjectFilter] = useState('');
  const [projectStatusFilter, setProjectStatusFilter] = useState<string>('all');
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
      const [dash, catRes, projRes, logoRes, mediaRes, setRes] = await Promise.all([
        apiFetch<{ stats: typeof stats; recentActivity: typeof activity }>('/api/admin/dashboard'),
        apiFetch<{ categories: WorkCategory[] }>('/api/admin/categories'),
        apiFetch<{ projects: AdminProjectRecord[] }>('/api/admin/projects'),
        apiFetch<{ logos: LogoEntry[] }>('/api/admin/logos'),
        apiFetch<{ media: MediaItem[] }>('/api/admin/media'),
        apiFetch<{ settings: SiteSettings }>('/api/admin/settings'),
      ]);
      setStats(dash.stats);
      setActivity(dash.recentActivity);
      setCategories(catRes.categories);
      setProjects(projRes.projects);
      if (!caseStudyProjId && projRes.projects[0]) {
        setCaseStudyProjId(projRes.projects[0].id);
      }
      setLogos(logoRes.logos);
      setMedia(mediaRes.media);
      setSettings({
        ...setRes.settings,
        workPageSettings: setRes.settings.workPageSettings || DEFAULT_WORK_PAGE,
      });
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
    if (next === 'add-project') {
      setEditingProj({
        title: '',
        client: '',
        category: 'Brand Identity',
        categoryIds: [],
        servicesList: [],
        year: String(new Date().getFullYear()),
        status: 'draft',
        featured: false,
        accentColor: '#111110',
        gallery: [],
        contentBlocks: [],
      });
    }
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

  // ---------------- CATEGORY ACTIONS ----------------
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      if (editingCat.id) {
        await apiFetch(`/api/admin/categories/${editingCat.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingCat),
        });
        notify('Category updated');
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(editingCat),
        });
        notify('Category created');
      }
      setEditingCat(null);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Category save failed');
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCat) return;
    const qs = reassignCatId ? `?reassignTo=${reassignCatId}` : '';
    await apiFetch(`/api/admin/categories/${deletingCat.id}${qs}`, { method: 'DELETE' });
    setDeletingCat(null);
    setReassignCatId('');
    await loadAllAdminData();
    onDataChanged();
    notify('Category deleted');
  };

  const handleCategoryDrop = async (dropIdx: number) => {
    if (dragCatIdx === null || dragCatIdx === dropIdx) return;
    const copy = [...categories];
    const [moved] = copy.splice(dragCatIdx, 1);
    copy.splice(dropIdx, 0, moved);
    setCategories(copy);
    setDragCatIdx(null);
    await apiFetch('/api/admin/categories/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds: copy.map((c) => c.id) }),
    });
    onDataChanged();
    notify('Category order saved');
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
        const res = await apiFetch<{ project: AdminProjectRecord }>('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(editingProj),
        });
        setCaseStudyProjId(res.project.id);
        notify('Project created');
      }
      setEditingProj(null);
      if (tab === 'add-project') setTab('projects');
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const duplicateProject = async (id: number) => {
    await apiFetch(`/api/admin/projects/${id}/duplicate`, { method: 'POST' });
    await loadAllAdminData();
    onDataChanged();
    notify('Project duplicated as draft');
  };

  const updateProjectQuick = async (
    id: number,
    patch: Partial<AdminProjectRecord>,
    msg: string
  ) => {
    await apiFetch(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    await loadAllAdminData();
    onDataChanged();
    notify(msg);
  };

  const deleteProject = async (id: number) => {
    if (!window.confirm('Delete this project permanently?')) return;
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

  // ---------------- CASE STUDY BUILDER ----------------
  const activeCaseProj = projects.find((p) => p.id === caseStudyProjId) || projects[0] || null;

  const saveCaseStudyBlocks = async (proj: AdminProjectRecord, blocks: ContentBlock[]) => {
    await apiFetch(`/api/admin/projects/${proj.id}`, {
      method: 'PUT',
      body: JSON.stringify({ contentBlocks: blocks }),
    });
    await loadAllAdminData();
    onDataChanged();
    notify('Case study layout saved');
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
    notify('Settings saved & published');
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
            Manage Work categories, projects, case studies, Logofolio, and site content.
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

  const filteredProjects =
    projectStatusFilter === 'all'
      ? projects
      : projects.filter((p) => p.status === projectStatusFilter);

  const nonAllCategories = categories.filter((c) => !c.isAllWork);

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar__left">
          <strong>LEMMI. / ADMIN</strong>
          <span className="meta-label">Dynamic Work &amp; Brand CMS</span>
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

      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <div className="admin-nav-group">
            <button
              type="button"
              className={`admin-side-btn ${tab === 'overview' ? 'is-active' : ''}`}
              onClick={() => switchTab('overview')}
            >
              Dashboard Overview
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="meta-label">WORK</span>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'work-page' ? 'is-active' : ''}`}
              onClick={() => switchTab('work-page')}
            >
              Page Settings
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'categories' ? 'is-active' : ''}`}
              onClick={() => switchTab('categories')}
            >
              Categories ({categories.length})
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'projects' ? 'is-active' : ''}`}
              onClick={() => switchTab('projects')}
            >
              All Projects ({projects.length})
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'add-project' ? 'is-active' : ''}`}
              onClick={() => switchTab('add-project')}
            >
              + Add Project
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'case-study' ? 'is-active' : ''}`}
              onClick={() => switchTab('case-study')}
            >
              Case Study Editor
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'featured' ? 'is-active' : ''}`}
              onClick={() => switchTab('featured')}
            >
              Featured Projects
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'media' ? 'is-active' : ''}`}
              onClick={() => switchTab('media')}
            >
              Media Library ({media.length})
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="meta-label">LOGOFOLIO</span>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'logofolio' ? 'is-active' : ''}`}
              onClick={() => switchTab('logofolio')}
            >
              Logo Showcase ({logos.length})
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="meta-label">WEBSITE CONTENT</span>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'website-content' ? 'is-active' : ''}`}
              onClick={() => switchTab('website-content')}
            >
              Homepage &amp; Footer
            </button>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'profile' ? 'is-active' : ''}`}
              onClick={() => switchTab('profile')}
            >
              About, Services &amp; Contact
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="meta-label">SETTINGS</span>
            <button
              type="button"
              className={`admin-side-btn ${tab === 'settings' ? 'is-active' : ''}`}
              onClick={() => switchTab('settings')}
            >
              SEO, Nav &amp; Config
            </button>
          </div>
        </aside>

        <main className="admin-main">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">Overview</span>
                  <h1>Portfolio Dashboard</h1>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button type="button" className="hero__cta" onClick={() => switchTab('add-project')}>
                    + Add Project
                  </button>
                  <button
                    type="button"
                    className="hero__cta hero__cta--secondary"
                    onClick={() => switchTab('categories')}
                  >
                    Manage Categories
                  </button>
                </div>
              </div>

              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <span className="meta-label">Published Projects</span>
                  <strong>{stats.publishedProjects}</strong>
                </div>
                <div className="admin-stat-card">
                  <span className="meta-label">Draft / Archived</span>
                  <strong>{stats.draftProjects}</strong>
                </div>
                <div className="admin-stat-card">
                  <span className="meta-label">Work Categories</span>
                  <strong>{stats.totalCategories}</strong>
                </div>
                <div className="admin-stat-card">
                  <span className="meta-label">Logofolio Marks</span>
                  <strong>{stats.totalLogos}</strong>
                </div>
                <div className="admin-stat-card">
                  <span className="meta-label">Media Assets</span>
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

          {/* WORK > PAGE SETTINGS */}
          {tab === 'work-page' && settings && (
            <form className="admin-section admin-form" onSubmit={saveSettings}>
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; PAGE SETTINGS</span>
                  <h1>Work Landing Page Editor</h1>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <a href="/#work" target="_blank" rel="noreferrer" className="hero__cta hero__cta--secondary">
                    Preview Work Page ↗
                  </a>
                  <button type="submit" className="hero__cta">
                    Publish Page Settings
                  </button>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Section Label</span>
                    <input
                      className="admin-input"
                      value={settings.workPageSettings?.sectionLabel || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            sectionLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Grid Layout</span>
                    <select
                      className="admin-input"
                      value={settings.workPageSettings?.gridLayout || 'editorial'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            gridLayout: e.target.value as WorkPageSettings['gridLayout'],
                          },
                        })
                      }
                    >
                      <option value="editorial">Editorial (Featured Wide + 2-Col)</option>
                      <option value="2-col">Uniform 2-Column Grid</option>
                      <option value="3-col">Uniform 3-Column Grid</option>
                    </select>
                  </label>
                </div>

                <label className="admin-label">
                  <span>Main Heading</span>
                  <input
                    className="admin-input"
                    value={settings.workPageSettings?.mainHeading || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        workPageSettings: {
                          ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                          mainHeading: e.target.value,
                        },
                      })
                    }
                  />
                </label>

                <label className="admin-label">
                  <span>Supporting Description</span>
                  <textarea
                    className="admin-input"
                    rows={2}
                    value={settings.workPageSettings?.supportingDescription || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        workPageSettings: {
                          ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                          supportingDescription: e.target.value,
                        },
                      })
                    }
                  />
                </label>

                <label className="admin-label">
                  <span>Introductory Text</span>
                  <input
                    className="admin-input"
                    value={settings.workPageSettings?.introText || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        workPageSettings: {
                          ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                          introText: e.target.value,
                        },
                      })
                    }
                  />
                </label>

                <label className="admin-label">
                  <span>Empty-State Message</span>
                  <input
                    className="admin-input"
                    value={settings.workPageSettings?.emptyStateMessage || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        workPageSettings: {
                          ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                          emptyStateMessage: e.target.value,
                        },
                      })
                    }
                  />
                </label>

                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Footer CTA Heading</span>
                    <input
                      className="admin-input"
                      value={settings.workPageSettings?.footerCtaHeading || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            footerCtaHeading: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Footer CTA Button Label</span>
                    <input
                      className="admin-input"
                      value={settings.workPageSettings?.footerCtaLabel || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            footerCtaLabel: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Footer CTA Destination</span>
                    <input
                      className="admin-input"
                      value={settings.workPageSettings?.footerCtaDestination || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            footerCtaDestination: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Section Background Tone</span>
                    <input
                      type="color"
                      className="admin-input"
                      style={{ height: '42px', padding: '4px' }}
                      value={settings.workPageSettings?.backgroundTone || '#f6f4ef'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            backgroundTone: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-label">
                    <span>Section Accent Color</span>
                    <input
                      type="color"
                      className="admin-input"
                      style={{ height: '42px', padding: '4px' }}
                      value={settings.workPageSettings?.accentColor || '#111110'}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          workPageSettings: {
                            ...(settings.workPageSettings || DEFAULT_WORK_PAGE),
                            accentColor: e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            </form>
          )}

          {/* WORK > CATEGORIES */}
          {tab === 'categories' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; CATEGORIES</span>
                  <h1>Dynamic Work Categories ({categories.length})</h1>
                </div>
                <button
                  type="button"
                  className="hero__cta"
                  onClick={() =>
                    setEditingCat({
                      name: '',
                      slug: '',
                      description: '',
                      coverImage: '',
                      status: 'published',
                      seoTitle: '',
                      seoDescription: '',
                    })
                  }
                >
                  + New Category
                </button>
              </div>

              {editingCat && (
                <form className="admin-card admin-form" onSubmit={saveCategory}>
                  <div className="admin-section-head" style={{ marginBottom: '1rem' }}>
                    <h2 style={{ margin: 0 }}>
                      {editingCat.id ? `Edit Category: ${editingCat.name}` : 'Create Category'}
                    </h2>
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={() => setEditingCat(null)}
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="admin-form-grid">
                    <label className="admin-label">
                      <span>Category Name</span>
                      <input
                        className="admin-input"
                        value={editingCat.name || ''}
                        onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-label">
                      <span>URL Slug</span>
                      <input
                        className="admin-input"
                        value={editingCat.slug || ''}
                        onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                        placeholder="auto-generated-from-name"
                      />
                    </label>
                    <label className="admin-label">
                      <span>Status</span>
                      <select
                        className="admin-input"
                        value={editingCat.status || 'published'}
                        onChange={(e) =>
                          setEditingCat({
                            ...editingCat,
                            status: e.target.value as 'published' | 'draft',
                          })
                        }
                      >
                        <option value="published">Published (Visible)</option>
                        <option value="draft">Disabled / Draft</option>
                      </select>
                    </label>
                  </div>

                  <label className="admin-label">
                    <span>Category Description</span>
                    <textarea
                      className="admin-input"
                      rows={2}
                      value={editingCat.description || ''}
                      onChange={(e) =>
                        setEditingCat({ ...editingCat, description: e.target.value })
                      }
                    />
                  </label>

                  <div className="admin-label">
                    <span>Category Cover Image (Upload or URL)</span>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <input
                        className="admin-input"
                        value={editingCat.coverImage || ''}
                        onChange={(e) =>
                          setEditingCat({ ...editingCat, coverImage: e.target.value })
                        }
                      />
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        onChange={async (e) => {
                          const up = await uploadFiles(e.target.files, 'categories');
                          if (up[0]) setEditingCat({ ...editingCat, coverImage: up[0].url });
                        }}
                      />
                    </div>
                  </div>

                  <div className="admin-form-grid">
                    <label className="admin-label">
                      <span>SEO Title</span>
                      <input
                        className="admin-input"
                        value={editingCat.seoTitle || ''}
                        onChange={(e) =>
                          setEditingCat({ ...editingCat, seoTitle: e.target.value })
                        }
                      />
                    </label>
                    <label className="admin-label">
                      <span>SEO Description</span>
                      <input
                        className="admin-input"
                        value={editingCat.seoDescription || ''}
                        onChange={(e) =>
                          setEditingCat({ ...editingCat, seoDescription: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <button type="submit" className="hero__cta" disabled={uploading}>
                    {editingCat.id ? 'Save Category' : 'Create Category'}
                  </button>
                </form>
              )}

              {/* Reassignment Warning Modal */}
              {deletingCat && (
                <div className="admin-card" style={{ borderColor: '#b91c1c', marginBottom: '1.5rem' }}>
                  <h3 style={{ marginTop: 0, color: '#b91c1c' }}>
                    Delete “{deletingCat.name}”?
                  </h3>
                  <p>
                    This category currently contains <strong>{deletingCat.projectCount}</strong>{' '}
                    assigned project(s). Optionally reassign those projects to another category
                    before deleting:
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="admin-input"
                      style={{ maxWidth: '280px' }}
                      value={reassignCatId}
                      onChange={(e) =>
                        setReassignCatId(e.target.value ? Number(e.target.value) : '')
                      }
                    >
                      <option value="">Do not reassign (unassign only)</option>
                      {nonAllCategories
                        .filter((c) => c.id !== deletingCat.id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            Reassign to {c.name}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      className="hero__cta"
                      style={{ background: '#b91c1c' }}
                      onClick={confirmDeleteCategory}
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={() => setDeletingCat(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <p className="meta-label" style={{ marginBottom: '0.75rem' }}>
                Drag and drop rows to reorder categories
              </p>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Drag</th>
                      <th>Cover</th>
                      <th>Category &amp; Slug</th>
                      <th>Projects</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c, idx) => (
                      <tr
                        key={c.id}
                        draggable
                        onDragStart={() => setDragCatIdx(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleCategoryDrop(idx)}
                        style={{ cursor: 'grab' }}
                      >
                        <td>⋮⋮ {idx + 1}</td>
                        <td>
                          {c.coverImage && (
                            <img
                              src={c.coverImage}
                              alt={c.name}
                              style={{ width: '80px', height: '46px', objectFit: 'cover' }}
                            />
                          )}
                        </td>
                        <td>
                          <strong>{c.name}</strong>
                          <div className="meta-label">/work/{c.slug}</div>
                        </td>
                        <td>{c.projectCount}</td>
                        <td>
                          <button
                            type="button"
                            className="draft-tag"
                            onClick={async () => {
                              const nextStatus = c.status === 'published' ? 'draft' : 'published';
                              await apiFetch(`/api/admin/categories/${c.id}`, {
                                method: 'PUT',
                                body: JSON.stringify({ status: nextStatus }),
                              });
                              await loadAllAdminData();
                              onDataChanged();
                            }}
                          >
                            {c.status}
                          </button>
                        </td>
                        <td style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                          <a
                            href={c.isAllWork ? '/' : `/work/${c.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-link-btn"
                          >
                            Preview ↗
                          </a>
                          <button
                            type="button"
                            className="admin-link-btn"
                            onClick={() => setEditingCat(c)}
                          >
                            Edit
                          </button>
                          {!c.isAllWork && (
                            <button
                              type="button"
                              className="admin-link-btn"
                              style={{ color: '#b91c1c' }}
                              onClick={() => setDeletingCat(c)}
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* WORK > ALL PROJECTS / ADD PROJECT */}
          {(tab === 'projects' || tab === 'add-project') && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; PROJECTS</span>
                  <h1>
                    {tab === 'add-project' ? 'Add New Project' : `All Projects (${filteredProjects.length})`}
                  </h1>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <select
                    className="admin-input"
                    style={{ width: 'auto' }}
                    value={projectStatusFilter}
                    onChange={(e) => setProjectStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    className="hero__cta"
                    onClick={() =>
                      setEditingProj({
                        title: '',
                        client: '',
                        category: 'Brand Identity',
                        categoryIds: [],
                        servicesList: [],
                        year: String(new Date().getFullYear()),
                        status: 'draft',
                        featured: false,
                        accentColor: '#111110',
                        gallery: [],
                        contentBlocks: [],
                      })
                    }
                  >
                    + Add Project
                  </button>
                </div>
              </div>

              {editingProj && (
                <form className="admin-card admin-form" onSubmit={saveProject}>
                  <div className="admin-section-head" style={{ marginBottom: '1rem' }}>
                    <h2 style={{ margin: 0 }}>
                      {editingProj.id ? `Edit: ${editingProj.title}` : 'New Project'}
                    </h2>
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={() => {
                        setEditingProj(null);
                        if (tab === 'add-project') setTab('projects');
                      }}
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
                      <span>Client Name</span>
                      <input
                        className="admin-input"
                        value={editingProj.client || ''}
                        onChange={(e) => setEditingProj({ ...editingProj, client: e.target.value })}
                      />
                    </label>
                    <label className="admin-label">
                      <span>Primary Label</span>
                      <input
                        className="admin-input"
                        value={editingProj.category || ''}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, category: e.target.value })
                        }
                      />
                    </label>
                    <label className="admin-label">
                      <span>Project Year</span>
                      <input
                        className="admin-input"
                        value={editingProj.year || ''}
                        onChange={(e) => setEditingProj({ ...editingProj, year: e.target.value })}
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
                            status: e.target.value as AdminProjectRecord['status'],
                          })
                        }
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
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

                  {/* Multi-Category Assignment */}
                  <div className="admin-label">
                    <span>Assign Categories (Multiple Allowed)</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '0.25rem' }}>
                      {nonAllCategories.map((cat) => {
                        const checked = (editingProj.categoryIds || []).includes(cat.id);
                        return (
                          <label
                            key={cat.id}
                            className="draft-tag"
                            style={{
                              cursor: 'pointer',
                              background: checked ? 'var(--ink-primary)' : 'var(--bg-elevated)',
                              color: checked ? 'var(--bg-page)' : 'var(--ink-primary)',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const prev = editingProj.categoryIds || [];
                                const next = e.target.checked
                                  ? [...prev, cat.id]
                                  : prev.filter((id) => id !== cat.id);
                                setEditingProj({ ...editingProj, categoryIds: next });
                              }}
                            />
                            <span>{cat.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="admin-form-grid">
                    <label className="admin-label">
                      <span>Services (comma separated)</span>
                      <input
                        className="admin-input"
                        value={(editingProj.servicesList || []).join(', ')}
                        onChange={(e) =>
                          setEditingProj({
                            ...editingProj,
                            servicesList: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                    <label className="admin-label">
                      <span>Credits</span>
                      <input
                        className="admin-input"
                        value={editingProj.credits || ''}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, credits: e.target.value })
                        }
                      />
                    </label>
                  </div>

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
                    <div className="admin-label">
                      <span>Cover Image (Upload or URL)</span>
                      <input
                        className="admin-input"
                        value={editingProj.coverImage || ''}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, coverImage: e.target.value })
                        }
                      />
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg"
                        onChange={async (e) => {
                          const up = await uploadFiles(e.target.files, editingProj.slug || '');
                          if (up[0]) setEditingProj({ ...editingProj, coverImage: up[0].url });
                        }}
                      />
                    </div>
                    <div className="admin-label">
                      <span>Video Preview (MP4/WebM Upload or URL)</span>
                      <input
                        className="admin-input"
                        value={editingProj.videoPreview || ''}
                        onChange={(e) =>
                          setEditingProj({ ...editingProj, videoPreview: e.target.value })
                        }
                      />
                      <input
                        type="file"
                        accept=".mp4,.webm,.mov"
                        onChange={async (e) => {
                          const up = await uploadFiles(e.target.files, editingProj.slug || '');
                          if (up[0]) setEditingProj({ ...editingProj, videoPreview: up[0].url });
                        }}
                      />
                    </div>
                  </div>

                  <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editingProj.featured)}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, featured: e.target.checked })
                      }
                    />
                    <span>Featured Project</span>
                  </label>

                  <button type="submit" className="hero__cta" disabled={uploading}>
                    {editingProj.id ? 'Save Project' : 'Create Project'}
                  </button>
                </form>
              )}

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Cover</th>
                      <th>Project &amp; Client</th>
                      <th>Categories</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((p, idx) => (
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
                              style={{ width: '92px', height: '52px', objectFit: 'cover' }}
                            />
                          )}
                        </td>
                        <td>
                          <strong>{p.title}</strong>
                          <div className="meta-label">
                            {p.client} · {p.year}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                            {(p.categorySlugs || []).map((s) => (
                              <span key={s} className="draft-tag">
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <select
                            className="admin-input"
                            style={{ width: 'auto', padding: '0.3rem 0.5rem', fontSize: '0.78rem' }}
                            value={p.status}
                            onChange={(e) =>
                              updateProjectQuick(
                                p.id,
                                { status: e.target.value as AdminProjectRecord['status'] },
                                `Status set to ${e.target.value}`
                              )
                            }
                          >
                            <option value="published">published</option>
                            <option value="draft">draft</option>
                            <option value="archived">archived</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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
                              onClick={() => {
                                setCaseStudyProjId(p.id);
                                switchTab('case-study');
                              }}
                            >
                              Builder
                            </button>
                            <button
                              type="button"
                              className="admin-link-btn"
                              onClick={() => duplicateProject(p.id)}
                            >
                              Duplicate
                            </button>
                            <button
                              type="button"
                              className="admin-link-btn"
                              style={{ color: '#b91c1c' }}
                              onClick={() => deleteProject(p.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* WORK > CASE STUDY EDITOR */}
          {tab === 'case-study' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; CASE STUDY EDITOR</span>
                  <h1>Modular Case Study Builder</h1>
                </div>
                <select
                  className="admin-input"
                  style={{ maxWidth: '340px' }}
                  value={activeCaseProj?.id || ''}
                  onChange={(e) => setCaseStudyProjId(Number(e.target.value))}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              {activeCaseProj && (
                <div className="admin-card">
                  <div className="admin-section-head" style={{ marginBottom: '1.25rem' }}>
                    <div>
                      <span className="meta-label">
                        Editing {activeCaseProj.contentBlocks.length} Content Blocks · Drag to Reorder
                      </span>
                      <h2 style={{ margin: '0.25rem 0 0' }}>{activeCaseProj.title}</h2>
                    </div>
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <a
                        href={`/project/${activeCaseProj.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hero__cta hero__cta--secondary"
                      >
                        Preview Case Study ↗
                      </a>
                      <button
                        type="button"
                        className="hero__cta"
                        onClick={() =>
                          saveCaseStudyBlocks(activeCaseProj, activeCaseProj.contentBlocks)
                        }
                      >
                        Save Layout
                      </button>
                    </div>
                  </div>

                  {/* Add Block Bar */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                    <select
                      id="new-block-type"
                      className="admin-input"
                      style={{ maxWidth: '280px' }}
                      defaultValue="text-image"
                    >
                      {BLOCK_TYPES.map((bt) => (
                        <option key={bt.value} value={bt.value}>
                          {bt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="hero__cta hero__cta--secondary"
                      onClick={() => {
                        const sel = document.getElementById('new-block-type') as HTMLSelectElement;
                        const type = (sel?.value || 'text-image') as ContentBlockType;
                        const label =
                          BLOCK_TYPES.find((b) => b.value === type)?.label || 'New Section';
                        const nextBlocks: ContentBlock[] = [
                          ...activeCaseProj.contentBlocks,
                          {
                            id: `blk_${Date.now()}`,
                            type,
                            title: label,
                            body: '',
                            mediaUrl: '',
                            gallery: [],
                          },
                        ];
                        setProjects(
                          projects.map((p) =>
                            p.id === activeCaseProj.id ? { ...p, contentBlocks: nextBlocks } : p
                          )
                        );
                      }}
                    >
                      + Add Content Block
                    </button>
                  </div>

                  {/* Drag-and-Drop Blocks */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {activeCaseProj.contentBlocks.map((blk, bi) => (
                      <div
                        key={blk.id}
                        draggable
                        onDragStart={() => setDragBlockIdx(bi)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragBlockIdx === null || dragBlockIdx === bi) return;
                          const arr = [...activeCaseProj.contentBlocks];
                          const [moved] = arr.splice(dragBlockIdx, 1);
                          arr.splice(bi, 0, moved);
                          setDragBlockIdx(null);
                          setProjects(
                            projects.map((p) =>
                              p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                            )
                          );
                        }}
                        style={{
                          padding: '1.25rem',
                          border: '1px solid var(--border-strong)',
                          borderRadius: '6px',
                          background: '#fff',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.75rem',
                          }}
                        >
                          <span className="meta-label" style={{ cursor: 'grab' }}>
                            ⋮⋮ Block {bi + 1} · {blk.type}
                          </span>
                          <button
                            type="button"
                            className="admin-link-btn"
                            style={{ color: '#b91c1c' }}
                            onClick={() => {
                              const arr = activeCaseProj.contentBlocks.filter((_, i) => i !== bi);
                              setProjects(
                                projects.map((p) =>
                                  p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                                )
                              );
                            }}
                          >
                            Remove Block
                          </button>
                        </div>

                        <div className="admin-form-grid">
                          <label className="admin-label">
                            <span>Block Title</span>
                            <input
                              className="admin-input"
                              value={blk.title}
                              onChange={(e) => {
                                const arr = activeCaseProj.contentBlocks.map((item, i) =>
                                  i === bi ? { ...item, title: e.target.value } : item
                                );
                                setProjects(
                                  projects.map((p) =>
                                    p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                                  )
                                );
                              }}
                            />
                          </label>
                          <label className="admin-label">
                            <span>Subtitle / Kicker</span>
                            <input
                              className="admin-input"
                              value={blk.subtitle || ''}
                              onChange={(e) => {
                                const arr = activeCaseProj.contentBlocks.map((item, i) =>
                                  i === bi ? { ...item, subtitle: e.target.value } : item
                                );
                                setProjects(
                                  projects.map((p) =>
                                    p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                                  )
                                );
                              }}
                            />
                          </label>
                        </div>

                        <label className="admin-label" style={{ marginTop: '0.5rem' }}>
                          <span>Content / Copy</span>
                          <textarea
                            className="admin-input"
                            rows={2}
                            value={blk.body || ''}
                            onChange={(e) => {
                              const arr = activeCaseProj.contentBlocks.map((item, i) =>
                                i === bi ? { ...item, body: e.target.value } : item
                              );
                              setProjects(
                                projects.map((p) =>
                                  p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                                )
                              );
                            }}
                          />
                        </label>

                        <div className="admin-label" style={{ marginTop: '0.5rem' }}>
                          <span>Block Image / Video (URL or Upload)</span>
                          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                            <input
                              className="admin-input"
                              value={blk.mediaUrl || ''}
                              onChange={(e) => {
                                const arr = activeCaseProj.contentBlocks.map((item, i) =>
                                  i === bi ? { ...item, mediaUrl: e.target.value } : item
                                );
                                setProjects(
                                  projects.map((p) =>
                                    p.id === activeCaseProj.id ? { ...p, contentBlocks: arr } : p
                                  )
                                );
                              }}
                            />
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,.svg,.mp4,.webm"
                              onChange={async (e) => {
                                const up = await uploadFiles(e.target.files, activeCaseProj.slug);
                                if (up[0]) {
                                  const isVid = up[0].mime_type.startsWith('video/');
                                  const arr = activeCaseProj.contentBlocks.map((item, i) =>
                                    i === bi
                                      ? {
                                          ...item,
                                          mediaUrl: up[0].url,
                                          mediaType: (isVid ? 'video' : 'image') as 'video' | 'image',
                                        }
                                      : item
                                  );
                                  setProjects(
                                    projects.map((p) =>
                                      p.id === activeCaseProj.id
                                        ? { ...p, contentBlocks: arr }
                                        : p
                                    )
                                  );
                                }
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WORK > FEATURED PROJECTS */}
          {tab === 'featured' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; FEATURED PROJECTS</span>
                  <h1>Curate Featured Showcase</h1>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Featured</th>
                      <th>Project</th>
                      <th>Category</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={p.featured}
                            onChange={(e) =>
                              updateProjectQuick(
                                p.id,
                                { featured: e.target.checked },
                                e.target.checked ? 'Added to Featured' : 'Removed from Featured'
                              )
                            }
                          />
                        </td>
                        <td>
                          <strong>{p.title}</strong>
                        </td>
                        <td>{p.category}</td>
                        <td>{p.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LOGOFOLIO */}
          {tab === 'logofolio' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">LOGOFOLIO</span>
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
                          const up = await uploadFiles(e.target.files, 'logofolio');
                          if (up[0]) {
                            setEditingLogo({
                              ...editingLogo,
                              imageUrl: up[0].url,
                              format: up[0].mime_type.includes('svg') ? 'SVG' : 'PNG',
                            });
                          }
                        }}
                      />
                    </div>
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
                              height: '46px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '6px',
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
                        </td>
                        <td>{l.category}</td>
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

          {/* MEDIA LIBRARY */}
          {tab === 'media' && (
            <div className="admin-section">
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WORK &gt; MEDIA LIBRARY</span>
                  <h1>Images, Videos &amp; PDFs ({filteredMedia.length})</h1>
                </div>
                <label className="hero__cta" style={{ cursor: 'pointer' }}>
                  <span>{uploading ? 'Uploading...' : '+ Upload Images / Videos / PDFs'}</span>
                  <input
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.mp4,.webm,.mov"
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
                      ) : m.mime_type.startsWith('video/') ? (
                        <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                              notify('PDF pages extracted');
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

          {/* WEBSITE CONTENT (Homepage & Footer) */}
          {tab === 'website-content' && settings && (
            <form className="admin-section admin-form" onSubmit={saveSettings}>
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WEBSITE CONTENT</span>
                  <h1>Homepage &amp; Footer</h1>
                </div>
                <button type="submit" className="hero__cta">
                  Save Homepage &amp; Footer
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
                  <span>Footer Note</span>
                  <input
                    className="admin-input"
                    value={settings.footerNote || ''}
                    onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                  />
                </label>
              </div>
            </form>
          )}

          {/* ABOUT, SERVICES & CONTACT */}
          {tab === 'profile' && settings && (
            <form className="admin-section admin-form" onSubmit={saveSettings}>
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">WEBSITE CONTENT &gt; PROFILE</span>
                  <h1>About, Services &amp; Contact</h1>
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
                  <label className="admin-label">
                    <span>Location</span>
                    <input
                      className="admin-input"
                      value={settings.location}
                      onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                    />
                  </label>
                </div>

                <label className="admin-label">
                  <span>Biography</span>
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
              </div>
            </form>
          )}

          {/* SETTINGS (SEO, Navigation, Site Configuration) */}
          {tab === 'settings' && settings && (
            <form className="admin-section admin-form" onSubmit={saveSettings}>
              <div className="admin-section-head">
                <div>
                  <span className="meta-label">SETTINGS</span>
                  <h1>SEO, Navigation &amp; Site Configuration</h1>
                </div>
                <button type="submit" className="hero__cta">
                  Save Configuration
                </button>
              </div>
              <div className="admin-card">
                <div className="admin-form-grid">
                  <label className="admin-label">
                    <span>Brand Wordmark</span>
                    <input
                      className="admin-input"
                      value={settings.brand}
                      onChange={(e) => setSettings({ ...settings, brand: e.target.value })}
                    />
                  </label>
                  <label className="admin-label">
                    <span>SEO Title</span>
                    <input
                      className="admin-input"
                      value={settings.seoTitle || ''}
                      onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                    />
                  </label>
                </div>
                <label className="admin-label">
                  <span>SEO Description</span>
                  <textarea
                    className="admin-input"
                    rows={2}
                    value={settings.seoDescription || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, seoDescription: e.target.value })
                    }
                  />
                </label>
                <label className="admin-label">
                  <span>Navigation Items (Label | Target, one per line)</span>
                  <textarea
                    className="admin-input"
                    rows={5}
                    value={(settings.navigationItems || [])
                      .map((n) => `${n.label} | ${n.target}`)
                      .join('\n')}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        navigationItems: e.target.value
                          .split('\n')
                          .map((line) => {
                            const [label, target] = line.split('|').map((s) => s.trim());
                            return { label: label || '', target: target || '#work' };
                          })
                          .filter((n) => n.label),
                      })
                    }
                  />
                </label>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
