// Contrôleurs d'administration des cartes (service et membres).
import { ApiError, asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import {
  validateCardCreationPayload,
  validateCardUpdatePayload,
  validateRevocationPayload,
} from '../../validators/card.validator.js';
import * as cardService from '../../services/admin/card.service.js';

/** Fabrique les contrôleurs d'un type de carte (`service` ou `membre`). */
function buildCardControllers(type) {
  const ownerField = type === 'membre' ? 'membreId' : 'agentId';

  return {
    list: asyncHandler(async (req, res) => {
      const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
      const statut = toTrimmedString(req.query.statut);
      const recherche = toTrimmedString(req.query.recherche);
      const titulaireId = toTrimmedString(req.query.titulaireId);
      let ownerId;
      if (titulaireId) {
        ownerId = Number.parseInt(titulaireId, 10);
        if (!Number.isInteger(ownerId) || ownerId <= 0) {
          throw ApiError.unprocessable('Filtre invalide.', [
            { field: 'titulaireId', message: 'Le titulaire doit être un identifiant valide.' },
          ]);
        }
      }

      const { rows, count } = await cardService.listCards(type, {
        page,
        limit,
        offset,
        statut: statut || undefined,
        recherche: recherche || undefined,
        titulaireId: ownerId,
      });

      return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
    }),

    get: asyncHandler(async (req, res) => {
      const id = parseIdParam(req.params.id);
      return sendSuccess(res, await cardService.getCard(type, id));
    }),

    create: asyncHandler(async (req, res) => {
      const payload = validateCardCreationPayload(req.body);

      const ownerId = Number.parseInt(req.body[ownerField] ?? req.body.titulaireId, 10);
      if (!Number.isInteger(ownerId) || ownerId <= 0) {
        throw ApiError.unprocessable('Carte invalide.', [
          {
            field: ownerField,
            message: type === 'membre' ? 'Le membre est obligatoire.' : "L'agent est obligatoire.",
          },
        ]);
      }

      const card = await cardService.createCard(type, { ownerId, ...payload }, req.admin.id);
      return sendSuccess(res, card, { status: 201, message: 'Carte émise et QR Code généré.' });
    }),

    update: asyncHandler(async (req, res) => {
      const id = parseIdParam(req.params.id);
      const payload = validateCardUpdatePayload(req.body);
      const card = await cardService.updateCard(type, id, payload, req.admin.id);

      return sendSuccess(res, card, { message: 'Carte mise à jour.' });
    }),

    revoke: asyncHandler(async (req, res) => {
      const id = parseIdParam(req.params.id);
      const { motifRevocation } = validateRevocationPayload(req.body);
      const card = await cardService.revokeCard(type, id, motifRevocation, req.admin.id);

      return sendSuccess(res, card, { message: 'Carte révoquée.' });
    }),

    remove: asyncHandler(async (req, res) => {
      const id = parseIdParam(req.params.id);
      await cardService.deleteCard(type, id, req.admin.id);
      return sendSuccess(res, { id }, { message: 'Carte supprimée.' });
    }),

    regenerateQr: asyncHandler(async (req, res) => {
      const id = parseIdParam(req.params.id);
      const card = await cardService.regenerateQrCode(type, id, req.admin.id);
      return sendSuccess(res, card, { message: 'QR Code régénéré.' });
    }),
  };
}

export const carteServiceControllers = buildCardControllers('service');
export const carteMembreControllers = buildCardControllers('membre');

/** Historique unifié des opérations sur les cartes. */
export const listHistorique = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 15 });
  const type = toTrimmedString(req.query.type);
  const action = toTrimmedString(req.query.action);

  const { rows, count } = await cardService.listHistorique({
    page,
    limit,
    offset,
    type: type || undefined,
    action: action || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

/**
 * Supprime l'historique des cartes.
 * `?type=service|membre|tous` restreint la suppression (defaut : tous).
 */
export const clearHistorique = asyncHandler(async (req, res) => {
  const type = toTrimmedString(req.query.type) || 'tous';

  if (!['service', 'membre', 'tous'].includes(type)) {
    throw ApiError.unprocessable('Type de carte inconnu.', [
      { field: 'type', message: 'Valeurs acceptees : service, membre, tous.' },
    ]);
  }

  const { supprimees } = await cardService.clearHistorique({ type });

  return sendSuccess(
    res,
    { supprimees },
    { message: `${supprimees} entree(s) d'historique supprimee(s).` }
  );
});
