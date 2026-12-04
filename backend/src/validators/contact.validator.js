// Validation du formulaire de contact public.
import { ApiError } from '../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[0-9+\s().-]{6,40}$/;

export function validateContactPayload(body = {}) {
  const errors = [];
  const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const telephone = typeof body.telephone === 'string' ? body.telephone.trim() : '';
  const sujet = typeof body.sujet === 'string' ? body.sujet.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (nom.length < 2 || nom.length > 120) {
    errors.push({ field: 'nom', message: 'Le nom doit contenir entre 2 et 120 caractères.' });
  }

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (telephone && !PHONE_PATTERN.test(telephone)) {
    errors.push({ field: 'telephone', message: 'Le numéro de téléphone est invalide.' });
  }

  if (sujet.length > 180) {
    errors.push({ field: 'sujet', message: 'Le sujet ne peut pas dépasser 180 caractères.' });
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
