// Module SEO – Référencement : les 11 écrans du menu sont regroupés dans ce
// seul fichier (un chunk partagé), sans créer de second tableau de bord.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  analyzeSeoPublication,
  createSeoRedirect,
  deleteSeoRedirect,
  getGscAuthUrl,
  getGscStats,
  getRobotsAdmin,
  getSeoAnalysis,
  getSeoPublication,
  getSeoSettings,
  getSitemapXml,
  getStructuredData,
  listSeoImages,
  listSeoPages,
  listSeoPublications,
  listSeoRedirects,
  saveSeoPublication,
  updateRobots,
  updateSeoImage,
  updateSeoPage,
  updateSeoRedirect,
  updateSeoSettings,
} from '../../services/seoService.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminAlert from '../../components/admin/AdminAlert.jsx';
import StatCard from '../../components/admin/StatCard.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import FormField from '../../components/admin/FormField.jsx';

function useSeoData(loader, dependencies = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.resolve()
      .then(loader)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Chargement impossible.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, reloadKey]);

  return { data, error, loading, reload: () => setReloadKey((key) => key + 1), setData };
}

function Shell({ eyebrow, title, description, children }) {
  return (
    <>
      <AdminPageHeader eyebrow="SEO – Référencement" title={title} description={description} />
      {children}
    </>
  );
}

const SEO_LINKS = [
  ['/admin/seo/pages', 'SEO des pages'],
  ['/admin/seo/publications', 'SEO des publications'],
  ['/admin/seo/images', 'SEO des images'],
  ['/admin/seo/social', 'Réseaux sociaux'],
  ['/admin/seo/sitemap', 'Sitemap XML'],
  ['/admin/seo/robots', 'Robots.txt'],
  ['/admin/seo/structured-data', 'Données structurées'],
  ['/admin/seo/redirects', 'Redirections URL'],
  ['/admin/seo/analysis', 'Analyse SEO'],
  ['/admin/seo/settings', 'Paramètres généraux'],
];

/* ------------------------------------------------------------ Vue générale */

