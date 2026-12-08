// Analyse SEO côté formulaire : score immédiat et recommandations.
// Le serveur applique les mêmes contrôles lors de l'analyse détaillée.

export const EMPTY_SEO = {
  metaTitle: '',
  metaDescription: '',
  focusKeyword: '',
  secondaryKeywords: '',
  canonicalUrl: '',
  indexable: true,
  followLinks: true,
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterCard: 'summary_large_image',
  twitterTitle: '',
  twitterDescription: '',
  twitterImage: '',
  schemaType: 'NewsArticle',
};

export function analyzeSeoForm({ titre = '', resume = '', contenu = '', seo = EMPTY_SEO }) {
  const checks = [];
  const add = (key, label, ok, detail, points) =>
    checks.push({ key, label, ok: Boolean(ok), detail, points });

  const title = String(seo.metaTitle || titre || '').trim();
  const description = String(seo.metaDescription || resume || '').trim();
  const html = String(contenu || '');
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const keyword = String(seo.focusKeyword || '').trim().toLowerCase();
  const images = html.match(/<img\b[^>]*>/gi) || [];
  const withoutAlt = images.filter((tag) => !/\balt\s*=\s*["'][^"']+["']/i.test(tag)).length;
  const internalLinks = (html.match(/href\s*=\s*["']\/(?!\/)/gi) || []).length;
  const h1 = (html.match(/<h1\b/gi) || []).length;
  const others = (html.match(/<h[23]\b/gi) || []).length;

  add('title', 'Titre SEO (30–60 caractères)', title.length >= 30 && title.length <= 60, `${title.length} caractères`, 15);
  add('description', 'Meta description (70–160)', description.length >= 70 && description.length <= 160, `${description.length} caractères`, 15);
  add('keyword', 'Mot-clé dans le titre', Boolean(keyword) && title.toLowerCase().includes(keyword), keyword || 'Non renseigné', 15);
  add('keywordContent', 'Mot-clé dans le contenu', Boolean(keyword) && text.toLowerCase().includes(keyword), keyword || 'Non renseigné', 10);
  add('headings', 'Titres H1, H2 ou H3', h1 >= 1 && others >= 1, `H1: ${h1}, H2/H3: ${others}`, 10);
  add('images', 'Images avec ALT', images.length === 0 || withoutAlt === 0, `${withoutAlt} sans ALT`, 10);
  add('links', 'Liens internes', internalLinks > 0, `${internalLinks} lien(s)`, 10);
  add('canonical', 'URL canonique', Boolean(seo.canonicalUrl), seo.canonicalUrl || 'Non définie', 5);
  add('og', 'Titre et image Open Graph', Boolean(seo.ogTitle && seo.ogImage), seo.ogTitle ? 'Configuré' : 'Incomplet', 5);
  add('length', 'Contenu d’au moins 300 caractères', text.length >= 300, `${text.length} caractères`, 5);

  const score = checks.reduce((total, check) => total + (check.ok ? check.points : 0), 0);
  return {
    score,
    checks,
    recommendations: checks.filter((check) => !check.ok).map((check) => `${check.label} — ${check.detail}`),
  };
}
