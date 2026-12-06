// Contrôleurs de gestion des comptes administrateurs.
import { ApiError, asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import {
  validateUserCreatePayload,
  validateUserPasswordPayload,
  validateUserUpdatePayload,
} from '../../validators/user.validator.js';
import * as userService from '../../services/admin/user.service.js';

/** `?actif=true|false` (ou booleen JSON) : absent = pas de filtre. */
function parseActif(value) {
  if (typeof value === 'boolean') return value;
  const brut = toTrimmedString(value);
  if (brut === 'true') return true;
  if (brut === 'false') return false;
  return undefined;
}

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20 });

  const { rows, count } = await userService.listUsers({
    limit,
    offset,
    recherche: toTrimmedString(req.query.recherche) || undefined,
    role: toTrimmedString(req.query.role) || undefined,
    actif: parseActif(req.query.actif),
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getUser = asyncHandler(async (req, res) =>
  sendSuccess(res, await userService.getUserById(parseIdParam(req.params.id)))
);

export const createUser = asyncHandler(async (req, res) => {
  const payload = validateUserCreatePayload(req.body);
  const user = await userService.createUser(payload);
  return sendSuccess(res, user, { status: 201, message: 'Compte créé.' });
});

export const updateUser = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const payload = validateUserUpdatePayload(req.body);
  const user = await userService.updateUser(id, payload);
  return sendSuccess(res, user, { message: 'Compte mis à jour.' });
});

export const setUserStatus = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const actif = parseActif(req.body?.actif);

  if (actif === undefined) {
    throw ApiError.unprocessable('Statut invalide.', [
      { field: 'actif', message: 'Valeur attendue : true ou false.' },
    ]);
  }

  const user = await userService.setUserStatus(id, actif, req.admin.id);
  return sendSuccess(res, user, {
    message: actif ? 'Compte activé.' : 'Compte désactivé.',
  });
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const { motDePasse } = validateUserPasswordPayload(req.body);
  await userService.resetPassword(id, motDePasse);
  return sendSuccess(res, { id }, { message: 'Mot de passe réinitialisé.' });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await userService.deleteUser(id, req.admin.id);
  return sendSuccess(res, { id }, { message: 'Compte supprimé.' });
});
