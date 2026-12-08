// Contrôleurs d'administration des publications.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import {
  normalizeDatePublication,
  validatePublicationPayload,
} from '../../validators/publication.validator.js';
import { publicUploadUrl } from '../../middlewares/upload.middleware.js';
import * as publicationService from '../../services/admin/publication.service.js';
import * as seoService from '../../services/admin/seo.service.js';

// Champs du bloc « Optimisation SEO » du formulaire Publication. Ils sont
// enregistrés dans la table dédiée seo_publications, sans toucher aux colonnes
// métier de la publication.
const SEO_FIELDS = [
  'metaTitle', 'metaDescription', 'focusKeyword', 'secondaryKeywords', 'canonicalUrl',
  'indexable', 'followLinks', 'ogTitle', 'ogDescription', 'ogImage', 'twitterCard',
  'twitterTitle', 'twitterDescription', 'twitterImage', 'schemaType',
];

function seoPayloadFrom(body = {}) {
  const payload = {};
  SEO_FIELDS.forEach((field) => {
    if (body[field] === undefined) return;
    payload[field] = ['indexable', 'followLinks'].includes(field)
      ? body[field] === 'true' || body[field] === true
      : body[field];
  });
  return payload;
}

export const listPublications = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const recherche = toTrimmedString(req.query.recherche);
  const categorie = toTrimmedString(req.query.categorie);
  const statut = toTrimmedString(req.query.statut);

  const { rows, count } = await publicationService.listPublications({
    page,
    limit,
    offset,
    recherche: recherche || undefined,
    categorie: categorie || undefined,
    statut: statut || undefined,
  });

  return sendSuccess(res, rows, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getPublication = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await publicationService.getPublicationById(id));
});

export const createPublication = asyncHandler(async (req, res) => {
  const payload = validatePublicationPayload(req.body);
  payload.datePublication = normalizeDatePublication(req.body.datePublication);
  payload.imageCouverture = publicUploadUrl(req.file);
  payload.imageFond = publicUploadUrl(req.fileFond);

  const publication = await publicationService.createPublication(payload, req.admin.id);
  const seoPayload = seoPayloadFrom(req.body);
  if (Object.keys(seoPayload).length) {
    await seoService.savePublicationSeo(publication.id, seoPayload);
  }

  return sendSuccess(res, publication, {
    status: 201,
    message: 'Publication créée.',
  });
});

export const updatePublication = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const payload = validatePublicationPayload(req.body, { partial: true });

  if (req.body.datePublication !== undefined) {
    payload.datePublication = normalizeDatePublication(req.body.datePublication);
  }

  // Un nouveau fichier remplace l'ancienne image ; `supprimerImage` la retire.
  const uploaded = publicUploadUrl(req.file);
  if (uploaded) {
    payload.imageCouverture = uploaded;
  } else if (req.body.supprimerImage === 'true') {
    payload.imageCouverture = null;
  }

  // Meme logique pour l'image de fond du contenu.
  const fond = publicUploadUrl(req.fileFond);
  if (fond) {
    payload.imageFond = fond;
  } else if (req.body.supprimerImageFond === 'true') {
    payload.imageFond = null;
  }

  const publication = await publicationService.updatePublication(id, payload);
  const seoPayload = seoPayloadFrom(req.body);
  if (Object.keys(seoPayload).length) {
    await seoService.savePublicationSeo(id, seoPayload);
  }
  return sendSuccess(res, publication, { message: 'Publication mise à jour.' });
});

export const updatePublicationStatus = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  const statut = toTrimmedString(req.body.statut);
  const publication = await publicationService.setPublicationStatus(id, statut);

  return sendSuccess(res, publication, {
    message: statut === 'publie' ? 'Publication mise en ligne.' : 'Publication repassée en brouillon.',
  });
});

export const deletePublication = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  await publicationService.deletePublication(id);
  return sendSuccess(res, { id }, { message: 'Publication supprimée.' });
});

export const listFilterOptions = asyncHandler(async (_req, res) =>
  sendSuccess(res, await publicationService.listPublicationFilterOptions())
);
