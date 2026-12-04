// Validation des cartes (de service et de membres).
import { CARD_STATUS, CARD_STATUS_VALUES } from '../constants/roles.js';
import {
  assertExpirationAfterEmission,
  assertNoErrors,
  toIsoDate,
  toOptionalString,
  validateStatus,
} from './common.validator.js';

/**
 * Valide la création d'une carte.
 * Le numéro et le jeton sont générés par le serveur : ils ne sont jamais acceptés du client.
 */
export function validateCardCreationPayload(body = {}) {
  const errors = [];
  const data = {};

  const today = new Date().toISOString().slice(0, 10);
  data.dateEmission = toIsoDate(body.dateEmission, 'dateEmission', errors) || today;
  data.dateExpiration = toIsoDate(body.dateExpiration, 'dateExpiration', errors);
  assertExpirationAfterEmission(data.dateEmission, data.dateExpiration, errors);

  const statut = validateStatus(
    body.statut || CARD_STATUS.ACTIVE,
    CARD_STATUS_VALUES.filter((value) => value !== CARD_STATUS.REVOQUEE),
    'statut',
    'Statut',
    errors
  );
  if (statut) data.statut = statut;

  assertNoErrors(errors, 'Carte invalide.');
  return data;
}

/** Valide une mise à jour de carte (dates et statut uniquement). */
export function validateCardUpdatePayload(body = {}) {
  const errors = [];
  const data = {};

  if (body.dateEmission !== undefined) {
    const dateEmission = toIsoDate(body.dateEmission, 'dateEmission', errors);
    if (dateEmission) data.dateEmission = dateEmission;
  }

  if (body.dateExpiration !== undefined) {
    data.dateExpiration = toIsoDate(body.dateExpiration, 'dateExpiration', errors);
  }

  if (body.statut !== undefined) {
    const statut = validateStatus(body.statut, CARD_STATUS_VALUES, 'statut', 'Statut', errors);
    if (statut) data.statut = statut;
  }

  if (data.dateEmission && data.dateExpiration) {
    assertExpirationAfterEmission(data.dateEmission, data.dateExpiration, errors);
  }

  assertNoErrors(errors, 'Carte invalide.');
  return data;
}

/** Valide une révocation : motif facultatif mais limité en taille. */
export function validateRevocationPayload(body = {}) {
  const errors = [];
  const motif = toOptionalString(body.motifRevocation);

  if (motif && motif.length > 1000) {
    errors.push({ field: 'motifRevocation', message: 'Le motif ne peut pas dépasser 1000 caractères.' });
  }

  assertNoErrors(errors, 'Révocation invalide.');
  return { motifRevocation: motif };
}
