// Contrôleurs d'administration des membres.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import { validateMembrePayload } from '../../validators/person.validator.js';
import { publicUploadUrl } from '../../middlewares/upload.middleware.js';
import * as membreService from '../../services/admin/membre.service.js';

export const listMembres = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const recherche = toTrimmedString(req.query.recherche);
  const statut = toTrimmedString(req.query.statut);

  const { rows, count } = await membreService.listMembres({
    page,
    limit,
    offset,
    recherche: recherche || undefined,
    statut: statut || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getMembre = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await membreService.getMembreById(id));
});

export const createMembre = asyncHandler(async (req, res) => {
  const payload = validateMembrePayload(req.body);
  payload.photo = publicUploadUrl(req.file);

  const membre = await membreService.createMembre(payload);
  return sendSuccess(res, membre, { status: 201, message: 'Membre créé.' });
});

export const updateMembre = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const payload = validateMembrePayload(req.body);

  const uploaded = publicUploadUrl(req.file);
  if (uploaded) {
    payload.photo = uploaded;
  } else if (req.body.supprimerPhoto === 'true') {
    payload.photo = null;
  }

  const membre = await membreService.updateMembre(id, payload);
  return sendSuccess(res, membre, { message: 'Membre mis à jour.' });
});

export const deleteMembre = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await membreService.deleteMembre(id);
  return sendSuccess(res, { id }, { message: 'Membre supprimé.' });
});
