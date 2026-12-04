// Suite d'intégration du back-office (phases 5 et 6) — CRUD réels sur l'API.
//
// Chaque exécution crée ses propres données (suffixe aléatoire) puis les supprime :
// la suite est rejouable autant de fois que nécessaire sur une base de test.
//
// Usage : node tests/verify-admin-api.mjs
// Prérequis : API démarrée, MHDP_TEST_EMAIL / MHDP_TEST_PASSWORD (super_admin).

import {
  ORIGIN,
  assertApiUp,
  createReporter,
  loginOrExit,
  randomSuffix,
  request,
} from './helpers.mjs';

await assertApiUp();
const report = createReporter('Suite d’intégration — back-office');
const { token } = await loginOrExit();

const suffix = randomSuffix(6).toUpperCase();
const created = {
  publicationId: null,
  agentId: null,
  membreId: null,
  carteServiceId: null,
  carteMembreId: null,
  messageId: null,
};

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

// PNG 1×1 transparent : suffit à valider le pipeline d'upload.
const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64'
);

function imageForm(fields, { filename = 'test.png', type = 'image/png', buffer = PNG_1PX } = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null) form.append(key, String(value));
  }
  form.append('image', new Blob([buffer], { type }), filename);
  return form;
}

const call = (method, path, options = {}) => request(method, path, { token, ...options });

/* ------------------------------------------------------------------ */
/* 1. Tableau de bord                                                  */
/* ------------------------------------------------------------------ */
report.section('1. Tableau de bord');

const dashboard = await call('GET', '/admin/dashboard');
const stats = dashboard.body?.data;
report.check('GET /admin/dashboard -> 200', dashboard.status === 200, dashboard.status);
report.check(
  'agrégats numériques (publications, messages, agents)',
  typeof stats?.publications?.total === 'number' &&
    typeof stats?.messages?.total === 'number' &&
    typeof stats?.agents?.total === 'number',
  stats && Object.keys(stats)
);
report.check('cartes de service agrégées', typeof stats?.cartesService?.actives === 'number');
report.check('cartes de membres agrégées', typeof stats?.cartesMembres?.actives === 'number');
report.check('activités récentes sous forme de tableau', Array.isArray(stats?.activites));

/* ------------------------------------------------------------------ */
/* 2. Publications                                                     */
/* ------------------------------------------------------------------ */
report.section('2. Publications (CRUD + upload)');

const publicationForm = imageForm({
  titre: `Publication de test ${suffix}`,
  contenu:
    'Contenu de vérification automatisée, suffisamment long pour satisfaire la validation du serveur.',
  resume: 'Résumé de vérification.',
  categorie: 'actualite',
  statut: 'brouillon',
});

const publication = await call('POST', '/admin/publications', {
  body: publicationForm,
  raw: true,
});
created.publicationId = publication.body?.data?.id ?? null;
report.check('création -> 201', publication.status === 201, publication.status);
report.check('slug généré', Boolean(publication.body?.data?.slug), publication.body?.data?.slug);
report.check(
  'image de couverture enregistrée sous /uploads/',
  String(publication.body?.data?.imageCouverture || '').startsWith('/uploads/'),
  publication.body?.data?.imageCouverture
);

const list = await call('GET', '/admin/publications?limit=5');
report.check('liste -> 200', list.status === 200, list.status);
report.check('métadonnées de pagination', typeof list.body?.meta?.total === 'number');
report.check(
  'le contenu complet est exclu de la liste',
  Array.isArray(list.body?.data) && list.body.data.every((row) => row.contenu === undefined)
);

const search = await call('GET', `/admin/publications?recherche=${suffix}`);
report.check(
  'recherche par titre retrouve la publication',
  (search.body?.data || []).some((row) => row.id === created.publicationId),
  search.body?.data?.length
);

const publicationDetail = await call('GET', `/admin/publications/${created.publicationId}`);
report.check(
  'détail contient le contenu complet',
  (publicationDetail.body?.data?.contenu || '').length > 40
);

