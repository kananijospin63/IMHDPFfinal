// Logique métier de l'authentification administrateur.
import bcrypt from 'bcrypt';
import env from '../config/env.js';
import { AdminUser } from '../models/index.js';
import { ApiError } from '../utils/http.js';
import { signAccessToken } from '../utils/jwt.util.js';

// Hash factice : garantit un temps de réponse comparable quand l'email est inconnu,
// ce qui évite de révéler l'existence d'un compte.
const DUMMY_HASH = '$2b$12$8h4p4WOhSlyCcwlsS4zoZeVqOsG.3kXQHM367gm5Dv9ILs.f3uewG';

const INVALID_CREDENTIALS = 'Email ou mot de passe incorrect.';

export async function login(email, password) {
  const admin = await AdminUser.findOne({ where: { email } });

  if (!admin) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }

  const passwordMatches = await bcrypt.compare(password, admin.motDePasse);
  if (!passwordMatches) {
    throw ApiError.unauthorized(INVALID_CREDENTIALS);
  }

  if (!admin.actif) {
    throw ApiError.forbidden('Ce compte administrateur est désactivé.');
  }

  await admin.update({ derniereConnexion: new Date() });

  return {
    token: signAccessToken(admin),
    expiresIn: env.jwt.expiresIn,
    admin: admin.toJSON(),
  };
}

export async function getProfile(adminId) {
  const admin = await AdminUser.findByPk(adminId);
  if (!admin || !admin.actif) {
    throw ApiError.unauthorized('Compte introuvable ou désactivé.');
  }
  return admin.toJSON();
}
