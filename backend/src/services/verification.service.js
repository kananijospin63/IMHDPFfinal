// Vérification publique d'une carte à partir du jeton encodé dans le QR Code.
// Ce service est le seul point d'entrée public : il ne renvoie que les informations
// nécessaires à l'authentification (aucun identifiant interne, aucun jeton brut).
import { Agent, CarteMembre, CarteService, Membre } from '../models/index.js';
import { CARD_ACTIONS, CARD_STATUS } from '../constants/roles.js';
import { ApiError } from '../utils/http.js';
import { logCardAction } from '../utils/history.util.js';

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

/** Libellés lisibles des types de cartes (exposés à la page publique). */
const CARD_TYPE_LABELS = Object.freeze({
  agent: 'Carte de service',
  membre: 'Carte de membre',
});

/** Mentions affichées sous le résultat de vérification. */
const ISSUER = Object.freeze({
  nom: 'Mission for Human Dignity and Protection',
  sigle: 'MHDP',
});

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

/** Statut effectif : une carte non révoquée mais échue est considérée expirée. */
function resolveStatus(card) {
  if (card.statut === CARD_STATUS.REVOQUEE) return CARD_STATUS.REVOQUEE;
  if (card.dateExpiration && card.dateExpiration < todayIsoDate()) return CARD_STATUS.EXPIREE;
  return card.statut;
}

/** Jours restants avant expiration (null si la carte n'a pas d'échéance). */
function daysUntilExpiration(card) {
  if (!card.dateExpiration) return null;
  const expiration = new Date(`${card.dateExpiration}T00:00:00Z`);
  const today = new Date(`${todayIsoDate()}T00:00:00Z`);
  return Math.round((expiration - today) / 86_400_000);
}

function buildResponse({ type, card, titulaire, fonction, qualite }) {
  const statut = resolveStatus(card);
  const daysLeft = daysUntilExpiration(card);

  return {
    type,
    typeLibelle: CARD_TYPE_LABELS[type] || 'Carte MHDP',
    valide: statut === CARD_STATUS.ACTIVE,
    statut,
    numeroCarte: card.numeroCarte,
    dateEmission: card.dateEmission,
    dateExpiration: card.dateExpiration,
    // Le QR Code est renvoyé pour que le vérificateur puisse comparer le code imprimé
    // sur la carte physique avec celui enregistré côté serveur.
    qrCodePath: card.qrCodePath || null,
    // Horodatage serveur : preuve que la vérification a bien été effectuée à cet instant.
    verifieLe: new Date().toISOString(),
    joursRestants: daysLeft,
    expireBientot: statut === CARD_STATUS.ACTIVE && daysLeft !== null && daysLeft <= 30,
    motifRevocation: statut === CARD_STATUS.REVOQUEE ? card.motifRevocation || null : null,
    emetteur: { ...ISSUER },
    titulaire: {
      nom: titulaire?.nom || null,
      prenom: titulaire?.prenom || null,
      matricule: titulaire?.matricule || null,
      fonction: fonction || null,
      qualite: qualite || null,
      photo: titulaire?.photo || null,
    },
  };
}

export async function verifyCardToken(token) {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    throw ApiError.badRequest('Lien de vérification invalide.');
  }

  const carteAgent = await CarteService.findOne({
    where: { token },
    include: [
      {
        model: Agent,
        as: 'agent',
        attributes: ['id', 'matricule', 'nom', 'prenom', 'fonction', 'photo'],
      },
    ],
  });

  if (carteAgent) {
    // Trace de la consultation : permet de détecter une utilisation anormale d'une carte.
    await logCardAction({
      type: 'service',
      cardId: carteAgent.id,
      action: CARD_ACTIONS.VERIFICATION,
      nouveauStatut: resolveStatus(carteAgent),
      commentaire: 'Vérification publique du QR Code.',
    });

    return buildResponse({
      type: 'agent',
      card: carteAgent,
      titulaire: carteAgent.agent,
      fonction: carteAgent.agent?.fonction,
    });
  }

  const carteMembre = await CarteMembre.findOne({
    where: { token },
    include: [
      {
        model: Membre,
        as: 'membre',
        attributes: ['id', 'matricule', 'nom', 'prenom', 'qualite', 'photo'],
      },
    ],
  });

  if (carteMembre) {
    await logCardAction({
      type: 'membre',
      cardId: carteMembre.id,
      action: CARD_ACTIONS.VERIFICATION,
      nouveauStatut: resolveStatus(carteMembre),
      commentaire: 'Vérification publique du QR Code.',
    });

    return buildResponse({
      type: 'membre',
      card: carteMembre,
      titulaire: carteMembre.membre,
      qualite: carteMembre.membre?.qualite,
    });
  }

  throw ApiError.notFound('Aucune carte MHDP ne correspond à ce lien.');
}
