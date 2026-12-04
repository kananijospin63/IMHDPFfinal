// Signature et vérification des jetons JWT administrateur.
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Jeton d'accès court : sujet = id admin, rôle embarqué pour les contrôles rapides.
 * Le rôle reste revérifié en base à chaque requête (voir auth.middleware.js).
 */
export function signAccessToken(admin) {
  return jwt.sign({ role: admin.role, email: admin.email }, env.jwt.secret, {
    subject: String(admin.id),
    expiresIn: env.jwt.expiresIn,
    issuer: env.jwt.issuer,
  });
}

/** Lève une erreur si le jeton est expiré, mal signé ou d'un autre émetteur. */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.secret, { issuer: env.jwt.issuer });
}
