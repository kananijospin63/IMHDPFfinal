// Contrôleurs newsletter (administration + inscription publique).
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import { parseIdParam, toTrimmedString } from '../../validators/common.validator.js';
import * as newsletterService from '../../services/admin/newsletter.service.js';

export const listNewsletter = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 10 });
  const recherche = toTrimmedString(req.query.recherche);
  const statut = toTrimmedString(req.query.statut);
  const { rows, count } = await newsletterService.listSubscribers({
    page,
    limit,
    offset,
    recherche: recherche || undefined,
    statut: statut || undefined,
  });

  return sendSuccess(res, {
    abonnes: rows,
    statistiques: await newsletterService.getNewsletterStats(),
  }, { meta: buildPaginationMeta({ page, limit, total: count }) });
});

export const getNewsletterStats = asyncHandler(async (_req, res) =>
  sendSuccess(res, await newsletterService.getNewsletterStats())
);

export const createNewsletterSubscriber = asyncHandler(async (req, res) =>
  sendSuccess(res, await newsletterService.createSubscriber(req.body), {
    status: 201,
    message: 'Abonné ajouté.',
  })
);

export const updateNewsletterStatus = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await newsletterService.setSubscriberStatus(id, req.body.statut), {
    message: 'Statut mis à jour.',
  });
});

export const deleteNewsletterSubscriber = asyncHandler(async (req, res) => {
  const id = parseIdParam(req.params.id);
  return sendSuccess(res, await newsletterService.deleteSubscriber(id), {
    message: 'Abonné supprimé.',
  });
});

export const subscribeNewsletter = asyncHandler(async (req, res) =>
  sendSuccess(res, await newsletterService.subscribe(req.body, 'site'), {
    status: 201,
    message: 'Merci ! Votre inscription à la newsletter est enregistrée.',
  })
);
