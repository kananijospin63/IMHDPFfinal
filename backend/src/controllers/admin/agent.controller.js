// Contrôleurs d'administration des agents.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import { validateAgentPayload } from '../../validators/person.validator.js';
import { publicUploadUrl } from '../../middlewares/upload.middleware.js';
import * as agentService from '../../services/admin/agent.service.js';

export const listAgents = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const recherche = toTrimmedString(req.query.recherche);
  const statut = toTrimmedString(req.query.statut);

  const { rows, count } = await agentService.listAgents({
    page,
    limit,
    offset,
    recherche: recherche || undefined,
    statut: statut || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getAgent = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await agentService.getAgentById(id));
});

export const createAgent = asyncHandler(async (req, res) => {
  const payload = validateAgentPayload(req.body);
  payload.photo = publicUploadUrl(req.file);

  const agent = await agentService.createAgent(payload);
  return sendSuccess(res, agent, { status: 201, message: 'Agent créé.' });
});

export const updateAgent = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const payload = validateAgentPayload(req.body);

  const uploaded = publicUploadUrl(req.file);
  if (uploaded) {
    payload.photo = uploaded;
  } else if (req.body.supprimerPhoto === 'true') {
    payload.photo = null;
  }

  const agent = await agentService.updateAgent(id, payload);
  return sendSuccess(res, agent, { message: 'Agent mis à jour.' });
});

export const deleteAgent = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await agentService.deleteAgent(id);
  return sendSuccess(res, { id }, { message: 'Agent supprimé.' });
});
