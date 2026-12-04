// Validation des fiches agents et membres.
import { PERSON_STATUS_VALUES, PERSON_STATUS } from '../constants/roles.js';
import {
  assertNoErrors,
  isValidEmail,
  isValidPhone,
  toIsoDate,
  toOptionalString,
  toTrimmedString,
  validateStatus,
} from './common.validator.js';

const MAX_MATRICULE = 40;

function validateIdentity(body, errors) {
  const data = {};

  const matricule = toTrimmedString(body.matricule);
  if (!matricule || matricule.length > MAX_MATRICULE) {
    errors.push({
      field: 'matricule',
      message: `Le matricule est obligatoire (${MAX_MATRICULE} caractères maximum).`,
    });
  } else {
    data.matricule = matricule.toUpperCase();
  }

  const nom = toTrimmedString(body.nom);
  if (nom.length < 2 || nom.length > 100) {
    errors.push({ field: 'nom', message: 'Le nom doit contenir entre 2 et 100 caractères.' });
  } else {
    data.nom = nom;
  }

  const prenom = toTrimmedString(body.prenom);
  if (prenom.length < 2 || prenom.length > 100) {
    errors.push({ field: 'prenom', message: 'Le prénom doit contenir entre 2 et 100 caractères.' });
  } else {
    data.prenom = prenom;
  }

  const email = toTrimmedString(body.email).toLowerCase();
  if (email && !isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Adresse email invalide.' });
  } else {
    data.email = email || null;
  }

  const telephone = toTrimmedString(body.telephone);
  if (telephone && !isValidPhone(telephone)) {
    errors.push({ field: 'telephone', message: 'Numéro de téléphone invalide.' });
  } else {
    data.telephone = telephone || null;
  }

  const statut = validateStatus(
    body.statut || PERSON_STATUS.ACTIF,
    PERSON_STATUS_VALUES,
    'statut',
    'Statut',
    errors
  );
  if (statut) data.statut = statut;

  return data;
}

export function validateAgentPayload(body = {}) {
  const errors = [];
  const data = validateIdentity(body, errors);

  const fonction = toOptionalString(body.fonction, 120);
  const service = toOptionalString(body.service, 120);
  data.fonction = fonction;
  data.service = service;

  const bio = toOptionalString(body.bio);
  if (bio && bio.length > 2000) {
    errors.push({ field: 'bio', message: 'La biographie ne peut pas dépasser 2000 caractères.' });
  } else {
    data.bio = bio;
  }

  data.dateEmbauche = toIsoDate(body.dateEmbauche, 'dateEmbauche', errors);

  assertNoErrors(errors, 'Fiche agent invalide.');
  return data;
}

export function validateMembrePayload(body = {}) {
  const errors = [];
  const data = validateIdentity(body, errors);

  data.qualite = toOptionalString(body.qualite, 120);

  const adresse = toOptionalString(body.adresse);
  if (adresse && adresse.length > 500) {
    errors.push({ field: 'adresse', message: 'L’adresse ne peut pas dépasser 500 caractères.' });
  } else {
    data.adresse = adresse;
  }

  data.dateAdhesion = toIsoDate(body.dateAdhesion, 'dateAdhesion', errors);

  assertNoErrors(errors, 'Fiche membre invalide.');
  return data;
}
