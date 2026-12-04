// Gestion centralisée des erreurs : aucune fuite d’information sensible.
import multer from 'multer';
import {
  BaseError as SequelizeBaseError,
  UniqueConstraintError,
  ValidationError as SequelizeValidationError,
  ForeignKeyConstraintError,
} from 'sequelize';
import env from '../config/env.js';
import { ApiError } from '../utils/http.js';

/** Route inconnue -> 404 structuré. */
export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
}

function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof SequelizeValidationError) {
    const details = error.errors.map((item) => ({
      field: item.path,
      message: item.message,
    }));

    // Sequelize valide l'unicité avant la contrainte SQL : on conserve le code 409
    // pour que le client distingue un doublon d'une erreur de saisie.
    const uniqueFailures = error.errors.filter((item) =>
      String(item.message).toLowerCase().includes('must be unique')
    );

    if (uniqueFailures.length > 0 && uniqueFailures.length === error.errors.length) {
      return ApiError.conflict(
        'Cette valeur existe déjà.',
        uniqueFailures.map((item) => ({
          field: item.path,
          message: `Cette valeur de « ${item.path} » est déjà utilisée.`,
        }))
      );
    }

    return new ApiError(422, 'Données invalides.', details);
  }

  if (error instanceof UniqueConstraintError) {
    const details = error.errors.map((item) => ({
      field: item.path,
      message: `${item.path} déjà utilisé.`,
    }));
    return ApiError.conflict('Cette valeur existe déjà.', details);
  }

  if (error instanceof ForeignKeyConstraintError) {
    return ApiError.conflict('Opération impossible : ressource liée à d’autres données.');
  }

  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? `Fichier trop volumineux (maximum ${env.upload.maxSizeMb} Mo).`
        : 'Téléversement invalide.';
    return new ApiError(422, message);
  }

  if (error instanceof SequelizeBaseError) {
    return new ApiError(500, 'Erreur base de données.');
  }

  // Corps de requête trop volumineux (`express.json({ limit: '1mb' })`).
  // Sans ce cas, la réponse serait une 500 avec trace technique.
  if (error.type === 'entity.too.large' || error.status === 413) {
    return new ApiError(413, 'Requête trop volumineuse.');
  }

  if (error.type === 'entity.parse.failed') {
    return ApiError.badRequest('Corps de requête JSON invalide.');
  }

  return new ApiError(500, 'Erreur interne du serveur.');
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, _next) {
  const normalized = normalizeError(error);

  if (normalized.statusCode >= 500) {
    console.error('[api] erreur non gérée :', error);
  }

  const body = {
    success: false,
    data: null,
    message: normalized.message,
  };

  if (normalized.details) body.errors = normalized.details;
  if (!env.isProduction && normalized.statusCode >= 500) {
    body.stack = error.stack;
  }

  return res.status(normalized.statusCode).json(body);
}
