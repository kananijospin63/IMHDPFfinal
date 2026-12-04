// Journalisation des opérations sur les cartes (service et membres).
import { HistoriqueCarte, HistoriqueCarteMembre } from '../models/index.js';

/**
 * Enregistre une opération dans l'historique d'une carte.
 * N'interrompt jamais l'opération métier : une erreur de journalisation est
 * signalée en console mais ne fait pas échouer la requête.
 */
export async function logCardAction({
  type,
  cardId,
  adminUserId,
  action,
  ancienStatut = null,
  nouveauStatut = null,
  commentaire = null,
}) {
  try {
    const Model = type === 'membre' ? HistoriqueCarteMembre : HistoriqueCarte;
    const foreignKey = type === 'membre' ? 'carteMembreId' : 'carteServiceId';

    await Model.create({
      [foreignKey]: cardId,
      adminUserId: adminUserId || null,
      action,
      ancienStatut,
      nouveauStatut,
      commentaire,
    });
  } catch (error) {
    console.error('[historique] échec de journalisation :', error.message);
  }
}

/** Liste unifiée des historiques de cartes (service + membres), triée par date. */
export function normalizeHistoriqueEntry(entry, type) {
  const carte = entry.carte;
  const titulaire = type === 'membre' ? carte?.membre : carte?.agent;

  return {
    id: entry.id,
    type,
    action: entry.action,
    ancienStatut: entry.ancienStatut,
    nouveauStatut: entry.nouveauStatut,
    commentaire: entry.commentaire,
    createdAt: entry.createdAt,
    carte: carte
      ? { id: carte.id, numeroCarte: carte.numeroCarte }
      : null,
    titulaire: titulaire
      ? { id: titulaire.id, nom: titulaire.nom, prenom: titulaire.prenom }
      : null,
    admin: entry.admin ? { id: entry.admin.id, nom: entry.admin.nom } : null,
  };
}
