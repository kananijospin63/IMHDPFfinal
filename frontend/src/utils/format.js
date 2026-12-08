// Formatage des données affichées.

// Locale de rendu des dates selon la langue du site : le mois doit suivre la
// langue choisie (« décembre » en français, « December » en anglais).
export const DATE_LOCALES = { fr: 'fr-FR', en: 'en-GB' };

export function formatDate(value, options = {}, lang = 'fr') {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(DATE_LOCALES[lang] || 'fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
}

export function truncate(text, maxLength = 160) {
  if (!text) return '';
  const clean = String(text).trim().replace(/\s+/g, ' ');
  return clean.length > maxLength ? `${clean.slice(0, maxLength).trimEnd()}…` : clean;
}

export function initials(nom, prenom) {
  return `${prenom?.[0] || ''}${nom?.[0] || ''}`.toUpperCase() || 'MH';
}

/** Découpe un texte brut en paragraphes (aucun HTML interprété). */
export function toParagraphs(text) {
  if (!text) return [];
  return String(text)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
