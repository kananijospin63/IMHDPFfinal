// Chargement des modèles Sequelize et déclaration des associations.
// L'ordre d'import n'a pas d'importance : les associations sont définies après init.
import { sequelize } from '../config/database.js';
import AdminUser from './adminUser.model.js';
import Publication from './publication.model.js';
import Commentaire from './commentaire.model.js';
import Message from './message.model.js';
import Agent from './agent.model.js';
import CarteService from './carteService.model.js';
import HistoriqueCarte from './historiqueCarte.model.js';
import Membre from './membre.model.js';
import CarteMembre from './carteMembre.model.js';
import HistoriqueCarteMembre from './historiqueCarteMembre.model.js';
import Fichier from './fichier.model.js';
import NewsletterSubscriber from './newsletterSubscriber.model.js';
import BroadcastMessage from './broadcastMessage.model.js';
import BroadcastRecipient from './broadcastRecipient.model.js';
import SeoSettings from './seoSettings.model.js';
import SeoPage from './seoPage.model.js';
import SeoPublication from './seoPublication.model.js';
import SeoRedirect from './seoRedirect.model.js';
import SeoImageMetadata from './seoImageMetadata.model.js';

// --- SEO ---
Publication.hasOne(SeoPublication, {
  foreignKey: 'publicationId',
  as: 'seo',
  onDelete: 'CASCADE',
});
SeoPublication.belongsTo(Publication, { foreignKey: 'publicationId', as: 'publication' });

// --- Publications ---
AdminUser.hasMany(Publication, {
  foreignKey: 'auteurId',
  as: 'publications',
  onDelete: 'SET NULL',
});
Publication.belongsTo(AdminUser, { foreignKey: 'auteurId', as: 'auteur' });

// --- Commentaires des publications ---
Publication.hasMany(Commentaire, {
  foreignKey: 'publicationId',
  as: 'commentaires',
  onDelete: 'CASCADE',
});
Commentaire.belongsTo(Publication, { foreignKey: 'publicationId', as: 'publication' });

// --- Agents et cartes de service ---
Agent.hasMany(CarteService, { foreignKey: 'agentId', as: 'cartes', onDelete: 'CASCADE' });
CarteService.belongsTo(Agent, { foreignKey: 'agentId', as: 'agent' });

CarteService.hasMany(HistoriqueCarte, {
  foreignKey: 'carteServiceId',
  as: 'historiques',
  onDelete: 'CASCADE',
});
HistoriqueCarte.belongsTo(CarteService, { foreignKey: 'carteServiceId', as: 'carte' });
HistoriqueCarte.belongsTo(AdminUser, { foreignKey: 'adminUserId', as: 'admin' });
AdminUser.hasMany(HistoriqueCarte, {
  foreignKey: 'adminUserId',
  as: 'historiqueCartes',
  onDelete: 'SET NULL',
});

// --- Membres et cartes des membres ---
Membre.hasMany(CarteMembre, { foreignKey: 'membreId', as: 'cartes', onDelete: 'CASCADE' });
CarteMembre.belongsTo(Membre, { foreignKey: 'membreId', as: 'membre' });

CarteMembre.hasMany(HistoriqueCarteMembre, {
  foreignKey: 'carteMembreId',
  as: 'historiques',
  onDelete: 'CASCADE',
});
HistoriqueCarteMembre.belongsTo(CarteMembre, { foreignKey: 'carteMembreId', as: 'carte' });
HistoriqueCarteMembre.belongsTo(AdminUser, { foreignKey: 'adminUserId', as: 'admin' });
AdminUser.hasMany(HistoriqueCarteMembre, {
  foreignKey: 'adminUserId',
  as: 'historiqueCartesMembres',
  onDelete: 'SET NULL',
});

// Diffusion de messages : un message peut viser plusieurs audiences, et
// chaque destinataire est fige dans une ligne dediee.
BroadcastMessage.hasMany(BroadcastRecipient, {
  foreignKey: 'broadcastId',
  as: 'destinataires',
  onDelete: 'CASCADE',
});
BroadcastRecipient.belongsTo(BroadcastMessage, {
  foreignKey: 'broadcastId',
  as: 'message',
});

export {
  sequelize,
  AdminUser,
  Publication,
  Commentaire,
  Message,
  Agent,
  CarteService,
  HistoriqueCarte,
  Membre,
  CarteMembre,
  HistoriqueCarteMembre,
  Fichier,
  NewsletterSubscriber,
  BroadcastMessage,
  BroadcastRecipient,
  SeoSettings,
  SeoPage,
  SeoPublication,
  SeoRedirect,
  SeoImageMetadata,
};

export default {
  sequelize,
  AdminUser,
  Publication,
  Commentaire,
  Message,
  Agent,
  CarteService,
  HistoriqueCarte,
  Membre,
  CarteMembre,
  HistoriqueCarteMembre,
  Fichier,
  NewsletterSubscriber,
  BroadcastMessage,
  BroadcastRecipient,
  SeoSettings,
  SeoPage,
  SeoPublication,
  SeoRedirect,
  SeoImageMetadata,
};
