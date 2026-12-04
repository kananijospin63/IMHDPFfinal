// Validation des commentaires publics.
import { ApiError } from '../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valide et normalise un commentaire envoyé depuis le site public.
 * Seuls l'email et le texte sont demandés : le nom affiché est déduit de
 * l'adresse email (partie locale) quand il n'est pas fourni.
 * Aucun HTML n'est accepté : le contenu est stocké en texte brut.
 */
export function validateCommentPayload(body = {}) {
  const errors = [];
  const nomSaisi = typeof body.nom === 'string' ? body.nom.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const contenu = typeof body.contenu === 'string' ? body.contenu.trim() : '';

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (nomSaisi && (nomSaisi.length < 2 || nomSaisi.length > 120)) {
    errors.push({ field: 'nom', message: 'Le nom doit contenir entre 2 et 120 caractères.' });
  }

  if (contenu.length < 2 || contenu.length > 1500) {
    errors.push({
      field: 'contenu',
      message: 'Le commentaire doit contenir entre 2 et 1500 caractères.',
    });
  }

  if (errors.length > 0) {
    throw ApiError.unprocessable('Commentaire invalide.', errors);
  }

  // Nom affiché : celui fourni, sinon la partie locale de l'email.
  const nom = nomSaisi || email.split('@')[0].slice(0, 120) || 'Visiteur';

  return { nom, email, contenu };
}
