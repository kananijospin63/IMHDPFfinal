// Validation partagée des entrées d'administration (identifiants, dates, statuts).
import { ApiError } from '../utils/http.js';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[0-9+\s().-]{6,40}$/;

/** Vérifie qu'un paramètre de route est un entier positif et le retourne. */
export function parseIdParam(value, label = 'Identifiant') {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed <= 0 || String(parsed) !== String(value).trim()) {
    throw ApiError.badRequest(`${label} invalide.`);
  }
  return parsed;
}

export function toTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** Valeur optionnelle : chaîne vide -> null. */
export function toOptionalString(value, maxLength) {
  const text = toTrimmedString(value);
  if (!text) return null;
  return maxLength ? text.slice(0, maxLength) : text;
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value) && value.length <= 150;
}

export function isValidPhone(value) {
  return PHONE_PATTERN.test(value);
}

/** Date au format `AAAA-MM-JJ` (colonne DATEONLY) ou null. */
export function toIsoDate(value, field, errors) {
  const text = toTrimmedString(value);
  if (!text) return null;
  if (!ISO_DATE_PATTERN.test(text)) {
    errors.push({ field, message: 'Date attendue au format AAAA-MM-JJ.' });
    return null;
  }
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    errors.push({ field, message: 'Date invalide.' });
    return null;
  }
  return text;
}

/** Convertit un booléen de formulaire (`true`, `on`, `1`). */
export function toBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'on', 'yes'].includes(String(value).toLowerCase());
}

/** Lève une 422 à partir d'une liste d'erreurs de champ. */
export function assertNoErrors(errors, message = 'Données invalides.') {
  if (errors.length > 0) throw ApiError.unprocessable(message, errors);
}

export function validateStatus(value, allowedValues, field, label, errors) {
  const text = toTrimmedString(value);
  if (!allowedValues.includes(text)) {
    errors.push({ field, message: `${label} inconnu.` });
    return null;
  }
  return text;
}

/** Contrôle qu'une date d'expiration n'est pas antérieure à la date d'émission. */
export function assertExpirationAfterEmission(dateEmission, dateExpiration, errors) {
  if (dateEmission && dateExpiration && dateExpiration < dateEmission) {
    errors.push({
      field: 'dateExpiration',
      message: 'La date d’expiration doit être postérieure à la date d’émission.',
    });
  }
}
