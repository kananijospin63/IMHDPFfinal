// Contrôleur public des commentaires de publication.
import env from '../config/env.js';
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { validateCommentPayload } from '../validators/comment.validator.js';
import * as commentService from '../services/comment.service.js';

export const listComments = asyncHandler(async (req, res) =>
  sendSuccess(res, await commentService.listApprovedComments(req.params.slug))
);

export const createComment = asyncHandler(async (req, res) => {
  const payload = validateCommentPayload(req.body);
  const autoApprove = !env.comments.moderation;

  const commentaire = await commentService.createComment(req.params.slug, payload, {
    ipAdresse: req.ip,
    autoApprove,
  });

  // Seuls l'identifiant et le statut sont renvoyés : aucune donnée personnelle en écho.
  return sendSuccess(
    res,
    { id: commentaire.id, statut: commentaire.statut },
    {
      status: 201,
      message: autoApprove
        ? 'Votre commentaire est publié.'
        : 'Votre commentaire a bien été envoyé. Il sera publié après validation par notre équipe.',
    }
  );
});
