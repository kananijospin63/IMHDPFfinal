// Validation des publications côté administration.
import { PUBLICATION_STATUS_VALUES, PUBLICATION_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/http.js';
import { htmlToPlainText, sanitizePublicationHtml } from '../utils/sanitizeHtml.js';
import { assertNoErrors, toOptionalString, toTrimmedString } from './common.validator.js';

const MAX_TITRE = 200;
const MAX_RESUME = 600;
const MAX_CATEGORIE = 80;
const MAX_CONTENU = 200000;

/**
 * Valide et normalise la charge utile d'une publication.
 * `partial` permet de valider une mise à jour partielle (PATCH).
 */
export function validatePublicationPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  const titre = toTrimmedString(body.titre);
  if (!partial || body.titre !== undefined) {
    if (titre.length < 3 || titre.length > MAX_TITRE) {
      errors.push({ field: 'titre', message: `Le titre doit contenir entre 3 et ${MAX_TITRE} caractères.` });
    } else {
      data.titre = titre;
    }
  }

  // Le contenu peut contenir du HTML de mise en forme : il est assaini ici, une
  // fois pour toutes, puis stocke propre. Le minimum de caractères porte sur le
  // texte visible, pas sur les balises.
  if (!partial || body.contenu !== undefined) {
    const brut = typeof body.contenu === 'string' ? body.contenu : '';
    const contenu = sanitizePublicationHtml(brut);
    const texte = htmlToPlainText(contenu);

    if (texte.length < 20) {
      errors.push({ field: 'contenu', message: 'Le contenu doit contenir au moins 20 caractères.' });
    } else if (contenu.length > MAX_CONTENU) {
      errors.push({ field: 'contenu', message: 'Le contenu est trop long.' });
    } else {
      data.contenu = contenu;
    }
  }

  if (!partial || body.resume !== undefined) {
    const resume = toOptionalString(body.resume);
    if (resume && resume.length > MAX_RESUME) {
      errors.push({ field: 'resume', message: `Le résumé ne peut pas dépasser ${MAX_RESUME} caractères.` });
    } else {
      data.resume = resume;
    }
  }

  if (!partial || body.categorie !== undefined) {
    const categorie = toTrimmedString(body.categorie) || 'actualite';
    if (categorie.length > MAX_CATEGORIE) {
      errors.push({ field: 'categorie', message: 'Catégorie trop longue.' });
    } else {
      data.categorie = categorie.toLowerCase();
    }
  }

  // Opacite de l'image de fond du contenu (0-100).
  if (body.imageFondOpacite !== undefined && body.imageFondOpacite !== '') {
    const opacite = Number(body.imageFondOpacite);
    if (!Number.isInteger(opacite) || opacite < 0 || opacite > 100) {
      errors.push({
        field: 'imageFondOpacite',
        message: 'L’opacité doit être un nombre entier entre 0 et 100.',
      });
    } else {
      data.imageFondOpacite = opacite;
    }
  }

  if (!partial || body.statut !== undefined) {
    const statut = toTrimmedString(body.statut) || PUBLICATION_STATUS.BROUILLON;
    if (!PUBLICATION_STATUS_VALUES.includes(statut)) {
      errors.push({ field: 'statut', message: 'Statut inconnu.' });
    } else {
      data.statut = statut;
    }
  }

  assertNoErrors(errors, 'Publication invalide.');
  return data;
}

/** Contrôle le format d'une date de publication saisie (facultative). */
export function normalizeDatePublication(value) {
  const text = toTrimmedString(value);
  if (!text) return null;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) {
    throw ApiError.unprocessable('Publication invalide.', [
      { field: 'datePublication', message: 'Date de publication invalide.' },
    ]);
  }
  return date;
}
