// Constantes métier partagées (rôles, statuts).
// Les valeurs correspondent à celles stockées en base (chaînes françaises, sans accents).
export const ADMIN_ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITEUR: 'editeur',
});

export const ADMIN_ROLE_VALUES = Object.freeze(Object.values(ADMIN_ROLES));

export const CARD_STATUS = Object.freeze({
  ACTIVE: 'active',
  EXPIREE: 'expiree',
  REVOQUEE: 'revoquee',
});

export const CARD_STATUS_VALUES = Object.freeze(Object.values(CARD_STATUS));

export const MESSAGE_STATUS = Object.freeze({
  NOUVEAU: 'nouveau',
  LU: 'lu',
  ARCHIVE: 'archive',
});

export const MESSAGE_STATUS_VALUES = Object.freeze(Object.values(MESSAGE_STATUS));

export const PUBLICATION_STATUS = Object.freeze({
  BROUILLON: 'brouillon',
  PUBLIE: 'publie',
});

export const PUBLICATION_STATUS_VALUES = Object.freeze(
  Object.values(PUBLICATION_STATUS)
);

export const COMMENT_STATUS = Object.freeze({
  EN_ATTENTE: 'en_attente',
  APPROUVE: 'approuve',
  REJETE: 'rejete',
});

export const COMMENT_STATUS_VALUES = Object.freeze(Object.values(COMMENT_STATUS));

export const PERSON_STATUS = Object.freeze({
  ACTIF: 'actif',
  INACTIF: 'inactif',
});

export const PERSON_STATUS_VALUES = Object.freeze(Object.values(PERSON_STATUS));

export const CARD_ACTIONS = Object.freeze({
  CREATION: 'creation',
  MISE_A_JOUR: 'mise_a_jour',
  REVOCATION: 'revocation',
  EXPIRATION: 'expiration',
  VERIFICATION: 'verification',
});

export const CARD_ACTION_VALUES = Object.freeze(Object.values(CARD_ACTIONS));
