// Suite de robustesse (phase 7) — aucun paramètre d'entrée ne doit produire une 500.
//
// Envoie des valeurs limites ou incohérentes sur toutes les routes de lecture et
// vérifie qu'aucune ne déclenche d'erreur serveur. Ne modifie aucune donnée.
//
// Usage : node tests/verify-robustness.mjs

import { API, assertApiUp, createReporter, loginOrExit, request } from './helpers.mjs';

await assertApiUp();
const report = createReporter('Suite de robustesse — paramètres d’entrée');
const { token } = await loginOrExit();

/* ------------------------------------------------------------------ */
/* 1. Filtres et pagination de l'administration                        */
/* ------------------------------------------------------------------ */
report.section('1. Filtres et pagination (administration)');

const adminCases = [
  ['/admin/historique?type=inconnu', 'type d’historique inconnu'],
  ['/admin/historique?action=bidon', 'action d’historique inconnue'],
  ['/admin/historique?page=0', 'page 0'],
  ['/admin/historique?page=-5&limit=9999', 'page négative + limite énorme'],
  ['/admin/historique?page=abc', 'page non numérique'],
  ['/admin/historique?limit=0', 'limite 0'],
  ['/admin/cartes-service?titulaireId=abc', 'titulaireId non numérique'],
  ['/admin/cartes-service?titulaireId=-1', 'titulaireId négatif'],
  ['/admin/cartes-service?statut=bidon', 'statut de carte inconnu'],
  ['/admin/cartes-service?recherche=%25_%25', 'recherche avec jokers SQL'],
  ['/admin/cartes-service?recherche=' + 'a'.repeat(500), 'recherche très longue'],
  ['/admin/cartes-membres?statut=expiree', 'filtre expirée sur cartes de membres'],
  ['/admin/agents?page=999', 'page hors limites'],
  ['/admin/agents?statut=bidon', 'statut de personne inconnu'],
  ['/admin/membres?recherche=%25_%25', 'jokers SQL sur les membres'],
  ['/admin/publications?statut=bidon', 'statut de publication inconnu'],
  ['/admin/publications?categorie=%00', 'catégorie avec caractère nul'],
  ['/admin/messages?statut=bidon', 'statut de message inconnu'],
  ['/admin/messages?recherche=' + encodeURIComponent('<script>'), 'recherche avec balise HTML'],
];

let serverErrors = 0;
for (const [path, label] of adminCases) {
  const response = await request('GET', path, { token });
  const isServerError = response.status >= 500;
  if (isServerError) serverErrors += 1;
  console.log(`  ${isServerError ? 'FAIL' : 'ok  '} ${label.padEnd(42)} -> ${response.status}`);
}
report.check(
  `${adminCases.length} filtres d’administration sans erreur serveur`,
  serverErrors === 0,
  `${serverErrors} erreur(s) 5xx`
);

/* ------------------------------------------------------------------ */
/* 2. Identifiants de route                                            */
/* ------------------------------------------------------------------ */
report.section('2. Identifiants de route');

const idCases = [
  ['/admin/agents/0', 'identifiant 0'],
  ['/admin/agents/-1', 'identifiant négatif'],
  ['/admin/agents/abc', 'identifiant non numérique'],
  ['/admin/agents/1.5', 'identifiant décimal'],
  ['/admin/agents/999999999999999999999', 'identifiant hors plage'],
  ['/admin/cartes-service/abc', 'carte : identifiant non numérique'],
  ['/admin/publications/0', 'publication : identifiant 0'],
  ['/admin/messages/abc', 'message : identifiant non numérique'],
];

let idErrors = 0;
for (const [path, label] of idCases) {
  const response = await request('GET', path, { token });
  const isServerError = response.status >= 500;
  if (isServerError) idErrors += 1;
  console.log(`  ${isServerError ? 'FAIL' : 'ok  '} ${label.padEnd(42)} -> ${response.status}`);
}
report.check(
  `${idCases.length} identifiants invalides sans erreur serveur`,
  idErrors === 0,
  `${idErrors} erreur(s) 5xx`
);

/* ------------------------------------------------------------------ */
/* 3. Routes publiques                                                 */
/* ------------------------------------------------------------------ */
report.section('3. Routes publiques');

const publicCases = [
  ['/publications?page=0', 'publications : page 0'],
  ['/publications?limit=9999', 'publications : limite énorme'],
  ['/publications?categorie=inexistante', 'publications : catégorie inconnue'],
  ['/publications/slug-inexistant', 'publication : slug inconnu'],
  ['/publications/' + 'a'.repeat(300), 'publication : slug très long'],
  ['/agents?page=999', 'agents : page hors limites'],
  ['/membres?limit=abc', 'membres : limite non numérique'],
  ['/verify/' + 'f'.repeat(64), 'vérification : jeton inconnu'],
  ['/verify/%00', 'vérification : caractère nul'],
];

