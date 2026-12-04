// Contrôleurs d'administration des commentaires.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import * as commentService from '../../services/admin/comment.service.js';

export const listCommentaires = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const statut = toTrimmedString(req.query.statut);
  const recherche = toTrimmedString(req.query.recherche);

  const { rows, count } = await commentService.listCommentaires({
    page,
    limit,
    offset,
    statut: statut || undefined,
    recherche: recherche || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const updateCommentaireStatus = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const statut = toTrimmedString(req.body.statut);
  const commentaire = await commentService.updateCommentaireStatus(id, statut);

  return sendSuccess(res, commentaire, { message: 'Statut du commentaire mis à jour.' });
});

export const deleteCommentaire = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await commentService.deleteCommentaire(id);
  return sendSuccess(res, { id }, { message: 'Commentaire supprimé.' });
});
