// Vérification du jeton JWT et chargement de l'administrateur courant.
import { AdminUser } from '../models/index.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { verifyAccessToken } from '../utils/jwt.util.js';

/**
 * Exige un en-tête `Authorization: Bearer <token>` valide.
 * Le compte est rechargé en base à chaque requête : une désactivation ou un
 * changement de rôle est donc immédiatement pris en compte.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized("Jeton d'authentification manquant.");
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized('Session expirée ou invalide. Veuillez vous reconnecter.');
  }

  const admin = await AdminUser.findByPk(payload.sub);
  if (!admin) {
    throw ApiError.unauthorized('Compte introuvable.');
  }
  if (!admin.actif) {
    throw ApiError.forbidden('Ce compte administrateur est désactivé.');
  }

  req.admin = admin;
  return next();
});

/** Contrôle de rôle : à utiliser après `authenticate`. */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.admin) {
      return next(ApiError.unauthorized('Authentification requise.'));
    }
    if (!roles.includes(req.admin.role)) {
      return next(ApiError.forbidden("Vous n'avez pas les droits nécessaires."));
    }
    return next();
  };
}