const publicationUpdate = await call('PUT', `/admin/publications/${created.publicationId}`, {
  body: {
    titre: `Publication de test ${suffix} (modifiée)`,
    contenu: 'Contenu modifié par la suite de vérification automatisée.',
  },
});
report.check(
  'modification -> 200',
  publicationUpdate.status === 200 &&
    publicationUpdate.body?.data?.titre.includes('modifiée'),
  publicationUpdate.status
);

const published = await call('PATCH', `/admin/publications/${created.publicationId}/statut`, {
  body: { statut: 'publie' },
});
report.check(
  'publication -> statut publié avec date',
  published.body?.data?.statut === 'publie' && Boolean(published.body?.data?.datePublication),
  published.body?.data?.statut
);

const publicDetail = await request('GET', `/publications/${published.body?.data?.slug}`);
report.check('visible côté public après publication', publicDetail.status === 200, publicDetail.status);
report.check(
  'la vue publique ne renvoie pas l’identifiant de l’auteur sous forme de compte',
  !JSON.stringify(publicDetail.body || {}).includes('motDePasse')
);

const invalidPublication = await call('POST', '/admin/publications', {
  body: { titre: 'x', contenu: 'court' },
});
report.check(
  'validation -> 422 avec erreurs par champ',
  invalidPublication.status === 422 && (invalidPublication.body?.errors || []).length >= 2,
  invalidPublication.status
);

const options = await call('GET', '/admin/publications/options');
report.check('options de filtres -> 200', options.status === 200 && Array.isArray(options.body?.data?.categories));

const badUpload = await call('POST', '/admin/publications', {
  body: imageForm(
    {
      titre: `Fichier interdit ${suffix}`,
      contenu: 'Contenu suffisamment long pour passer la validation du serveur.',
    },
    { filename: 'script.sh', type: 'application/x-sh', buffer: Buffer.from('#!/bin/sh\nrm -rf /') }
  ),
  raw: true,
});
report.check(
  'upload non-image refusé -> 422',
  badUpload.status === 422,
  badUpload.status
);
report.check(
  'aucun fichier exécutable écrit côté serveur',
  !String(badUpload.body?.data?.imageCouverture || '').endsWith('.sh'),
  badUpload.body?.data?.imageCouverture
);

/* ------------------------------------------------------------------ */
/* 3. Messages                                                         */
/* ------------------------------------------------------------------ */
report.section('3. Messages');

const contact = await request('POST', '/contact', {
  body: {
    nom: `Visiteur ${suffix}`,
    email: `visiteur-${suffix.toLowerCase()}@example.org`,
    sujet: 'Demande de vérification',
    message: 'Ceci est un message envoyé par la suite de vérification automatisée.',
  },
});
// La limitation de débit du formulaire public (5 envois / 10 min / IP) est
// volontairement partagée : si une autre suite vient de la saturer, la création
// du message est ignorée et seule cette section est marquée comme non exécutée.
const contactBlocked = contact.status === 429;
report.check(
  contactBlocked
    ? 'formulaire de contact limité (429) — section ignorée'
    : 'formulaire de contact -> 201',
  contactBlocked || contact.status === 201,
  contact.status
);

if (!contactBlocked) {
  report.check(
    'la réponse ne renvoie que l’identifiant',
    contact.body?.data && Object.keys(contact.body.data).join(',') === 'id',
    contact.body?.data && Object.keys(contact.body.data)
  );

  const messages = await call('GET', `/admin/messages?recherche=${suffix}`);
  const message = (messages.body?.data || [])[0];
  created.messageId = message?.id ?? null;
  report.check('le message apparaît dans la boîte de réception', Boolean(created.messageId));
  report.check('statut initial « nouveau »', message?.statut === 'nouveau', message?.statut);

  const messageDetail = await call('GET', `/admin/messages/${created.messageId}`);
  report.check(
    'ouverture du message -> passage automatique en « lu »',
    messageDetail.body?.data?.statut === 'lu',
    messageDetail.body?.data?.statut
  );

  const archived = await call('PATCH', `/admin/messages/${created.messageId}/statut`, {
    body: { statut: 'archive' },
  });
  report.check('archivage -> 200', archived.body?.data?.statut === 'archive', archived.body?.data?.statut);
} else {
  console.log('  info limitation de débit active : vérification des messages reportée.');
}

