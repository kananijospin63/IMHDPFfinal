// Validation des comptes administrateurs (gestion des utilisateurs).
import { ApiError } from '../utils/http.js';
import { ADMIN_ROLE_VALUES } from '../constants/roles.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

function readText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** Contrôles communs au nom, à l'email et au rôle. */
function validateIdentity(body, errors) {
  const nom = readText(body.nom);
  const email = readText(body.email).toLowerCase();
  const role = readText(body.role);

  if (nom.length < 2 || nom.length > 100) {
    errors.push({ field: 'nom', message: 'Le nom doit contenir entre 2 et 100 caractères.' });
  }

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (!ADMIN_ROLE_VALUES.includes(role)) {
    errors.push({ field: 'role', message: 'Rôle inconnu.' });
  }

  return { nom, email, role };
}

function validatePassword(value, errors, field = 'motDePasse') {
  const motDePasse = typeof value === 'string' ? value : '';

  if (motDePasse.length < PASSWORD_MIN || motDePasse.length > PASSWORD_MAX) {
    errors.push({
      field,
      message: `Le mot de passe doit contenir entre ${PASSWORD_MIN} et ${PASSWORD_MAX} caractères.`,
    });
  }

  return motDePasse;
}

/** Création : nom, email, rôle et mot de passe initial obligatoires. */
export function validateUserCreatePayload(body = {}) {
  const errors = [];
  const identity = validateIdentity(body, errors);
  const motDePasse = validatePassword(body.motDePasse, errors);

  if (errors.length > 0) {
    throw ApiError.unprocessable('Utilisateur invalide.', errors);
  }

  return { ...identity, motDePasse };
}

/** Modification : nom, email et rôle. Le mot de passe a son propre endpoint. */
export function validateUserUpdatePayload(body = {}) {
  const errors = [];
  const identity = validateIdentity(body, errors);

  if (errors.length > 0) {
    throw ApiError.unprocessable('Utilisateur invalide.', errors);
  }

  return identity;
}

/** Réinitialisation du mot de passe par un super administrateur. */
export function validateUserPasswordPayload(body = {}) {
  const errors = [];
  const motDePasse = validatePassword(body.motDePasse, errors);

  if (errors.length > 0) {
    throw ApiError.unprocessable('Mot de passe invalide.', errors);
  }

  return { motDePasse };
}
