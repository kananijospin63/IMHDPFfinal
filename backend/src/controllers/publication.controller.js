// Contrôleurs des publications publiques.
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import * as publicationService from '../services/publication.service.js';

export const listPublications = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 9 });
  const categorie = typeof req.query.categorie === 'string' ? req.query.categorie.trim() : '';

  const { rows, count } = await publicationService.listPublished({
    page,
    limit,
    offset,
    categorie: categorie || undefined,
  });

  return sendSuccess(res, rows, {
    meta: buildPaginationMeta({ page, limit, total: count }),
  });
});

export const getPublication = asyncHandler(async (req, res) =>
  sendSuccess(res, await publicationService.getPublishedBySlug(req.params.slug))
);

export const listPublicationCategories = asyncHandler(async (_req, res) =>
  sendSuccess(res, await publicationService.listCategories())
);