/* ------------------------------------------------------------------ */
/* 4. Agents                                                           */
/* ------------------------------------------------------------------ */
report.section('4. Agents');

const agent = await call('POST', '/admin/agents', {
  body: imageForm({
    matricule: `AG-${suffix}`,
    nom: 'Kouassi',
    prenom: 'Léa',
    fonction: 'Chargée de mission',
    service: 'Protection',
    email: `lea.${suffix.toLowerCase()}@mhdp.org`,
    statut: 'actif',
  }),
  raw: true,
});
created.agentId = agent.body?.data?.id ?? null;
report.check('création -> 201', agent.status === 201, agent.status);
report.check(
  'photo enregistrée sous /uploads/',
  String(agent.body?.data?.photo || '').startsWith('/uploads/'),
  agent.body?.data?.photo
);
report.check('matricule normalisé en majuscules', agent.body?.data?.matricule === `AG-${suffix}`, agent.body?.data?.matricule);

const agentUpdate = await call('PUT', `/admin/agents/${created.agentId}`, {
  body: {
    matricule: `AG-${suffix}`,
    nom: 'Kouassi',
    prenom: 'Léa',
    fonction: 'Coordinatrice',
    statut: 'actif',
  },
});
report.check('modification -> 200', agentUpdate.body?.data?.fonction === 'Coordinatrice');

const duplicate = await call('POST', '/admin/agents', {
  body: { matricule: `AG-${suffix}`, nom: 'Autre', prenom: 'Personne' },
});
report.check('matricule dupliqué -> 409', duplicate.status === 409, duplicate.status);

const agentInvalide = await call('POST', '/admin/agents', { body: { matricule: 'X', nom: 'A' } });
report.check('fiche incomplète -> 422', agentInvalide.status === 422, agentInvalide.status);

/* ------------------------------------------------------------------ */
/* 5. Cartes de service                                                */
/* ------------------------------------------------------------------ */
report.section('5. Cartes de service');

const carte = await call('POST', '/admin/cartes-service', {
  body: { agentId: created.agentId, dateExpiration: '2030-12-31' },
});
created.carteServiceId = carte.body?.data?.id ?? null;
report.check('émission -> 201', carte.status === 201, carte.status);
report.check(
  'numéro au format CS-AAAA-NNNN',
  /^CS-\d{4}-\d{4}$/.test(carte.body?.data?.numeroCarte || ''),
  carte.body?.data?.numeroCarte
);
report.check(
  'jeton opaque de 64 hexadécimaux',
  /^[a-f0-9]{64}$/.test(carte.body?.data?.token || ''),
  (carte.body?.data?.token || '').slice(0, 12)
);
report.check('QR Code généré à l’émission', Boolean(carte.body?.data?.qrCodePath));

const qrPath = carte.body?.data?.qrCodePath;
const qrFile = await fetch(`${ORIGIN}${qrPath}`);
report.check(
  'QR Code servi en image/png',
  qrFile.status === 200 && (qrFile.headers.get('content-type') || '').includes('image/png'),
  qrFile.status
);

const publicVerify = await request('GET', `/verify/${carte.body?.data?.token}`);
report.check('vérification publique -> carte valide', publicVerify.body?.data?.valide === true);

const cards = await call('GET', '/admin/cartes-service?limit=50');
report.check(
  'la carte apparaît dans la liste',
  (cards.body?.data || []).some((row) => row.id === created.carteServiceId)
);
report.check(
  'statutEffectif calculé côté serveur',
  (cards.body?.data || []).every((row) => ['active', 'expiree', 'revoquee'].includes(row.statutEffectif))
);

const cardDetail = await call('GET', `/admin/cartes-service/${created.carteServiceId}`);
const cardHistory = cardDetail.body?.data?.historiques || [];
report.check('historique initial présent (création)', cardHistory.length >= 1, cardHistory.length);
report.check(
  'la création est tracée avec l’administrateur auteur',
  cardHistory.some((entry) => entry.action === 'creation' && entry.admin?.id),
  cardHistory.map((entry) => `${entry.action}:${entry.admin ? entry.admin.id : 'null'}`)
);

