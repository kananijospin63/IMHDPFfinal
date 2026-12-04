// Vérification d'une carte depuis l'administration (saisie manuelle du numéro ou du jeton).
import { Op } from 'sequelize';
import { ApiError, asyncHandler, sendSuccess } from '../../utils/http.js';
import { CarteMembre, CarteService } from '../../models/index.js';
import { resolveEffectiveStatus, serializeCard, CARD_KINDS } from '../../services/admin/card.service.js';
import { isValidCardToken } from '../../utils/qrcode.util.js';
import { toTrimmedString } from '../../validators/common.validator.js';
import { logCardAction } from '../../utils/history.util.js';
import { CARD_ACTIONS } from '../../constants/roles.js';

/**
 * Recherche une carte par numéro ou par jeton, quel que soit son type.
 * Contrairement à la vérification publique, toutes les informations utiles à
 * l'administration sont renvoyées (dates, statut réel, historique récent).
 */
export const verifyCard = asyncHandler(async (req, res) => {
  const valeur = toTrimmedString(req.body.valeur ?? req.body.token ?? req.body.numeroCarte);

  if (valeur.length < 4) {
    throw ApiError.unprocessable('Recherche invalide.', [
      { field: 'valeur', message: 'Saisissez un numéro de carte ou un lien de vérification.' },
    ]);
  }

  const token = isValidCardToken(valeur) ? valeur : null;
  const where = token ? { token } : { numeroCarte: { [Op.iLike]: valeur } };

  let type = 'service';
  let card = await CarteService.findOne({
    where,
    include: [{ model: CARD_KINDS.service.ownerModel, as: 'agent' }],
  });

  if (!card) {
    type = 'membre';
    card = await CarteMembre.findOne({
      where,
      include: [{ model: CARD_KINDS.membre.ownerModel, as: 'membre' }],
    });
  }

  if (!card) {
    throw ApiError.notFound('Aucune carte MHDP ne correspond à cette recherche.');
  }

  // Trace de la vérification effectuée depuis l'administration.
  await logCardAction({
    type,
    cardId: card.id,
    adminUserId: req.admin.id,
    action: CARD_ACTIONS.VERIFICATION,
    ancienStatut: card.statut,
    nouveauStatut: card.statut,
    commentaire: 'Vérification manuelle depuis l’administration.',
  });

  const kind = CARD_KINDS[type];
  const serialized = serializeCard(card, kind);

  return sendSuccess(res, {
    ...serialized,
    type,
    valide: resolveEffectiveStatus(card) === 'active',
  });
});
