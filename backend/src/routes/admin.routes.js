// Routes d'administration (préfixe /api/admin) — toutes protégées par JWT.
import { Router } from 'express';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { uploadImage, uploadPublicationImagesMiddleware } from '../middlewares/upload.middleware.js';
import { ADMIN_ROLES } from '../constants/roles.js';

import { getStats } from '../controllers/admin/dashboard.controller.js';
import * as profileController from '../controllers/admin/profile.controller.js';
import * as publicationController from '../controllers/admin/publication.controller.js';
import * as messageController from '../controllers/admin/message.controller.js';
import * as commentController from '../controllers/admin/comment.controller.js';
import * as agentController from '../controllers/admin/agent.controller.js';
import * as membreController from '../controllers/admin/membre.controller.js';
import {
  carteMembreControllers,
  carteServiceControllers,
  clearHistorique,
  listHistorique,
} from '../controllers/admin/card.controller.js';
import { verifyCard } from '../controllers/admin/verification.controller.js';
import * as userController from '../controllers/admin/user.controller.js';
import * as newsletterController from '../controllers/admin/newsletter.controller.js';
import * as broadcastController from '../controllers/admin/broadcast.controller.js';
import * as seoController from '../controllers/admin/seo.controller.js';

const router = Router();

// Toutes les routes de ce routeur exigent un administrateur authentifié.
router.use(authenticate);

// --- Tableau de bord ---
router.get('/dashboard', getStats);

// --- Profil de l'administrateur connecte ---
router.get('/profil', profileController.getProfile);
router.put('/profil', uploadImage, profileController.updateProfile);
router.patch('/profil/mot-de-passe', profileController.changePassword);

// --- Publications (upload d'image de couverture) ---
router.get('/publications', publicationController.listPublications);
router.get('/publications/options', publicationController.listFilterOptions);
router.get('/publications/:id', publicationController.getPublication);
router.post('/publications', uploadPublicationImagesMiddleware, publicationController.createPublication);
router.put('/publications/:id', uploadPublicationImagesMiddleware, publicationController.updatePublication);
router.patch('/publications/:id/statut', publicationController.updatePublicationStatus);
router.delete(
  '/publications/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  publicationController.deletePublication
);

// --- Newsletter ---
router.get('/newsletter', newsletterController.listNewsletter);
router.get('/newsletter/stats', newsletterController.getNewsletterStats);
router.post('/newsletter', newsletterController.createNewsletterSubscriber);
router.patch('/newsletter/:id/statut', newsletterController.updateNewsletterStatus);
router.delete(
  '/newsletter/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  newsletterController.deleteNewsletterSubscriber
);

// --- Diffusion de messages (broadcast) ---
router.get('/broadcast/settings', broadcastController.getBroadcastSettings);
router.get('/broadcast', broadcastController.listBroadcasts);
router.get('/broadcast/:id', broadcastController.getBroadcast);
router.post('/broadcast', broadcastController.sendBroadcast);

// --- SEO – Référencement ---
router.get('/seo/settings', seoController.getSettings);
router.put('/seo/settings', seoController.updateSettings);
router.get('/seo/pages', seoController.listPages);
router.put('/seo/pages', seoController.updatePage);
router.get('/seo/publications', seoController.listPublicationSeo);
router.get('/seo/publications/:id', seoController.getPublicationSeo);
router.put('/seo/publications/:id', seoController.savePublicationSeo);
router.get('/seo/images', seoController.listImages);
router.put('/seo/images', seoController.upsertImage);
router.get('/seo/redirects', seoController.listRedirects);
router.post('/seo/redirects', seoController.createRedirect);
router.put('/seo/redirects/:id', seoController.updateRedirect);
router.delete('/seo/redirects/:id', seoController.deleteRedirect);
router.get('/seo/sitemap', seoController.sitemapXml);
router.get('/seo/robots', seoController.getRobotsAdmin);
router.put('/seo/robots', seoController.updateRobots);
router.get('/seo/structured-data', seoController.getStructuredData);
router.get('/seo/analysis', seoController.globalAnalysis);
router.get('/seo/analysis/:id', seoController.analyzePublication);
router.get('/seo/gsc/auth-url', seoController.getGscAuthUrl);
router.get('/seo/gsc/stats', seoController.getGscStats);

// --- Messages ---
router.get('/messages', messageController.listMessages);
router.get('/messages/:id', messageController.getMessage);
router.patch('/messages/:id/statut', messageController.updateMessageStatus);
router.delete(
  '/messages/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  messageController.deleteMessage
);

// --- Commentaires des publications ---
router.get('/commentaires', commentController.listCommentaires);
router.patch('/commentaires/:id/statut', commentController.updateCommentaireStatus);
router.delete(
  '/commentaires/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  commentController.deleteCommentaire
);

// --- Agents (upload de photo) ---
router.get('/agents', agentController.listAgents);
router.get('/agents/:id', agentController.getAgent);
router.post('/agents', uploadImage, agentController.createAgent);
router.put('/agents/:id', uploadImage, agentController.updateAgent);
router.delete(
  '/agents/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  agentController.deleteAgent
);

// --- Membres (upload de photo) ---
router.get('/membres', membreController.listMembres);
router.get('/membres/:id', membreController.getMembre);
router.post('/membres', uploadImage, membreController.createMembre);
router.put('/membres/:id', uploadImage, membreController.updateMembre);
router.delete(
  '/membres/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  membreController.deleteMembre
);

// --- Cartes de service ---
router.get('/cartes-service', carteServiceControllers.list);
router.get('/cartes-service/:id', carteServiceControllers.get);
router.post('/cartes-service', carteServiceControllers.create);
router.put('/cartes-service/:id', carteServiceControllers.update);
router.post('/cartes-service/:id/revoquer', carteServiceControllers.revoke);
router.post('/cartes-service/:id/qrcode', carteServiceControllers.regenerateQr);
router.delete(
  '/cartes-service/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  carteServiceControllers.remove
);

// --- Cartes des membres ---
router.get('/cartes-membres', carteMembreControllers.list);
router.get('/cartes-membres/:id', carteMembreControllers.get);
router.post('/cartes-membres', carteMembreControllers.create);
router.put('/cartes-membres/:id', carteMembreControllers.update);
router.post('/cartes-membres/:id/revoquer', carteMembreControllers.revoke);
router.post('/cartes-membres/:id/qrcode', carteMembreControllers.regenerateQr);
router.delete(
  '/cartes-membres/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  carteMembreControllers.remove
);

// --- Vérification et historique ---
router.post('/verification', verifyCard);
router.get('/historique', listHistorique);
router.delete(
  '/historique',
  requireRole(ADMIN_ROLES.SUPER_ADMIN, ADMIN_ROLES.ADMIN),
  clearHistorique
);

// --- Gestion des comptes administrateurs (super administrateur uniquement) ---
router.get(
  '/utilisateurs',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.listUsers
);
router.get('/utilisateurs/:id', requireRole(ADMIN_ROLES.SUPER_ADMIN), userController.getUser);
router.post(
  '/utilisateurs',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.createUser
);
router.put(
  '/utilisateurs/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.updateUser
);
router.patch(
  '/utilisateurs/:id/statut',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.setUserStatus
);
router.patch(
  '/utilisateurs/:id/mot-de-passe',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.resetUserPassword
);
router.delete(
  '/utilisateurs/:id',
  requireRole(ADMIN_ROLES.SUPER_ADMIN),
  userController.deleteUser
);

export default router;