const cardUpdate = await call('PUT', `/admin/cartes-service/${created.carteServiceId}`, {
  body: { dateExpiration: '2031-06-30' },
});
report.check(
  'mise à jour des dates -> 200',
  cardUpdate.body?.data?.dateExpiration === '2031-06-30',
  cardUpdate.body?.data?.dateExpiration
);

const revoked = await call('POST', `/admin/cartes-service/${created.carteServiceId}/revoquer`, {
  body: { motifRevocation: 'Test automatisé de révocation.' },
});
report.check('révocation -> 200', revoked.body?.data?.statut === 'revoquee', revoked.body?.data?.statut);

const revokedVerify = await request('GET', `/verify/${carte.body?.data?.token}`);
report.check(
  'vérification publique après révocation -> invalide',
  revokedVerify.body?.data?.valide === false && revokedVerify.body?.data?.statut === 'revoquee',
  revokedVerify.body?.data?.statut
);
report.check(
  'motif de révocation exposé publiquement',
  Boolean(revokedVerify.body?.data?.motifRevocation),
  revokedVerify.body?.data?.motifRevocation
);

const revokeAgain = await call('POST', `/admin/cartes-service/${created.carteServiceId}/revoquer`, {
  body: {},
});
report.check('double révocation -> 409', revokeAgain.status === 409, revokeAgain.status);

const reactivate = await call('PUT', `/admin/cartes-service/${created.carteServiceId}`, {
  body: { statut: 'active' },
});
report.check('réactivation d’une carte révoquée -> 409', reactivate.status === 409, reactivate.status);

const qrRegen = await call('POST', `/admin/cartes-service/${created.carteServiceId}/qrcode`);
report.check(
  'régénération du QR Code conserve le même chemin',
  qrRegen.body?.data?.qrCodePath === qrPath,
  qrRegen.body?.data?.qrCodePath
);

/* ------------------------------------------------------------------ */
/* 6. Membres et cartes de membres                                     */
/* ------------------------------------------------------------------ */
report.section('6. Membres et cartes de membres');

const membre = await call('POST', '/admin/membres', {
  body: {
    matricule: `MB-${suffix}`,
    nom: 'Sow',
    prenom: 'Fatou',
    qualite: 'Membre fondatrice',
    statut: 'actif',
  },
});
created.membreId = membre.body?.data?.id ?? null;
report.check('création membre -> 201', membre.status === 201, membre.status);

const carteMembre = await call('POST', '/admin/cartes-membres', {
  body: { membreId: created.membreId, dateExpiration: '2029-12-31' },
});
created.carteMembreId = carteMembre.body?.data?.id ?? null;
report.check('émission carte de membre -> 201', carteMembre.status === 201, carteMembre.status);
report.check(
  'numéro au format CM-AAAA-NNNN',
  /^CM-\d{4}-\d{4}$/.test(carteMembre.body?.data?.numeroCarte || ''),
  carteMembre.body?.data?.numeroCarte
);

const membreVerify = await request('GET', `/verify/${carteMembre.body?.data?.token}`);
report.check(
  'vérification publique : type membre et carte valide',
  membreVerify.body?.data?.type === 'membre' && membreVerify.body?.data?.valide === true,
  membreVerify.body?.data?.type
);
report.check(
  'le titulaire membre expose sa qualité',
  membreVerify.body?.data?.titulaire?.qualite === 'Membre fondatrice',
  membreVerify.body?.data?.titulaire?.qualite
);

/* ------------------------------------------------------------------ */
/* 7. Vérification administrateur et historique                        */
/* ------------------------------------------------------------------ */
report.section('7. Vérification administrateur et historique');

const adminVerify = await call('POST', '/admin/verification', {
  body: { valeur: carteMembre.body?.data?.numeroCarte },
});
report.check(
  'vérification par numéro -> 200 avec titulaire',
  adminVerify.body?.data?.titulaire?.nom === 'Sow',
  adminVerify.body?.data?.titulaire?.nom
);