export function SeoOverviewPage() {
  const analysis = useSeoData(getSeoAnalysis);
  const settings = useSeoData(getSettingsSafe);

  return (
    <Shell
      eyebrow="SEO"
      title="Vue générale SEO"
      description="Pilotez le référencement du site : métadonnées, indexation, sitemap, redirections et analyse."
    >
      {analysis.error && <AdminAlert tone="danger">{analysis.error}</AdminAlert>}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard label="Score SEO global" value={`${analysis.data?.score ?? '—'}/100`} icon="bi-speedometer2" tone="blue" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard label="Publications" value={analysis.data?.publications ?? '—'} icon="bi-journal-text" tone="green" to="/admin/seo/publications" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard label="Images sans ALT" value={analysis.data?.missingAlt ?? '—'} icon="bi-image" tone="gold" to="/admin/seo/images" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard label="Redirections" value={analysis.data?.redirectIssues ?? 0} icon="bi-sign-turn-right" tone="info" to="/admin/seo/redirects" />
        </div>
      </div>

      <div className="admin-form-card mb-4">
        <div className="admin-form-section">
          <h2>Accès rapides</h2>
          <div className="d-flex flex-wrap gap-2">
            {SEO_LINKS.map(([to, label]) => (
              <Link key={to} to={to} className="btn btn-mhdp-ghost btn-sm">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {analysis.data?.recommendations?.length > 0 && (
        <div className="admin-form-card">
          <div className="admin-form-section">
            <h2>Recommandations</h2>
            <ul className="mb-0">
              {analysis.data.recommendations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {settings.data?.siteName && (
        <p className="small text-mhdp-muted mt-3">
          Site : {settings.data.siteName} — {settings.data.siteUrl || 'URL non définie'}
        </p>
      )}
    </Shell>
  );
}

async function getSettingsSafe() {
  return getSeoSettings();
}

/* ------------------------------------------------------------ SEO des pages */

export function SeoPagesPage() {
  const pages = useSeoData(listSeoPages);
  const [selectedPath, setSelectedPath] = useState(null);
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!pages.data?.length) return;
    const path = selectedPath || pages.data[0].path;
    const page = pages.data.find((item) => item.path === path) || pages.data[0];
    setSelectedPath(page.path);
    setForm({
      title: page.title || '',
      description: page.description || '',
      keywords: page.keywords || '',
      canonicalUrl: page.canonicalUrl || '',
      indexable: page.indexable !== false,
      followLinks: page.followLinks !== false,
      ogTitle: page.ogTitle || '',
      ogDescription: page.ogDescription || '',
      ogImage: page.ogImage || '',
    });
  }, [pages.data, selectedPath]);

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    try {
      await updateSeoPage({ path: selectedPath, ...form });
      setFeedback({ tone: 'success', message: 'Page mise à jour.' });
      pages.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  return (
    <Shell eyebrow="SEO" title="SEO des pages" description="Titre, description, indexation et Open Graph de chaque page statique.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="admin-form-card">
            <div className="admin-form-section">
              <h2>Pages</h2>
              <div className="d-grid gap-1">
                {pages.data?.map((page) => (
                  <button
                    key={page.path}
                    type="button"
                    className={`btn btn-sm ${selectedPath === page.path ? 'btn-mhdp-primary' : 'btn-mhdp-ghost'}`}
                    onClick={() => setSelectedPath(page.path)}
                  >
                    {page.path}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-8">
          {form && (
            <form className="admin-form-card" onSubmit={save}>
              <div className="admin-form-section">
                <h2>{selectedPath}</h2>
                <FormField label="Titre SEO" htmlFor="seo-page-title">
                  <input id="seo-page-title" className="form-control" value={form.title} maxLength={180} onChange={(e) => update('title', e.target.value)} />
                </FormField>
                <FormField label="Meta description" htmlFor="seo-page-desc">
                  <textarea id="seo-page-desc" className="form-control" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} />
                </FormField>
                <FormField label="Mots-clés" htmlFor="seo-page-keywords">
                  <input id="seo-page-keywords" className="form-control" value={form.keywords} onChange={(e) => update('keywords', e.target.value)} />
                </FormField>
                <FormField label="URL canonique" htmlFor="seo-page-canonical">
                  <input id="seo-page-canonical" className="form-control" value={form.canonicalUrl} onChange={(e) => update('canonicalUrl', e.target.value)} />
                </FormField>
                <div className="form-check mb-2">
                  <input id="seo-page-index" type="checkbox" className="form-check-input" checked={form.indexable} onChange={(e) => update('indexable', e.target.checked)} />
                  <label className="form-check-label" htmlFor="seo-page-index">Indexer cette page</label>
                </div>
                <div className="form-check mb-3">
                  <input id="seo-page-follow" type="checkbox" className="form-check-input" checked={form.followLinks} onChange={(e) => update('followLinks', e.target.checked)} />
                  <label className="form-check-label" htmlFor="seo-page-follow">Suivre les liens</label>
                </div>
                <FormField label="Titre Open Graph" htmlFor="seo-page-og-title">
                  <input id="seo-page-og-title" className="form-control" value={form.ogTitle} onChange={(e) => update('ogTitle', e.target.value)} />
                </FormField>
                <FormField label="Description Open Graph" htmlFor="seo-page-og-desc">
                  <textarea id="seo-page-og-desc" className="form-control" rows={2} value={form.ogDescription} onChange={(e) => update('ogDescription', e.target.value)} />
                </FormField>
                <FormField label="Image Open Graph" htmlFor="seo-page-og-image">
                  <input id="seo-page-og-image" className="form-control" value={form.ogImage} onChange={(e) => update('ogImage', e.target.value)} />
                </FormField>
                <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------------------------- SEO des publications */

export function SeoPublicationsPage() {
  const list = useSeoData(listSeoPublications);
  const [id, setId] = useState(null);
  const detail = useSeoData(() => (id ? getSeoPublication(id) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!detail.data?.seo) return;
    const seo = detail.data.seo;
    setForm({
      metaTitle: seo.metaTitle || '',
      metaDescription: seo.metaDescription || '',
      focusKeyword: seo.focusKeyword || '',
      secondaryKeywords: seo.secondaryKeywords || '',
      canonicalUrl: seo.canonicalUrl || '',
      indexable: seo.indexable !== false,
      followLinks: seo.followLinks !== false,
      ogTitle: seo.ogTitle || '',
      ogDescription: seo.ogDescription || '',
      ogImage: seo.ogImage || '',
      twitterCard: seo.twitterCard || 'summary_large_image',
      twitterTitle: seo.twitterTitle || '',
      twitterDescription: seo.twitterDescription || '',
      twitterImage: seo.twitterImage || '',
      schemaType: seo.schemaType || 'NewsArticle',
    });
  }, [detail.data]);

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    try {
      await saveSeoPublication(id, form);
      setFeedback({ tone: 'success', message: 'SEO de la publication enregistré.' });
      detail.reload();
      list.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const columns = [
    { key: 'titre', header: 'Publication', render: (row) => <span className="admin-table-title">{row.titre}</span> },
    { key: 'categorie', header: 'Catégorie', render: (row) => <span className="small">{row.categorie}</span> },
    { key: 'score', header: 'Score', width: '90px', render: (row) => <strong className={row.score >= 60 ? 'text-success' : 'text-danger'}>{row.score}/100</strong> },
    {
      key: 'actions',
      header: '',
      width: '90px',
      cellClassName: 'text-end',
      render: (row) => (
        <button type="button" className="btn btn-sm btn-mhdp-ghost" onClick={() => setId(row.id)}>
          Configurer
        </button>
      ),
    },
  ];

  return (
    <Shell eyebrow="SEO" title="SEO des publications" description="Les réglages saisis ici sont les mêmes que ceux du formulaire du menu Publications.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      <div className="admin-form-card mb-4">
        <div className="admin-form-section">
          <DataTable columns={columns} rows={list.data || []} loading={list.loading} emptyMessage="Aucune publication." caption="Publications et score SEO" />
        </div>
      </div>
      {id && detail.data && (
        <div className="admin-form-card">
          <form className="admin-form-section" onSubmit={save}>
            <h2>Optimisation SEO — {detail.data.publication.titre}</h2>
            <p className="small text-mhdp-muted">
              Score actuel : <strong>{detail.data.analysis.score}/100</strong>
            </p>
            {form && (
              <SeoFields form={form} update={update} idPrefix="seo-pub" />
            )}
            <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
          </form>
        </div>
      )}
    </Shell>
  );
}

/** Champs partagés entre le formulaire Publication et l'écran SEO. */
export function SeoFields({ form, update, idPrefix = 'seo' }) {
  return (
    <>
      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <FormField label="Meta Title" htmlFor={`${idPrefix}-title`} hint="30 à 60 caractères recommandés.">
            <input id={`${idPrefix}-title`} className="form-control" value={form.metaTitle || ''} maxLength={180} onChange={(e) => update('metaTitle', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Mot-clé principal" htmlFor={`${idPrefix}-keyword`}>
            <input id={`${idPrefix}-keyword`} className="form-control" value={form.focusKeyword || ''} maxLength={120} onChange={(e) => update('focusKeyword', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12">
          <FormField label="Meta Description" htmlFor={`${idPrefix}-desc`} hint="70 à 160 caractères recommandés.">
            <textarea id={`${idPrefix}-desc`} className="form-control" rows={3} value={form.metaDescription || ''} maxLength={320} onChange={(e) => update('metaDescription', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Mots-clés secondaires" htmlFor={`${idPrefix}-secondary`}>
            <input id={`${idPrefix}-secondary`} className="form-control" value={form.secondaryKeywords || ''} onChange={(e) => update('secondaryKeywords', e.target.value)} placeholder="mot1, mot2, mot3" />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="URL canonique" htmlFor={`${idPrefix}-canonical`}>
            <input id={`${idPrefix}-canonical`} className="form-control" value={form.canonicalUrl || ''} onChange={(e) => update('canonicalUrl', e.target.value)} placeholder="https://…" />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Titre Open Graph" htmlFor={`${idPrefix}-og-title`}>
            <input id={`${idPrefix}-og-title`} className="form-control" value={form.ogTitle || ''} onChange={(e) => update('ogTitle', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Image Open Graph (URL ou chemin)" htmlFor={`${idPrefix}-og-image`}>
            <input id={`${idPrefix}-og-image`} className="form-control" value={form.ogImage || ''} onChange={(e) => update('ogImage', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12">
          <FormField label="Description Open Graph" htmlFor={`${idPrefix}-og-desc`}>
            <textarea id={`${idPrefix}-og-desc`} className="form-control" rows={2} value={form.ogDescription || ''} onChange={(e) => update('ogDescription', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Twitter Card" htmlFor={`${idPrefix}-twitter-card`}>
            <select id={`${idPrefix}-twitter-card`} className="form-select" value={form.twitterCard || 'summary_large_image'} onChange={(e) => update('twitterCard', e.target.value)}>
              <option value="summary">summary</option>
              <option value="summary_large_image">summary_large_image</option>
            </select>
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Titre Twitter" htmlFor={`${idPrefix}-twitter-title`}>
            <input id={`${idPrefix}-twitter-title`} className="form-control" value={form.twitterTitle || ''} onChange={(e) => update('twitterTitle', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Description Twitter" htmlFor={`${idPrefix}-twitter-desc`}>
            <textarea id={`${idPrefix}-twitter-desc`} className="form-control" rows={2} value={form.twitterDescription || ''} onChange={(e) => update('twitterDescription', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Image Twitter" htmlFor={`${idPrefix}-twitter-image`}>
            <input id={`${idPrefix}-twitter-image`} className="form-control" value={form.twitterImage || ''} onChange={(e) => update('twitterImage', e.target.value)} />
          </FormField>
        </div>
        <div className="col-12 col-lg-6">
          <FormField label="Type de données structurées" htmlFor={`${idPrefix}-schema`}>
            <select id={`${idPrefix}-schema`} className="form-select" value={form.schemaType || 'NewsArticle'} onChange={(e) => update('schemaType', e.target.value)}>
              <option value="NewsArticle">NewsArticle</option>
              <option value="Article">Article</option>
              <option value="Report">Report</option>
            </select>
          </FormField>
        </div>
      </div>
      <div className="row g-3 mt-1">
        <div className="col-12 col-md-6">
          <div className="form-check">
            <input id={`${idPrefix}-index`} type="checkbox" className="form-check-input" checked={form.indexable !== false} onChange={(e) => update('indexable', e.target.checked)} />
            <label className="form-check-label" htmlFor={`${idPrefix}-index`}>Indexer par les moteurs</label>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="form-check">
            <input id={`${idPrefix}-follow`} type="checkbox" className="form-check-input" checked={form.followLinks !== false} onChange={(e) => update('followLinks', e.target.checked)} />
            <label className="form-check-label" htmlFor={`${idPrefix}-follow`}>Suivre les liens</label>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------ SEO des images */

export function SeoImagesPage() {
  const images = useSeoData(listSeoImages);
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const save = async (event) => {
    event.preventDefault();
    try {
      await updateSeoImage(editing);
      setFeedback({ tone: 'success', message: 'Image mise à jour.' });
      setEditing(null);
      images.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const columns = [
    { key: 'path', header: 'Image', render: (row) => <span className="small text-break">{row.path}</span> },
    { key: 'alt', header: 'Texte alternatif', render: (row) => <span className="small">{row.alt || <em className="text-danger">Manquant</em>}</span> },
    { key: 'title', header: 'Titre', render: (row) => <span className="small">{row.title || '—'}</span> },
    {
      key: 'actions', header: '', width: '90px', cellClassName: 'text-end',
      render: (row) => <button type="button" className="btn btn-sm btn-mhdp-ghost" onClick={() => setEditing({ ...row })}>Modifier</button>,
    },
  ];

  return (
    <Shell eyebrow="SEO" title="SEO des images" description="Gérez les textes alternatifs et détectez les images sans ALT.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      <div className="admin-form-card mb-4">
        <div className="admin-form-section">
          <p className="small text-mhdp-muted">
            {images.data?.filter((item) => !item.hasAlt).length || 0} image(s) sans texte alternatif.
          </p>
          <DataTable columns={columns} rows={images.data || []} loading={images.loading} emptyMessage="Aucune image détectée." caption="Images du site" />
        </div>
      </div>
      {editing && (
        <form className="admin-form-card" onSubmit={save}>
          <div className="admin-form-section">
            <h2>{editing.path}</h2>
            <FormField label="Texte alternatif (ALT)" htmlFor="seo-image-alt">
              <input id="seo-image-alt" className="form-control" value={editing.alt || ''} maxLength={300} onChange={(e) => setEditing({ ...editing, alt: e.target.value })} />
            </FormField>
            <FormField label="Titre" htmlFor="seo-image-title">
              <input id="seo-image-title" className="form-control" value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </FormField>
            <FormField label="Description" htmlFor="seo-image-desc">
              <textarea id="seo-image-desc" className="form-control" rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
              <button type="button" className="btn btn-mhdp-ghost" onClick={() => setEditing(null)}>Annuler</button>
            </div>
          </div>
        </form>
      )}
    </Shell>
  );
}

/* --------------------------------------------------------- Réseaux sociaux */

export function SeoSocialPage() {
  const settings = useSeoData(getSettingsSafe);
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!settings.data || form) return;
    setForm({
      defaultOgImage: settings.data.defaultOgImage || '',
      defaultTwitterImage: settings.data.defaultTwitterImage || '',
      twitterHandle: settings.data.twitterHandle || '',
      facebookPage: settings.data.facebookPage || '',
      defaultTitle: settings.data.defaultTitle || '',
      defaultDescription: settings.data.defaultDescription || '',
    });
  }, [settings.data]);

  const save = async (event) => {
    event.preventDefault();
    try {
      await updateSeoSettings(form);
      setFeedback({ tone: 'success', message: 'Réseaux sociaux mis à jour.' });
      settings.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  return (
    <Shell eyebrow="SEO" title="Réseaux sociaux" description="Open Graph, Twitter Cards et aperçu des partages.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      {form ? (
        <div className="row g-4">
          <form className="col-12 col-lg-7 admin-form-card" onSubmit={save}>
            <div className="admin-form-section">
              <h2>Paramètres de partage</h2>
              {Object.entries(form).map(([key, value]) => (
                <FormField key={key} label={key.replace(/([A-Z])/g, ' $1')} htmlFor={`social-${key}`}>
                  <input id={`social-${key}`} className="form-control" value={value} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                </FormField>
              ))}
              <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
            </div>
          </form>
          <div className="col-12 col-lg-5 admin-form-card">
            <div className="admin-form-section">
              <h2>Aperçu du partage</h2>
              <div className="border rounded p-3">
                <div className="small text-mhdp-muted">{settings.data?.siteUrl || 'mhdp.org'}</div>
                <strong className="d-block my-1">{form.defaultTitle || settings.data?.siteName}</strong>
                <span className="small d-block">{form.defaultDescription || settings.data?.siteDescription}</span>
                {form.defaultOgImage && <img src={form.defaultOgImage} alt="Aperçu Open Graph" className="img-fluid rounded mt-3" />}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="admin-table-loading"><span className="spinner-border spinner-border-sm" /></div>
      )}
    </Shell>
  );
}

/* -------------------------------------------------------------- Sitemap XML */

export function SeoSitemapPage() {
  const sitemap = useSeoData(getSitemapXml, []);
  return (
    <Shell eyebrow="SEO" title="Sitemap XML" description="Généré automatiquement à partir des pages indexables et des publications en ligne.">
      {sitemap.error && <AdminAlert tone="danger">{sitemap.error}</AdminAlert>}
      <div className="admin-form-card">
        <div className="admin-form-section">
          <p className="small text-mhdp-muted">Adresse publique : <a href="/sitemap.xml" target="_blank" rel="noreferrer">/sitemap.xml</a></p>
          <textarea className="form-control font-monospace" rows={18} readOnly value={sitemap.data || ''} />
          {sitemap.data && (
            <a
              className="btn btn-mhdp-primary mt-3"
              href={`data:application/xml;charset=utf-8,${encodeURIComponent(sitemap.data)}`}
              download="sitemap.xml"
            >
              Télécharger
            </a>
          )}
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------------------------------------- Robots.txt */

export function SeoRobotsPage() {
  const robots = useSeoData(getRobotsAdmin);
  const [text, setText] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (robots.data && text === null) setText(robots.data.robots || '');
  }, [robots.data]);

  const save = async (event) => {
    event.preventDefault();
    try {
      await updateRobots(text);
      setFeedback({ tone: 'success', message: 'robots.txt enregistré.' });
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  return (
    <Shell eyebrow="SEO" title="Robots.txt" description="Contrôlez l’exploration des moteurs de recherche.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      {text !== null ? (
        <form className="admin-form-card" onSubmit={save}>
          <div className="admin-form-section">
            <FormField label="Contenu de robots.txt" htmlFor="robots-text" hint="La directive Sitemap est ajoutée automatiquement si elle est absente.">
              <textarea id="robots-text" className="form-control font-monospace" rows={16} value={text} onChange={(e) => setText(e.target.value)} />
            </FormField>
            <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="btn btn-mhdp-ghost ms-2">Voir en ligne</a>
          </div>
        </form>
      ) : (
        <div className="admin-table-loading"><span className="spinner-border spinner-border-sm" /></div>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------ Données structurées */

export function SeoStructuredDataPage() {
  const [path, setPath] = useState('/');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getStructuredData(path)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [path]);

  return (
    <Shell eyebrow="SEO" title="Données structurées" description="Schema.org en JSON-LD : Organization, WebSite, WebPage, NewsArticle et BreadcrumbList.">
      {error && <AdminAlert tone="danger">{error}</AdminAlert>}
      <div className="admin-form-card">
        <div className="admin-form-section">
          <FormField label="Chemin de page" htmlFor="schema-path">
            <input id="schema-path" className="form-control" value={path} onChange={(e) => setPath(e.target.value)} placeholder="/publications/un-article" />
          </FormField>
          <textarea className="form-control font-monospace" rows={20} readOnly value={data ? JSON.stringify(data, null, 2) : ''} />
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------ Redirections */

export function SeoRedirectsPage() {
  const redirects = useSeoData(listSeoRedirects);
  const [form, setForm] = useState({ sourceUrl: '', targetUrl: '', code: 301, note: '' });
  const [feedback, setFeedback] = useState(null);

  const notify = (tone, message) => setFeedback({ tone, message });

  const create = async (event) => {
    event.preventDefault();
    try {
      await createSeoRedirect(form);
      setForm({ sourceUrl: '', targetUrl: '', code: 301, note: '' });
      notify('success', 'Redirection créée.');
      redirects.reload();
    } catch (error) {
      notify('danger', error.message);
    }
  };

  const toggle = async (row) => {
    try {
      await updateSeoRedirect(row.id, { active: !row.active });
      redirects.reload();
    } catch (error) {
      notify('danger', error.message);
    }
  };

  const remove = async (row) => {
    try {
      await deleteSeoRedirect(row.id);
      notify('success', 'Redirection supprimée.');
      redirects.reload();
    } catch (error) {
      notify('danger', error.message);
    }
  };

  const columns = [
    { key: 'sourceUrl', header: 'Source', render: (row) => <span className="text-break small">{row.sourceUrl}</span> },
    { key: 'targetUrl', header: 'Cible', render: (row) => <span className="text-break small">{row.targetUrl}</span> },
    { key: 'code', header: 'Code', width: '70px', render: (row) => <strong>{row.code}</strong> },
    {
      key: 'issues', header: 'Contrôle', render: (row) =>
        row.issues?.length
          ? <span className="small text-danger">{row.issues.join(' · ')}</span>
          : <span className="small text-success">OK</span>,
    },
    {
      key: 'actions', header: '', width: '150px', cellClassName: 'text-end',
      render: (row) => (
        <div className="admin-row-actions">
          <button type="button" className="btn btn-sm btn-mhdp-ghost" onClick={() => toggle(row)}>
            {row.active ? 'Désactiver' : 'Activer'}
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(row)}>Supprimer</button>
        </div>
      ),
    },
  ];

  return (
    <Shell eyebrow="SEO" title="Redirections URL" description="Redirections 301 et 302, avec détection des boucles, chaînes et conflits.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      <form className="admin-form-card mb-4" onSubmit={create}>
        <div className="admin-form-section">
          <h2>Ajouter une redirection</h2>
          <div className="row g-3">
            <div className="col-md-4"><FormField label="URL source" htmlFor="redirect-source"><input id="redirect-source" className="form-control" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} placeholder="/ancienne-page" required /></FormField></div>
            <div className="col-md-4"><FormField label="URL cible" htmlFor="redirect-target"><input id="redirect-target" className="form-control" value={form.targetUrl} onChange={(e) => setForm({ ...form, targetUrl: e.target.value })} placeholder="/nouvelle-page" required /></FormField></div>
            <div className="col-md-2"><FormField label="Code" htmlFor="redirect-code"><select id="redirect-code" className="form-select" value={form.code} onChange={(e) => setForm({ ...form, code: Number(e.target.value) })}><option value={301}>301</option><option value={302}>302</option></select></FormField></div>
            <div className="col-md-2 d-flex align-items-end"><button type="submit" className="btn btn-mhdp-primary w-100">Ajouter</button></div>
          </div>
        </div>
      </form>
      <div className="admin-form-card">
        <div className="admin-form-section">
          <DataTable columns={columns} rows={redirects.data || []} loading={redirects.loading} emptyMessage="Aucune redirection." caption="Redirections URL" />
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------- Analyse SEO */

export function SeoAnalysisPage() {
  const analysis = useSeoData(getSeoAnalysis);
  const publications = useSeoData(listSeoPublications);
  const [scoreId, setScoreId] = useState(null);
  const detail = useSeoData(() => (scoreId ? analyzeSeoPublication(scoreId) : Promise.resolve(null)), [scoreId]);

  const columns = [
    { key: 'titre', header: 'Publication', render: (row) => <span className="admin-table-title">{row.titre}</span> },
    { key: 'score', header: 'Score', width: '90px', render: (row) => <strong>{row.score}/100</strong> },
    {
      key: 'details', header: '', width: '110px', cellClassName: 'text-end',
      render: (row) => <button type="button" className="btn btn-sm btn-mhdp-ghost" onClick={() => setScoreId(row.id)}>Détails</button>,
    },
  ];

  return (
    <Shell eyebrow="SEO" title="Analyse SEO" description="Titres, descriptions, mots-clés, H1/H2/H3, images ALT, liens et score sur 100.">
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard label="Score global" value={`${analysis.data?.score ?? '—'}/100`} icon="bi-speedometer2" tone="blue" /></div>
        <div className="col-6 col-lg-3"><StatCard label=" Publications faibles" value={analysis.data?.weakPublications ?? '—'} icon="bi-exclamation-triangle" tone="gold" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Pages à améliorer" value={analysis.data?.missingMeta ?? '—'} icon="bi-file-earmark-text" tone="info" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Images sans ALT" value={analysis.data?.missingAlt ?? '—'} icon="bi-image" tone="green" /></div>
      </div>
      <div className="admin-form-card mb-4">
        <div className="admin-form-section">
          <DataTable columns={columns} rows={publications.data || []} loading={publications.loading} emptyMessage="Aucune publication." caption="Analyse par publication" />
        </div>
      </div>
      {detail.data && (
        <div className="admin-form-card">
          <div className="admin-form-section">
            <h2>Détails de l’analyse</h2>
            <ul className="list-unstyled mb-0">
              {detail.data.checks?.map((check) => (
                <li key={check.key} className="mb-2">
                  <i className={`bi ${check.ok ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'} me-2`} aria-hidden="true" />
                  {check.label} <span className="text-mhdp-muted small">— {check.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Shell>
  );
}

/* -------------------------------------------------------- Paramètres généraux */

export function SeoSettingsPage() {
  const settings = useSeoData(getSettingsSafe);
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [gsc, setGsc] = useState(null);

  useEffect(() => {
    if (settings.data && !form) {
      const { gscConfigured, ...values } = settings.data;
      setForm(values);
    }
  }, [settings.data]);

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    try {
      await updateSeoSettings(form);
      setFeedback({ tone: 'success', message: 'Paramètres SEO enregistrés.' });
      settings.reload();
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const connectGsc = async () => {
    try {
      const redirectUri = `${window.location.origin}/api/seo/gsc/callback`;
      const { url } = await getGscAuthUrl(redirectUri);
      window.location.href = url;
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const loadGsc = async () => {
    try {
      setGsc(await getGscStats());
    } catch (error) {
      setFeedback({ tone: 'danger', message: error.message });
    }
  };

  const textFields = [
    ['siteName', 'Nom du site'], ['siteUrl', 'URL principale'], ['defaultTitle', 'Titre SEO par défaut'],
    ['defaultDescription', 'Description SEO par défaut'], ['defaultKeywords', 'Mots-clés par défaut'],
    ['defaultOgImage', 'Image sociale par défaut'], ['defaultTwitterImage', 'Image Twitter par défaut'],
    ['logoUrl', 'Logo'], ['organizationName', 'Nom de l’organisation'], ['organizationEmail', 'Email de l’organisation'],
    ['organizationPhone', 'Téléphone de l’organisation'], ['organizationAddress', 'Adresse de l’organisation'],
    ['twitterHandle', 'Compte Twitter'], ['facebookPage', 'Page Facebook'],
    ['googleVerifyToken', 'Token de vérification Google'], ['gscClientId', 'Client ID Google OAuth'],
    ['gscClientSecret', 'Client Secret Google OAuth'], ['gscProperty', 'Propriété Search Console'],
  ];

  return (
    <Shell eyebrow="SEO" title="Paramètres généraux" description="Identité du site, indexation par défaut, réseaux sociaux et intégration Google Search Console.">
      {feedback && <AdminAlert tone={feedback.tone}>{feedback.message}</AdminAlert>}
      {form ? (
        <form className="admin-form-card" onSubmit={save}>
          <div className="admin-form-section">
            <h2>Identité et métadonnées</h2>
            {textFields.map(([key, label]) => (
              <FormField key={key} label={label} htmlFor={`seo-setting-${key}`}>
                <input
                  id={`seo-setting-${key}`}
                  className="form-control"
                  type={key === 'gscClientSecret' ? 'password' : 'text'}
                  value={form[key] || ''}
                  onChange={(e) => update(key, e.target.value)}
                  placeholder={key === 'gscClientSecret' && settings.data?.gscConfigured ? 'Laisser vide pour conserver le secret' : ''}
                />
              </FormField>
            ))}
            <FormField label="Description du site" htmlFor="seo-setting-site-description">
              <textarea id="seo-setting-site-description" className="form-control" rows={3} value={form.siteDescription || ''} onChange={(e) => update('siteDescription', e.target.value)} />
            </FormField>
            <div className="form-check mb-3">
              <input id="seo-setting-index" type="checkbox" className="form-check-input" checked={form.indexingEnabled !== false} onChange={(e) => update('indexingEnabled', e.target.checked)} />
              <label className="form-check-label" htmlFor="seo-setting-index">Autoriser l’indexation du site</label>
            </div>
            <button type="submit" className="btn btn-mhdp-primary">Enregistrer</button>
          </div>
        </form>
      ) : (
        <div className="admin-table-loading"><span className="spinner-border spinner-border-sm" /></div>
      )}

      <div className="admin-form-card mt-4">
        <div className="admin-form-section">
          <h2>Google Search Console</h2>
          <p className="small text-mhdp-muted">
            {settings.data?.gscConfigured
              ? 'Connexion OAuth configurée. Les données sont récupérées via l’API officielle.'
              : 'Renseignez le Client ID et le Client Secret, enregistrez, puis lancez la connexion OAuth.'}
          </p>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-mhdp-ghost" onClick={connectGsc}>Connecter Google</button>
            <button type="button" className="btn btn-mhdp-primary" onClick={loadGsc}>Charger les statistiques</button>
          </div>
          {gsc && (
            <div className="mt-3">
              {gsc.error && <AdminAlert tone="danger">{gsc.error}</AdminAlert>}
              {gsc.totals && (
                <div className="row g-3">
                  <div className="col-6 col-lg-3"><StatCard label="Clics" value={gsc.totals.clicks} icon="bi-mouse" tone="blue" /></div>
                  <div className="col-6 col-lg-3"><StatCard label="Impressions" value={gsc.totals.impressions} icon="bi-eye" tone="info" /></div>
                  <div className="col-6 col-lg-3"><StatCard label="CTR" value={`${(gsc.totals.ctr * 100).toFixed(1)} %`} icon="bi-percent" tone="green" /></div>
                  <div className="col-6 col-lg-3"><StatCard label="Position moyenne" value={gsc.totals.position.toFixed(1)} icon="bi-bar-chart" tone="gold" /></div>
                </div>
              )}
              {gsc.rows?.length > 0 && (
                <div className="table-responsive mt-3">
                  <table className="table admin-table">
                    <thead><tr><th>Page</th><th>Clics</th><th>Impressions</th><th>CTR</th><th>Position</th></tr></thead>
                    <tbody>
                      {gsc.rows.map((row) => (
                        <tr key={row.page}>
                          <td className="small text-break">{row.page}</td>
                          <td>{row.clicks}</td>
                          <td>{row.impressions}</td>
                          <td>{(row.ctr * 100).toFixed(1)} %</td>
                          <td>{row.position.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
