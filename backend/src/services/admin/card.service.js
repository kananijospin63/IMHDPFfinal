// Service commun aux cartes de service et aux cartes de membres.
// Les deux entités partagent la même structure : seul le titulaire et le préfixe changent.
import { Op } from 'sequelize';
import { Agent, CarteMembre, CarteService, HistoriqueCarte, HistoriqueCarteMembre, Membre } from '../../models/index.js';
import { CARD_ACTIONS, CARD_STATUS } from '../../constants/roles.js';
import { ApiError } from '../../utils/http.js';
import { buildNextCardNumber } from '../../utils/card-number.util.js';
import { generateCardQrCode, generateCardToken, removeCardQrCode } from '../../utils/qrcode.util.js';
import { logCardAction, normalizeHistoriqueEntry } from '../../utils/history.util.js';

/**
 * Configuration des deux types de cartes.
 * `ownerKey` = clé étrangère côté carte, `ownerModel` = modèle du titulaire.
 */
export const CARD_KINDS = {
  service: {
    type: 'service',
    prefix: 'CS',
    cardModel: CarteService,
    ownerModel: Agent,
    ownerForeignKey: 'agentId',
    ownerAlias: 'agent',
    historyModel: HistoriqueCarte,
    historyForeignKey: 'carteServiceId',
    ownerAttributes: ['id', 'matricule', 'nom', 'prenom', 'fonction', 'service', 'photo', 'statut'],
  },
  membre: {
    type: 'membre',
    prefix: 'CM',
    cardModel: CarteMembre,
    ownerModel: Membre,
    ownerForeignKey: 'membreId',
    ownerAlias: 'membre',
    historyModel: HistoriqueCarteMembre,
    historyForeignKey: 'carteMembreId',
    ownerAttributes: [
      'id',
      'matricule',
      'nom',
      'prenom',
      'qualite',
      'photo',
      'dateAdhesion',
      'statut',
    ],
  },
};

function resolveKind(type) {
  const kind = CARD_KINDS[type];
  if (!kind) throw ApiError.badRequest('Type de carte inconnu.');
  return kind;
}

function ownerInclude(kind) {
  return {
    model: kind.ownerModel,
    as: kind.ownerAlias,
    attributes: kind.ownerAttributes,
  };
}

/** Statut effectif : une carte active mais échue est affichée comme expirée. */
export function resolveEffectiveStatus(card) {
  const today = new Date().toISOString().slice(0, 10);
  if (card.statut === CARD_STATUS.ACTIVE && card.dateExpiration && card.dateExpiration < today) {
    return CARD_STATUS.EXPIREE;
  }
  return card.statut;
}

export function serializeCard(card, kind) {
  const owner = card[kind.ownerAlias];

  return {
    id: card.id,
    numeroCarte: card.numeroCarte,
    token: card.token,
    dateEmission: card.dateEmission,
    dateExpiration: card.dateExpiration,
    statut: card.statut,
    statutEffectif: resolveEffectiveStatus(card),
    motifRevocation: card.motifRevocation,
    qrCodePath: card.qrCodePath,
    createdAt: card.createdAt,
    updatedAt: card.updatedAt,
    titulaire: owner
      ? {
          id: owner.id,
          matricule: owner.matricule,
          nom: owner.nom,
          prenom: owner.prenom,
          fonction: owner.fonction || owner.qualite || null,
          qualite: owner.qualite || null,
          service: owner.service || null,
          photo: owner.photo || null,
          dateAdhesion: owner.dateAdhesion || null,
          statut: owner.statut,
        }
      : null,
  };
}

