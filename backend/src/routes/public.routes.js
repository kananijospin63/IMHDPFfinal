// Routes publiques du site (lecture + formulaire de contact).
import { Router } from 'express';
import {
  getPublication,
  listPublicationCategories,
  listPublications,
} from '../controllers/publication.controller.js';
import { createContactMessage } from '../controllers/contact.controller.js';
import { createComment, listComments } from '../controllers/comment.controller.js';
import { listMembres } from '../controllers/directory.controller.js';
import { verifyCard } from '../controllers/verification.controller.js';
import { getStaticMap } from '../controllers/map.controller.js';
import { createRateLimiter } from '../middlewares/rate-limit.middleware.js';

const router = Router();

// Formulaire de contact : 5 envois par IP et par tranche de 10 minutes.
const contactRateLimit = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: 'Trop de messages envoyés. Veuillez réessayer dans quelques minutes.',
});

router.get('/publications', listPublications);
router.get('/publications/categories', listPublicationCategories);
router.get('/publications/:slug', getPublication);

router.post('/contact', contactRateLimit, createContactMessage);

// Commentaires : 5 dépôts par IP et par tranche de 10 minutes.
const commentRateLimit = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: 'Trop de commentaires envoyés. Veuillez réessayer dans quelques minutes.',
});

router.get('/publications/:slug/commentaires', listComments);
router.post('/publications/:slug/commentaires', commentRateLimit, createComment);

// La liste publique des agents n'est plus exposee : la page agents existe
// uniquement dans le tableau de bord. Les membres restent publiquement
// consultables.
router.get('/membres', listMembres);

// Carte statique du siege (Goma / ULPGL). La cle AMap reste cote backend.
router.get('/carte', getStaticMap);

router.get('/verify/:token', verifyCard);

export default router;
