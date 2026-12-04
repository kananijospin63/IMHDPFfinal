// Modération des commentaires (administration).
import { Op } from 'sequelize';
import { Commentaire, Publication } from '../../models/index.js';
import { COMMENT_STATUS, COMMENT_STATUS_VALUES } from '../../constants/roles.js';
import { ApiError } from '../../utils/http.js';

const PUBLICATION_INCLUDE = {
  model: Publication,
  as: 'publication',
  attributes: ['id', 'titre', 'slug'],
};

export async function listCommentaires({ page, limit, offset, statut, recherche } = {}) {
  const where = {};
  if (statut) where.statut = statut;

  if (recherche) {
    where[Op.or] = [
      { nom: { [Op.iLike]: `%${recherche}%` } },
      { email: { [Op.iLike]: `%${recherche}%` } },
      { contenu: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  const { rows, count } = await Commentaire.findAndCountAll({
    where,
    include: [PUBLICATION_INCLUDE],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return { rows, count };
}

export async function getCommentaireById(id) {
  const commentaire = await Commentaire.findByPk(id, { include: [PUBLICATION_INCLUDE] });
  if (!commentaire) throw ApiError.notFound('Commentaire introuvable.');
  return commentaire;
}

export async function updateCommentaireStatus(id, statut) {
  if (!COMMENT_STATUS_VALUES.includes(statut)) {
    throw ApiError.unprocessable('Commentaire invalide.', [
      { field: 'statut', message: 'Statut inconnu.' },
    ]);
  }

  const commentaire = await getCommentaireById(id);
  await commentaire.update({ statut });
  return commentaire;
}

export async function deleteCommentaire(id) {
  const commentaire = await getCommentaireById(id);
  await commentaire.destroy();
  return { id: Number(id) };
}

/** Compteurs utilisés par le tableau de bord. */
export async function countByStatus() {
  const rows = await Commentaire.findAll({
    attributes: [
      'statut',
      [Commentaire.sequelize.fn('COUNT', Commentaire.sequelize.col('id')), 'total'],
    ],
    group: ['statut'],
    raw: true,
  });

  return rows.reduce((accumulator, row) => {
    accumulator[row.statut] = Number(row.total);
    return accumulator;
  }, {});
}

export { COMMENT_STATUS };
