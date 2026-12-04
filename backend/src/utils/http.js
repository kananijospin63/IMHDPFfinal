// Helpers HTTP communs : erreur applicative, wrapper async, réponses homogènes.

export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message = 'Requête invalide.', details) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'Authentification requise.') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Accès refusé.') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Ressource introuvable.') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Conflit avec une ressource existante.', details) {
    return new ApiError(409, message, details);
  }

  static unprocessable(message = 'Données invalides.', details) {
    return new ApiError(422, message, details);
  }
}

/** Évite les try/catch répétitifs dans les contrôleurs. */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

/** Réponse JSON normalisée : { success, data, message }. */
export function sendSuccess(res, data = null, { status = 200, message = '', meta } = {}) {
  const payload = { success: true, data, message };
  if (meta) payload.meta = meta;
  return res.status(status).json(payload);
}
