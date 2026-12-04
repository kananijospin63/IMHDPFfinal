// Contrôleurs d'administration des messages de contact.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import * as messageService from '../../services/admin/message.service.js';

export const listMessages = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const statut = toTrimmedString(req.query.statut);
  const recherche = toTrimmedString(req.query.recherche);

  const { rows, count } = await messageService.listMessages({
    page,
    limit,
    offset,
    statut: statut || undefined,
    recherche: recherche || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

/** Le détail marque automatiquement le message comme lu (sauf s'il est archivé). */
export const getMessage = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await messageService.markAsRead(id));
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const statut = toTrimmedString(req.body.statut);
  const message = await messageService.updateMessageStatus(id, statut);

  return sendSuccess(res, message, { message: 'Statut du message mis à jour.' });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await messageService.deleteMessage(id);
  return sendSuccess(res, { id }, { message: 'Message supprimé.' });
});
