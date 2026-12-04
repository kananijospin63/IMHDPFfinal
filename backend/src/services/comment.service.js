// Commentaires visibles sur le site public.
import { Commentaire, Publication } from '../models/index.js';
import { COMMENT_STATUS, PUBLICATION_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/http.js';

/** Retrouve l'identifiant d'une publication effectivement en ligne. */
async function findPublishedId(slug) {
  const publication = await Publication.findOne({
    where: { slug, statut: PUBLICATION_STATUS.PUBLIE },
    attributes: ['id'],
  });

  if (!publication) throw ApiError.notFound('Publication introuvable.');
  return publication.id;
}

/** Commentaires approuvés d'une publication, du plus ancien au plus récent. */
export async function listApprovedComments(slug) {
  const publicationId = await findPublishedId(slug);

  return Commentaire.findAll({
    where: { publicationId, statut: COMMENT_STATUS.APPROUVE },
    // L'email n'est jamais exposé publiquement.
    attributes: ['id', 'nom', 'contenu', 'createdAt'],
    order: [['createdAt', 'ASC']],
  });
}

/**
 * Enregistre un commentaire. Selon la configuration, il est publié
 * immédiatement ou placé en attente de modération.
 */
export async function createComment(slug, payload, { ipAdresse, autoApprove = false } = {}) {
  const publicationId = await findPublishedId(slug);

  return Commentaire.create({
    publicationId,
    nom: payload.nom,
    email: payload.email,
    contenu: payload.contenu,
    statut: autoApprove ? COMMENT_STATUS.APPROUVE : COMMENT_STATUS.EN_ATTENTE,
    ipAdresse,
  });
}

/** Nombre de commentaires publiés pour une publication donnée. */
export async function countApprovedComments(publicationId) {
  return Commentaire.count({
    where: { publicationId, statut: COMMENT_STATUS.APPROUVE },
  });
}
