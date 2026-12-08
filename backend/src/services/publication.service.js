// Publications visibles sur le site public.
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { AdminUser, Publication } from '../models/index.js';
import { PUBLICATION_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/http.js';

const LIST_ATTRIBUTES = [
  'id',
  'titre',
  'slug',
  'resume',
  'imageCouverture',
  'categorie',
  'datePublication',
  'vues',
  'createdAt',
];

const AUTHOR_INCLUDE = {
  model: AdminUser,
  as: 'auteur',
  attributes: ['id', 'nom'],
};

function publishedWhere(extra = {}) {
  return {
    statut: PUBLICATION_STATUS.PUBLIE,
    [Op.or]: [{ datePublication: null }, { datePublication: { [Op.lte]: new Date() } }],
    ...extra,
  };
}

export async function listPublished({ page, limit, offset, categorie } = {}) {
  const where = publishedWhere(categorie ? { categorie } : {});

  const { rows, count } = await Publication.findAndCountAll({
    where,
    attributes: LIST_ATTRIBUTES,
    include: [AUTHOR_INCLUDE],
    order: [
      // Les publications sans date passent en dernier.
      [sequelize.literal('"date_publication" DESC NULLS LAST')],
      ['createdAt', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  return { rows, count };
}

export async function getPublishedBySlug(slug) {
  const publication = await Publication.findOne({
    where: publishedWhere({ slug }),
    // Les paramètres SEO sont renvoyés avec l'article : le site public peut
    // ainsi appliquer immédiatement les métadonnées choisies par l'administrateur.
    include: [AUTHOR_INCLUDE, { association: 'seo' }],
  });

  if (!publication) {
    throw ApiError.notFound('Publication introuvable.');
  }

  // Compteur de consultation : incrément atomique en base.
  await publication.increment('vues');
  publication.vues += 1;

  return publication;
}

export async function listCategories() {
  const rows = await Publication.findAll({
    where: publishedWhere(),
    attributes: ['categorie'],
    group: ['categorie'],
    order: [['categorie', 'ASC']],
    raw: true,
  });
  return rows.map((row) => row.categorie).filter(Boolean);
}
