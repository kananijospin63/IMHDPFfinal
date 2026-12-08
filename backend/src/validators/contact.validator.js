// Validation du formulaire de contact public.
import { ApiError } from '../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Lettres accentuées incluses ; espaces, apostrophes et tirets uniquement
// entre deux mots. Aucun chiffre ni symbole n'est toléré.
const LETTERS_PATTERN = /^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u;
// Chiffres uniquement, avec « + » accepté en premier caractère.
const PHONE_PATTERN = /^\+?\d{6,29}$/;

export function validateContactPayload(body = {}) {
  const errors = [];
  const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const telephone = typeof body.telephone === 'string' ? body.telephone.trim() : '';
  const sujet = typeof body.sujet === 'string' ? body.sujet.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (nom.length < 5 || nom.length > 30) {
    errors.push({ field: 'nom', message: 'Le nom complet doit contenir entre 5 et 30 caractères.' });
  } else if (!LETTERS_PATTERN.test(nom)) {
    errors.push({ field: 'nom', message: 'Le nom complet ne doit contenir que des lettres.' });
  }

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (telephone && !PHONE_PATTERN.test(telephone)) {
    errors.push({ field: 'telephone', message: 'Le numéro de téléphone est invalide.' });
  }

  if (sujet && (sujet.length > 30 || !LETTERS_PATTERN.test(sujet))) {
    errors.push({
      field: 'sujet',
      message: 'Le sujet ne doit contenir que des lettres (30 caractères maximum).',
    });
  }

  if (message.length < 10 || message.length > 5000) {
    errors.push({
      field: 'message',
      message: 'Le message doit contenir entre 10 et 5000 caractères.',
    });
  }

  if (errors.length > 0) {
    throw ApiError.unprocessable('Formulaire invalide.', errors);
  }

  return { nom, email, telephone: telephone || null, sujet: sujet || null, message };
}
