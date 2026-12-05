// Validation des modifications du profil administrateur.
import { ApiError } from '../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Valide le nom et l'email du profil. La photo est traitee par Multer. */
export function validateProfilePayload(body = {}) {
  const errors = [];
  const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (nom.length < 2 || nom.length > 100) {
    errors.push({ field: 'nom', message: 'Le nom doit contenir entre 2 et 100 caractères.' });
  }

  if (!email) {
    errors.push({ field: 'email', message: "L'adresse email est obligatoire." });
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    errors.push({ field: 'email', message: "L'adresse email est invalide." });
  }

  if (errors.length > 0) {
    throw ApiError.unprocessable('Profil invalide.', errors);
  }

  return { nom, email };
}

/** Valide un changement de mot de passe (ancien + nouveau). */
export function validatePasswordPayload(body = {}) {
  const errors = [];
  const ancien = typeof body.ancienMotDePasse === 'string' ? body.ancienMotDePasse : '';
  const nouveau = typeof body.nouveauMotDePasse === 'string' ? body.nouveauMotDePasse : '';

  if (!ancien) {
    errors.push({ field: 'ancienMotDePasse', message: "Le mot de passe actuel est obligatoire." });
  }

  if (nouveau.length < 4 || nouveau.length > 72) {
    errors.push({
      field: 'nouveauMotDePasse',
      message: 'Le nouveau mot de passe doit contenir entre 4 et 72 caractères.',
    });
  }

  if (ancien && nouveau && ancien === nouveau) {
    errors.push({
      field: 'nouveauMotDePasse',
      message: "Le nouveau mot de passe doit être différent de l'actuel.",
    });
  }

  if (errors.length > 0) {
    throw ApiError.unprocessable('Changement de mot de passe invalide.', errors);
  }

  return { ancien, nouveau };
}
