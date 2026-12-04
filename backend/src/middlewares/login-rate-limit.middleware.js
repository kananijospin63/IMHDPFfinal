// Limitation des tentatives de connexion (mémoire du processus).
// Suffisant pour une instance unique ; à remplacer par un stockage partagé (Redis)
// si l'API est déployée sur plusieurs instances.
import env from '../config/env.js';
import { ApiError } from '../utils/http.js';

const attempts = new Map();
const WINDOW_MS = env.security.loginWindowMinutes * 60 * 1000;
const MAX_ATTEMPTS = env.security.loginMaxAttempts;

function buildKey(req) {
  const email =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : 'inconnu';
  return `${req.ip}|${email}`;
}

function purgeExpired(now) {
  for (const [key, entry] of attempts) {
    if (now - entry.firstAt > WINDOW_MS) attempts.delete(key);
  }
}

export function loginRateLimit(req, _res, next) {
  const now = Date.now();
  if (attempts.size > 5000) purgeExpired(now);

  const key = buildKey(req);
  const entry = attempts.get(key);

  if (!entry) return next();

  if (now - entry.firstAt > WINDOW_MS) {
    attempts.delete(key);
    return next();
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((entry.firstAt + WINDOW_MS - now) / 1000)
    );
    _res.set('Retry-After', String(retryAfterSeconds));
    return next(
      new ApiError(429, 'Trop de tentatives de connexion. Veuillez réessayer plus tard.')
    );
  }

  return next();
}

export function registerLoginFailure(req) {
  const key = buildKey(req);
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
    return;
  }

  entry.count += 1;
}

export function clearLoginFailures(req) {
  attempts.delete(buildKey(req));
}
