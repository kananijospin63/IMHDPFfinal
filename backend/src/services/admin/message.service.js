// Service d'administration des messages reçus via le formulaire de contact.
import { Op } from 'sequelize';
import { Message } from '../../models/index.js';
import { MESSAGE_STATUS, MESSAGE_STATUS_VALUES } from '../../constants/roles.js';
import { ApiError } from '../../utils/http.js';

export async function listMessages({ page, limit, offset, statut, recherche } = {}) {
  const where = {};

  if (statut) where.statut = statut;

  if (recherche) {
    where[Op.or] = [
      { nom: { [Op.iLike]: `%${recherche}%` } },
      { email: { [Op.iLike]: `%${recherche}%` } },
      { sujet: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  const { rows, count } = await Message.findAndCountAll({
    where,
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return { rows, count };
}

export async function getMessageById(id) {
  const message = await Message.findByPk(id);
  if (!message) throw ApiError.notFound('Message introuvable.');
  return message;
}

/**
 * Marque un message comme lu. Appelé à l'ouverture du message dans l'administration.
 * Un message archivé n'est pas modifié.
 */
export async function markAsRead(id) {
  const message = await getMessageById(id);
  if (message.statut === MESSAGE_STATUS.NOUVEAU) {
    await message.update({ statut: MESSAGE_STATUS.LU, luLe: new Date() });
  }
  return message;
}

export async function updateMessageStatus(id, statut) {
  if (!MESSAGE_STATUS_VALUES.includes(statut)) {
    throw ApiError.unprocessable('Message invalide.', [{ field: 'statut', message: 'Statut inconnu.' }]);
  }

  const message = await getMessageById(id);
  const updates = { statut };

  if (statut === MESSAGE_STATUS.NOUVEAU) {
    updates.luLe = null;
  } else if (!message.luLe) {
    updates.luLe = new Date();
  }

  await message.update(updates);
  return message;
}

export async function deleteMessage(id) {
  const message = await getMessageById(id);
  await message.destroy();
  return { id: Number(id) };
}

export async function countByStatus() {
  const rows = await Message.findAll({
    attributes: ['statut', [Message.sequelize.fn('COUNT', Message.sequelize.col('id')), 'total']],
    group: ['statut'],
    raw: true,
  });

  return rows.reduce((accumulator, row) => {
    accumulator[row.statut] = Number(row.total);
    return accumulator;
  }, {});
}
