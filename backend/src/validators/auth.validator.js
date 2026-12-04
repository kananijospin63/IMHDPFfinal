// Validation des entrées du module d'authentification (sans dépendance externe).
import { ApiError } from '../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLoginPayload(body = {}) {
  const errors = [];
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'Le mot de passe est obligatoire.' });
  } else if (password.length > 200) {
    errors.push({ field: 'password', message: 'Le mot de passe est trop long.' });
  }

  if (errors.length > 0) {
    throw ApiError.unprocessable('Données invalides.', errors);
  }

  return { email, password };
}