export async function listCards(type, { page, limit, offset, statut, recherche, titulaireId } = {}) {
  const kind = resolveKind(type);

  const where = {};
  if (statut === CARD_STATUS.EXPIREE) {
    where.dateExpiration = { [Op.lt]: new Date().toISOString().slice(0, 10) };
    where.statut = CARD_STATUS.ACTIVE;
  } else if (statut) {
    where.statut = statut;
  }

  // Filtre par titulaire : appliqué en base pour que la pagination reste exacte.
  if (titulaireId) {
    where[kind.ownerForeignKey] = titulaireId;
  }

  // La recherche porte sur le titulaire : elle nécessite une jointure filtrante.
  const ownerWhere = recherche
    ? {
        [Op.or]: [
          { nom: { [Op.iLike]: `%${recherche}%` } },
          { prenom: { [Op.iLike]: `%${recherche}%` } },
          { matricule: { [Op.iLike]: `%${recherche}%` } },
        ],
      }
    : undefined;

  const { rows, count } = await kind.cardModel.findAndCountAll({
    where,
    include: [{ ...ownerInclude(kind), where: ownerWhere, required: Boolean(ownerWhere) }],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  return { rows: rows.map((card) => serializeCard(card, kind)), count };
}

export async function getCard(type, id) {
  const kind = resolveKind(type);

  const card = await kind.cardModel.findByPk(id, {
    include: [
      ownerInclude(kind),
      {
        model: kind.historyModel,
        as: 'historiques',
        separate: true,
        order: [['createdAt', 'DESC']],
        limit: 20,
        include: [{ association: 'admin', attributes: ['id', 'nom'] }],
      },
    ],
  });

  if (!card) throw ApiError.notFound('Carte introuvable.');

  const historiques = (card.historiques || []).map((entry) =>
    normalizeHistoriqueEntry({ ...entry.toJSON(), carte: card.toJSON() }, kind.type)
  );

  return { ...serializeCard(card, kind), historiques };
}

/** Vérifie que le titulaire existe et est actif avant d'émettre une carte. */
async function assertOwner(kind, ownerId) {
  const owner = await kind.ownerModel.findByPk(ownerId);
  if (!owner) throw ApiError.notFound('Titulaire introuvable.');
  if (owner.statut !== 'actif') {
    throw ApiError.unprocessable('Carte impossible à émettre.', [
      { field: kind.ownerForeignKey, message: 'Le titulaire de la carte doit être actif.' },
    ]);
  }
  return owner;
}

export async function createCard(type, { ownerId, ...payload }, adminId) {
  const kind = resolveKind(type);
  await assertOwner(kind, ownerId);

  const numeroCarte = await buildNextCardNumber({
    model: kind.cardModel,
    prefix: kind.prefix,
  });
  const token = generateCardToken();

  const card = await kind.cardModel.create({
    ...payload,
    [kind.ownerForeignKey]: ownerId,
    numeroCarte,
    token,
    statut: payload.statut || CARD_STATUS.ACTIVE,
  });

  // QR Code généré dès l'émission : l'impression de la carte peut suivre immédiatement.
  const qrCodePath = await generateCardQrCode(token);
  await card.update({ qrCodePath });

  await logCardAction({
    type: kind.type,
    cardId: card.id,
    adminUserId: adminId,
    action: CARD_ACTIONS.CREATION,
    nouveauStatut: card.statut,
    commentaire: `Carte ${numeroCarte} émise.`,
  });

  return getCard(type, card.id);
}

export async function updateCard(type, id, payload, adminId) {
  const kind = resolveKind(type);

  const card = await kind.cardModel.findByPk(id);
  if (!card) throw ApiError.notFound('Carte introuvable.');

  // La révocation est définitive : une carte révoquée ne peut plus être modifiée.
  // Toute réémission doit passer par une nouvelle carte, afin de préserver la traçabilité.
  if (card.statut === CARD_STATUS.REVOQUEE) {
    throw ApiError.conflict('Cette carte a été révoquée et ne peut plus être modifiée.');
  }

  const previous = {
    statut: card.statut,
    dateEmission: card.dateEmission,
    dateExpiration: card.dateExpiration,
  };

  await card.update(payload);

  const statusChanged = payload.statut && payload.statut !== previous.statut;
  const datesChanged =
    (payload.dateEmission !== undefined && payload.dateEmission !== previous.dateEmission) ||
    (payload.dateExpiration !== undefined && payload.dateExpiration !== previous.dateExpiration);

  if (statusChanged || datesChanged) {
    await logCardAction({
      type: kind.type,
      cardId: card.id,
      adminUserId: adminId,
      action: statusChanged ? CARD_ACTIONS.MISE_A_JOUR : CARD_ACTIONS.EXPIRATION,
      ancienStatut: previous.statut,
      nouveauStatut: card.statut,
      commentaire: datesChanged
        ? `Dates mises à jour : émission ${card.dateEmission || '—'}, expiration ${card.dateExpiration || '—'}.`
        : 'Statut de la carte mis à jour.',
    });
  }

  return getCard(type, id);
}

/** Révoque une carte : irréversible depuis l'interface (motif conservé). */
export async function revokeCard(type, id, motif, adminId) {
  const kind = resolveKind(type);

  const card = await kind.cardModel.findByPk(id);
  if (!card) throw ApiError.notFound('Carte introuvable.');
  if (card.statut === CARD_STATUS.REVOQUEE) {
    throw ApiError.conflict('Cette carte est déjà révoquée.');
  }

  const ancienStatut = card.statut;
  await card.update({
    statut: CARD_STATUS.REVOQUEE,
    motifRevocation: motif || 'Révoquée par un administrateur.',
  });

  await logCardAction({
    type: kind.type,
    cardId: card.id,
    adminUserId: adminId,
    action: CARD_ACTIONS.REVOCATION,
    ancienStatut,
    nouveauStatut: CARD_STATUS.REVOQUEE,
    commentaire: motif || 'Révoquée par un administrateur.',
  });

  return getCard(type, id);
}

export async function deleteCard(type, id, adminId) {
  const kind = resolveKind(type);

  const card = await kind.cardModel.findByPk(id);
  if (!card) throw ApiError.notFound('Carte introuvable.');

  const { numeroCarte, qrCodePath } = card;

  // Trace conservée avant suppression : l'historique de la carte disparaît en cascade.
  await logCardAction({
    type: kind.type,
    cardId: card.id,
    adminUserId: adminId,
    action: CARD_ACTIONS.REVOCATION,
    ancienStatut: card.statut,
    commentaire: `Carte ${numeroCarte} supprimée définitivement.`,
  });

  await card.destroy();
  if (qrCodePath) await removeCardQrCode(qrCodePath);

  return { id: Number(id) };
}

/** Régénère le QR Code (utile si le fichier a été perdu). */
export async function regenerateQrCode(type, id, adminId) {
  const kind = resolveKind(type);

  const card = await kind.cardModel.findByPk(id);
  if (!card) throw ApiError.notFound('Carte introuvable.');

  if (card.qrCodePath) await removeCardQrCode(card.qrCodePath);
  const qrCodePath = await generateCardQrCode(card.token);
  await card.update({ qrCodePath });

  await logCardAction({
    type: kind.type,
    cardId: card.id,
    adminUserId: adminId,
    action: CARD_ACTIONS.MISE_A_JOUR,
    commentaire: 'QR Code régénéré.',
  });

  return getCard(type, id);
}

/** Cartes d'un titulaire donné (utilisé dans les fiches agent / membre). */
export async function listCardsByOwner(type, ownerId) {
  const kind = resolveKind(type);

  const cards = await kind.cardModel.findAll({
    where: { [kind.ownerForeignKey]: ownerId },
    order: [['createdAt', 'DESC']],
  });

  return cards.map((card) => serializeCard(card, kind));
}

/** Liste unifiée de l'historique (cartes de service + cartes de membres). */
export async function listHistorique({ page, limit, offset, type, action } = {}) {
  const types = type ? [type] : ['service', 'membre'];
  const results = [];
  let total = 0;

  for (const cardType of types) {
    const kind = resolveKind(cardType);
    const where = action ? { action } : {};

    const { rows, count } = await kind.historyModel.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: kind.cardModel,
          as: 'carte',
          attributes: ['id', 'numeroCarte'],
          include: [ownerInclude(kind)],
        },
        { association: 'admin', attributes: ['id', 'nom'] },
      ],
      limit: offset + limit,
      distinct: true,
    });

    total += count;

    results.push(
      ...rows.map((entry) =>
        normalizeHistoriqueEntry({ ...entry.toJSON(), carte: entry.carte?.toJSON() }, kind.type)
      )
    );
  }

  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    rows: results.slice(offset, offset + limit),
    count: total,
  };
}

/**
 * Supprime le journal des operations sur les cartes.
 * `type` vaut `service`, `membre` ou `tous` (defaut). Le nombre de lignes
 * supprimees est renvoye pour que l'interface puisse le confirmer.
 */
export async function clearHistorique({ type, transaction } = {}) {
  const types = type && type !== 'tous' ? [type] : ['service', 'membre'];
  let supprimees = 0;

  for (const cardType of types) {
    const kind = resolveKind(cardType);
    supprimees += await kind.historyModel.destroy({ where: {}, transaction });
  }

  return { supprimees, types };
}