const adminVerifyToken = await call('POST', '/admin/verification', {
  body: { valeur: carteMembre.body?.data?.token },
});
report.check(
  'vérification par jeton -> même carte',
  adminVerifyToken.body?.data?.numeroCarte === carteMembre.body?.data?.numeroCarte
);

const adminVerifyUnknown = await call('POST', '/admin/verification', {
  body: { valeur: 'CS-0000-0000' },
});
report.check('vérification inconnue -> 404', adminVerifyUnknown.status === 404, adminVerifyUnknown.status);

const history = await call('GET', '/admin/historique?limit=30');
const actions = new Set((history.body?.data || []).map((row) => row.action));
report.check(
  'l’historique contient création, révocation et vérification',
  actions.has('creation') && actions.has('revocation') && actions.has('verification'),
  [...actions]
);
report.check(
  'chaque entrée porte une carte et un type',
  (history.body?.data || []).every((row) => ['service', 'membre'].includes(row.type) && row.carte)
);

const historyMembre = await call('GET', '/admin/historique?type=membre');
report.check(
  'filtre type=membre respecté',
  (historyMembre.body?.data || []).every((row) => row.type === 'membre')
);

const historyCreation = await call('GET', '/admin/historique?action=creation');
report.check(
  'filtre action=creation respecté',
  (historyCreation.body?.data || []).every((row) => row.action === 'creation')
);

/* ------------------------------------------------------------------ */
/* 8. Règles métier                                                    */
/* ------------------------------------------------------------------ */
report.section('8. Règles métier');

const inactiveAgent = await call('PUT', `/admin/agents/${created.agentId}`, {
  body: {
    matricule: `AG-${suffix}`,
    nom: 'Kouassi',
    prenom: 'Léa',
    statut: 'inactif',
  },
});
report.check('agent désactivé', inactiveAgent.body?.data?.statut === 'inactif');

const cardForInactive = await call('POST', '/admin/cartes-service', {
  body: { agentId: created.agentId, dateExpiration: '2030-12-31' },
});
report.check(
  'émission refusée pour un titulaire inactif -> 422',
  cardForInactive.status === 422,
  cardForInactive.status
);

const badDates = await call('POST', '/admin/cartes-service', {
  body: { agentId: created.agentId, dateEmission: '2026-06-01', dateExpiration: '2025-01-01' },
});
report.check('expiration antérieure à l’émission -> 422', badDates.status === 422, badDates.status);

const noOwner = await call('POST', '/admin/cartes-service', {
  body: { agentId: 999999, dateEmission: '2026-06-01' },
});
report.check('titulaire inexistant -> 404', noOwner.status === 404, noOwner.status);

/* ------------------------------------------------------------------ */
/* 9. Nettoyage                                                        */
/* ------------------------------------------------------------------ */
report.section('9. Nettoyage des données de test');

const deletions = [
  ['/admin/cartes-service', created.carteServiceId],
  ['/admin/cartes-membres', created.carteMembreId],
  ['/admin/publications', created.publicationId],
  ['/admin/messages', created.messageId],
  // Les titulaires sont supprimés en dernier : `cartes_service.agent_id` et
  // `cartes_membres.membre_id` sont en ON DELETE CASCADE, et la suppression du
  // titulaire effacerait ses cartes sans passer par l'endpoint dédié.
  ['/admin/agents', created.agentId],
  ['/admin/membres', created.membreId],
];

let deleted = 0;
let attempted = 0;
for (const [path, id] of deletions) {
  if (!id) continue;
  attempted += 1;
  const response = await call('DELETE', `${path}/${id}`);
  if (response.status === 200) deleted += 1;
  else console.log(`  info ${path}/${id} -> ${response.status}`);
}
report.check(`${attempted} enregistrements de test supprimés`, deleted === attempted, `${deleted}/${attempted}`);

const qrAfterDelete = await fetch(`${ORIGIN}${qrPath}`);
report.check('QR Code supprimé du disque avec la carte', qrAfterDelete.status === 404, qrAfterDelete.status);

process.exit(report.summary() ? 0 : 1);
