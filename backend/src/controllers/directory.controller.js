// Contrôleurs de l'annuaire public.
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import * as directoryService from '../services/directory.service.js';

export const listAgents = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 12 });
  const { rows, count } = await directoryService.listActiveAgents({ limit, offset });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const listMembres = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 12 });
  const { rows, count } = await directoryService.listActiveMembres({ limit, offset });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});
