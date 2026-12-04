// Limiteur de débit générique (mémoire du processus).
// Utilisé pour les routes publiques sensibles (formulaire de contact).
import { ApiError } from '../utils/http.js';

export function createRateLimiter({
  windowMs = 10 * 60 * 1000,
  max = 5,
  message = 'Trop de requêtes. Veuillez réessayer plus tard.',
  keyGenerator = (req) => req.ip,
} = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const now = Date.now();

    if (hits.size > 5000) {
      for (const [key, entry] of hits) {
        if (now - entry.firstAt > windowMs) hits.delete(key);
      }
    }

    const key = keyGenerator(req);
    const entry = hits.get(key);

    if (!entry || now - entry.firstAt > windowMs) {
      hits.set(key, { count: 1, firstAt: now });
      return next();
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.firstAt + windowMs - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return next(new ApiError(429, message));
    }

    return next();
  };
}
