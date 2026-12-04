// Statistiques du tableau de bord d'administration.
import { Op, fn, col } from 'sequelize';
import {
  Agent,
  CarteMembre,
  CarteService,
  Commentaire,
  HistoriqueCarte,
  HistoriqueCarteMembre,
  Membre,
  Message,
  Publication,
} from '../../models/index.js';
import {
  CARD_STATUS,
  COMMENT_STATUS,
  MESSAGE_STATUS,
  PERSON_STATUS,
  PUBLICATION_STATUS,
} from '../../constants/roles.js';

const TODAY = () => new Date().toISOString().slice(0, 10);

async function countExpiredCards(model) {
  return model.count({
    where: {
      statut: CARD_STATUS.ACTIVE,
      dateExpiration: { [Op.ne]: null, [Op.lt]: TODAY() },
    },
  });
}

async function countActiveCards(model) {
  return model.count({
    where: {
      statut: CARD_STATUS.ACTIVE,
      [Op.or]: [{ dateExpiration: null }, { dateExpiration: { [Op.gte]: TODAY() } }],
    },
  });
}

/** Dernières opérations sur les cartes (les deux types confondus). */
async function recentCardActivity(limit = 8) {
  const [serviceRows, membreRows] = await Promise.all([
    HistoriqueCarte.findAll({
      order: [['createdAt', 'DESC']],
      limit,
      include: [{ association: 'carte', attributes: ['id', 'numeroCarte'] }],
    }),
    HistoriqueCarteMembre.findAll({
      order: [['createdAt', 'DESC']],
      limit,
      include: [{ association: 'carte', attributes: ['id', 'numeroCarte'] }],
    }),
  ]);

  const merged = [
    ...serviceRows.map((row) => ({ ...row.toJSON(), type: 'service' })),
    ...membreRows.map((row) => ({ ...row.toJSON(), type: 'membre' })),
  ];

  return merged
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit)
    .map((entry) => ({
      id: entry.id,
      type: entry.type,
      action: entry.action,
      commentaire: entry.commentaire,
      createdAt: entry.createdAt,
      numeroCarte: entry.carte?.numeroCarte || null,
    }));
}

export async function getDashboardStats() {
  const [
    totalPublications,
    publishedPublications,
    draftPublications,
    totalMessages,
    newMessages,
    totalCommentaires,
    commentairesEnAttente,
    totalAgents,
    activeAgents,
    totalMembres,
    activeMembres,
    totalCartesService,
    activeCartesService,
    expiredCartesService,
    revokedCartesService,
    totalCartesMembres,
    activeCartesMembres,
    expiredCartesMembres,
    revokedCartesMembres,
    publicationsParCategorie,
    derniersMessages,
    dernieresActivites,
  ] = await Promise.all([
    Publication.count(),
    Publication.count({ where: { statut: PUBLICATION_STATUS.PUBLIE } }),
    Publication.count({ where: { statut: PUBLICATION_STATUS.BROUILLON } }),
    Message.count(),
    Message.count({ where: { statut: MESSAGE_STATUS.NOUVEAU } }),
    Commentaire.count(),
    Commentaire.count({ where: { statut: COMMENT_STATUS.EN_ATTENTE } }),
    Agent.count(),
    Agent.count({ where: { statut: PERSON_STATUS.ACTIF } }),
    Membre.count(),
    Membre.count({ where: { statut: PERSON_STATUS.ACTIF } }),
    CarteService.count(),
    countActiveCards(CarteService),
    countExpiredCards(CarteService),
    CarteService.count({ where: { statut: CARD_STATUS.REVOQUEE } }),
    CarteMembre.count(),
    countActiveCards(CarteMembre),
    countExpiredCards(CarteMembre),
    CarteMembre.count({ where: { statut: CARD_STATUS.REVOQUEE } }),
    Publication.findAll({
      attributes: ['categorie', [fn('COUNT', col('id')), 'total']],
      group: ['categorie'],
      order: [[fn('COUNT', col('id')), 'DESC']],
      raw: true,
    }),
    Message.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['id', 'nom', 'email', 'sujet', 'statut', 'createdAt'],
    }),
    recentCardActivity(),
  ]);

  return {
    publications: {
      total: totalPublications,
      publiees: publishedPublications,
      brouillons: draftPublications,
      parCategorie: publicationsParCategorie.map((row) => ({
        categorie: row.categorie,
        total: Number(row.total),
      })),
    },
    messages: {
      total: totalMessages,
      nouveaux: newMessages,
      recents: derniersMessages,
    },
    commentaires: {
      total: totalCommentaires,
      enAttente: commentairesEnAttente,
    },
    agents: { total: totalAgents, actifs: activeAgents },
    membres: { total: totalMembres, actifs: activeMembres },
    cartesService: {
      total: totalCartesService,
      actives: activeCartesService,
      expirees: expiredCartesService,
      revoquees: revokedCartesService,
    },
    cartesMembres: {
      total: totalCartesMembres,
      actives: activeCartesMembres,
      expirees: expiredCartesMembres,
      revoquees: revokedCartesMembres,
    },
    activites: dernieresActivites,
  };
}
