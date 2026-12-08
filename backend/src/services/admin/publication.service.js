// Service d'administration des publications : CRUD complet.
import { Op } from 'sequelize';
import { AdminUser, Publication } from '../../models/index.js';
import { PUBLICATION_STATUS } from '../../constants/roles.js';
import { ApiError } from '../../utils/http.js';
import { buildUniqueSlug } from '../../utils/slug.util.js';
import { removeUploadedFile } from '../../middlewares/upload.middleware.js';

const AUTHOR_INCLUDE = {
  model: AdminUser,
  as: 'auteur',
  attributes: ['id', 'nom'],
};

function buildFilters({ recherche, categorie, statut }) {
  const where = {};

  if (statut) where.statut = statut;
  if (categorie) where.categorie = categorie;

  if (recherche) {
    where[Op.or] = [
      { titre: { [Op.iLike]: `%${recherche}%` } },
      { resume: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  return where;
}

export async function listPublications({ page, limit, offset, recherche, categorie, statut } = {}) {
  const { rows, count } = await Publication.findAndCountAll({
    where: buildFilters({ recherche, categorie, statut }),
    attributes: { exclude: ['contenu'] },
    include: [AUTHOR_INCLUDE],
    order: [
      ['updatedAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
    distinct: true,
  });

  return { rows, count };
}

export async function getPublicationById(id) {
  const publication = await Publication.findByPk(id, {
    include: [AUTHOR_INCLUDE, { association: 'seo' }],
  });
  if (!publication) throw ApiError.notFound('Publication introuvable.');
  return publication;
}

export async function createPublication(payload, adminId) {
  const slug = await buildUniqueSlug(payload.titre);
  const statut = payload.statut || PUBLICATION_STATUS.BROUILLON;

  return Publication.create({
    ...payload,
    slug,
    statut,
    auteurId: adminId,
    // Une publication passée en « publié » sans date reçoit la date du jour.
    datePublication:
      payload.datePublication || (statut === PUBLICATION_STATUS.PUBLIE ? new Date() : null),
  });
}

export async function updatePublication(id, payload) {
  const publication = await Publication.findByPk(id);
  if (!publication) throw ApiError.notFound('Publication introuvable.');

  const previousImage = publication.imageCouverture;
  const previousFond = publication.imageFond;
  const previousTitre = publication.titre;

  // Le slug suit le titre tant que la publication n'a jamais été publiée,
  // afin de ne pas casser un lien public déjà diffusé.
  const shouldRebuildSlug =
    payload.titre && payload.titre !== previousTitre && publication.statut === PUBLICATION_STATUS.BROUILLON;

  const updates = { ...payload };
  if (shouldRebuildSlug) updates.slug = await buildUniqueSlug(payload.titre, publication.id);

  const nextStatut = payload.statut || publication.statut;
  if (nextStatut === PUBLICATION_STATUS.PUBLIE && !publication.datePublication) {
    updates.datePublication = payload.datePublication || new Date();
  } else if (payload.datePublication !== undefined) {
    updates.datePublication = payload.datePublication;
  }

  // Retour en brouillon : la date de publication est conservée pour l'historique éditorial.
  await publication.update(updates);

  if (payload.imageCouverture !== undefined && previousImage && previousImage !== payload.imageCouverture) {
    removeUploadedFile(previousImage);
  }

  if (payload.imageFond !== undefined && previousFond && previousFond !== payload.imageFond) {
    removeUploadedFile(previousFond);
  }

  return publication.reload({ include: [AUTHOR_INCLUDE] });
}

export async function deletePublication(id) {
  const publication = await Publication.findByPk(id);
  if (!publication) throw ApiError.notFound('Publication introuvable.');

  const image = publication.imageCouverture;
  const fond = publication.imageFond;
  await publication.destroy();
  if (image) removeUploadedFile(image);
  if (fond) removeUploadedFile(fond);

  return { id: Number(id) };
}

/** Change uniquement le statut éditorial (publication rapide depuis la liste). */
export async function setPublicationStatus(id, statut) {
  const publication = await Publication.findByPk(id);
  if (!publication) throw ApiError.notFound('Publication introuvable.');

  const updates = { statut };
  if (statut === PUBLICATION_STATUS.PUBLIE && !publication.datePublication) {
    updates.datePublication = new Date();
  }

  await publication.update(updates);
  return publication.reload({ include: [AUTHOR_INCLUDE] });
}

export async function listPublicationFilterOptions() {
  const [categories, statuts] = await Promise.all([
    Publication.findAll({
      attributes: ['categorie'],
      group: ['categorie'],
      order: [['categorie', 'ASC']],
      raw: true,
    }),
    Publication.findAll({
      attributes: ['statut'],
      group: ['statut'],
      raw: true,
    }),
  ]);

  return {
    categories: categories.map((row) => row.categorie).filter(Boolean),
    statuts: statuts.map((row) => row.statut).filter(Boolean),
  };
}
