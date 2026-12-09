// Contrôleurs de diffusion de messages (administration).
import { ApiError, asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import { BROADCAST_AUDIENCE_VALUES } from '../../models/broadcastMessage.model.js';
import { ORGANIZATION } from '../../constants/organization.js';
import * as broadcastService from '../../services/admin/broadcast.service.js';
import { getMailStatus } from '../../services/mail.service.js';

export const getBroadcastSettings = asyncHandler(async (_req, res) =>
  sendSuccess(res, {
    audiences: broadcastService.AUDIENCE_LABEL,
    comptes: await broadcastService.countAudiences(),
    messagerie: getMailStatus(),
  })
);

export const listBroadcasts = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const { rows, count } = await broadcastService.listBroadcasts({ limit, offset });
  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getBroadcast = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const detail = await broadcastService.getBroadcast(id);
  if (!detail) {
    throw ApiError.notFound('Message de diffusion introuvable.');
  }
  return sendSuccess(res, detail);
});

export const sendBroadcast = asyncHandler(async (req, res) => {
  const objet = toTrimmedString(req.body.objet);
  const message = toTrimmedString(req.body.message);
  const audiences = Array.isArray(req.body.audiences) ? req.body.audiences : [];

  const invalid = audiences.filter((value) => !BROADCAST_AUDIENCE_VALUES.includes(value));
  if (invalid.length > 0) {
    throw ApiError.badRequest(
      'Audience inconnue.',
      invalid.map((value) => ({ field: 'audiences', message: `Audience « ${value} » inconnue.` }))
    );
  }

  if (!objet || objet.length < 3) {
    throw ApiError.badRequest(
      "L'objet du message est obligatoire (3 caractères minimum).",
      [{ field: 'objet', message: "L'objet doit contenir au moins 3 caractères." }]
    );
  }
  if (!message || message.length < 5) {
    throw ApiError.badRequest(
      'Le message est obligatoire (5 caractères minimum).',
      [{ field: 'message', message: 'Le message doit contenir au moins 5 caractères.' }]
    );
  }
  if (audiences.length === 0) {
    throw ApiError.badRequest(
      'Choisissez au moins une audience (abonnés, membres ou agents).',
      [{ field: 'audiences', message: 'Au moins une audience est requise.' }]
    );
  }

  const result = await broadcastService.sendBroadcast({
    objet,
    message,
    audiences,
    organization: ORGANIZATION,
  });

  const mode = result.configure
    ? `Message distribué à ${result.envoyes} destinataire(s).`
    : `Message consigné pour ${result.destinataires} destinataire(s) : aucun serveur SMTP n'est configuré, la distribution n'a pas été effectuée.`;

  return sendSuccess(res, result, { status: 201, message: mode });
});