let publicErrors = 0;
for (const [path, label] of publicCases) {
  const response = await request('GET', path);
  const isServerError = response.status >= 500;
  if (isServerError) publicErrors += 1;
  console.log(`  ${isServerError ? 'FAIL' : 'ok  '} ${label.padEnd(42)} -> ${response.status}`);
}
report.check(
  `${publicCases.length} routes publiques sans erreur serveur`,
  publicErrors === 0,
  `${publicErrors} erreur(s) 5xx`
);

/* ------------------------------------------------------------------ */
/* 4. Charges utiles inattendues                                       */
/* ------------------------------------------------------------------ */
report.section('4. Charges utiles inattendues');

const payloadCases = [
  ['POST', '/admin/cartes-service', { body: { agentId: 'abc' } }, 'carte : agentId non numérique'],
  ['POST', '/admin/cartes-service', { body: { agentId: 1, dateEmission: 'hier' } }, 'carte : date non ISO'],
  ['POST', '/admin/cartes-service', { body: [] }, 'carte : tableau au lieu d’objet'],
  ['POST', '/admin/agents', { body: { matricule: 'X'.repeat(500), nom: 'A', prenom: 'B' } }, 'agent : matricule très long'],
  ['POST', '/admin/agents', { body: { matricule: 'AG-X', nom: 'A', prenom: 'B', email: 'pas-un-email' } }, 'agent : email invalide'],
  ['POST', '/admin/membres', { body: { matricule: 'MB-X', nom: '', prenom: '' } }, 'membre : champs vides'],
  ['POST', '/admin/publications', { body: { titre: '', contenu: '' } }, 'publication : champs vides'],
  ['PATCH', '/admin/messages/1/statut', { body: { statut: 'pirate' } }, 'message : statut inconnu'],
  ['POST', '/admin/verification', { body: { valeur: 12345 } }, 'vérification : valeur numérique'],
  ['POST', '/admin/verification', { body: { valeur: 'x'.repeat(5000) } }, 'vérification : valeur très longue'],
];

let payloadErrors = 0;
for (const [method, path, options, label] of payloadCases) {
  const response = await request(method, path, { token, ...options });
  const isServerError = response.status >= 500;
  if (isServerError) payloadErrors += 1;
  console.log(`  ${isServerError ? 'FAIL' : 'ok  '} ${label.padEnd(42)} -> ${response.status}`);
}
report.check(
  `${payloadCases.length} charges utiles invalides rejetées proprement`,
  payloadErrors === 0,
  `${payloadErrors} erreur(s) 5xx`
);

/* ------------------------------------------------------------------ */
/* 5. Méthodes et chemins inattendus                                   */
/* ------------------------------------------------------------------ */
report.section('5. Méthodes et chemins inattendus');

const methodCases = [
  ['GET', '/admin/dashboard/extra', 'sous-chemin inexistant'],
  ['POST', '/admin/dashboard', 'POST sur une route de lecture'],
  ['DELETE', '/auth/login', 'DELETE sur la connexion'],
  ['GET', '/auth/login', 'GET sur la connexion'],
  ['PUT', '/verify/' + 'a'.repeat(64), 'PUT sur la vérification'],
  ['OPTIONS', '/admin/dashboard', 'préflight CORS'],
];

let methodErrors = 0;
for (const [method, path, label] of methodCases) {
  const response = await request(method, path, { token, body: method === 'GET' ? undefined : {} });
  const isServerError = response.status >= 500;
  if (isServerError) methodErrors += 1;
  console.log(`  ${isServerError ? 'FAIL' : 'ok  '} ${label.padEnd(42)} -> ${response.status}`);
}
report.check(
  `${methodCases.length} méthodes inattendues gérées sans 5xx`,
  methodErrors === 0,
  `${methodErrors} erreur(s) 5xx`
);

/* ------------------------------------------------------------------ */
/* 6. Sonde de santé                                                   */
/* ------------------------------------------------------------------ */
report.section('6. Sonde de santé');

const health = await request('GET', '/health');
report.check('GET /health -> 200', health.status === 200, health.status);
report.check(
  'la sonde indique la base disponible',
  health.body?.data?.database === 'up',
  health.body?.data?.database
);
report.check(
  'la sonde ne révèle pas la chaîne de connexion',
  !JSON.stringify(health.body).includes('postgres://') &&
    !JSON.stringify(health.body).includes('password'),
  Object.keys(health.body?.data || {})
);

process.exit(report.summary() ? 0 : 1);
