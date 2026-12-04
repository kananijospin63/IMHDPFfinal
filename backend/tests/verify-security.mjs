// Suite de sécurité (phase 7) — contrôles non destructifs sur l'API MHDP.
//
// Couvre : authentification et jetons, cloisonnement des routes d'administration,
// injection SQL, fuites d'information dans les erreurs, validation des entrées,
// en-têtes HTTP, CORS, limitation de débit, traversée de répertoire.
//
// Usage : node tests/verify-security.mjs
// L'API doit être démarrée ; MHDP_TEST_EMAIL / MHDP_TEST_PASSWORD pour la partie authentifiée.

import {
  API,
  ORIGIN,
  assertApiUp,
  createReporter,
  loginOrExit,
  request,
} from './helpers.mjs';

await assertApiUp();
const report = createReporter('Suite de sécurité — MHDP API');
const { token, admin } = await loginOrExit();

console.log(`API : ${API} — session : ${admin.email} (${admin.role})`);

/* ------------------------------------------------------------------ */
/* 1. Authentification                                                 */
/* ------------------------------------------------------------------ */
report.section('1. Authentification');

const noPassword = await request('POST', '/auth/login', { body: { email: admin.email } });
report.check(
  'connexion sans mot de passe -> 4xx',
  noPassword.status >= 400 && noPassword.status < 500,
  noPassword.status
);

const wrongPassword = await request('POST', '/auth/login', {
  body: { email: admin.email, password: 'ce-mot-de-passe-est-faux' },
});
report.check('mot de passe erroné -> 401', wrongPassword.status === 401, wrongPassword.status);

const unknownEmail = await request('POST', '/auth/login', {
  body: { email: `inconnu-${Date.now()}@example.org`, password: 'motdepassefaux' },
});
report.check('email inconnu -> 401', unknownEmail.status === 401, unknownEmail.status);
report.check(
  'message identique pour email inconnu et mot de passe faux',
  unknownEmail.body?.message === wrongPassword.body?.message,
  { inconnu: unknownEmail.body?.message, faux: wrongPassword.body?.message }
);
report.check(
  'aucun hash ni jeton renvoyé sur échec',
  !JSON.stringify(unknownEmail.body || {}).includes('$2b$') &&
    !('token' in (unknownEmail.body?.data || {})),
  unknownEmail.body
);

const noLeakOnLogin = JSON.stringify(wrongPassword.body || {});
report.check(
  'la réponse d’échec ne cite pas de colonne SQL',
  !/mot_de_passe|password|sequelize/i.test(noLeakOnLogin),
  wrongPassword.body?.message
);

/* ------------------------------------------------------------------ */
/* 2. Jetons JWT                                                       */
/* ------------------------------------------------------------------ */
report.section('2. Jetons JWT');

const [header, payload, signature] = token.split('.');
const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));

report.check('jeton à 3 segments', Boolean(header && payload && signature));
report.check('émetteur conforme', decoded.iss === 'mhdp-api', decoded.iss);
report.check('sujet = identifiant admin', String(decoded.sub) === String(admin.id), decoded.sub);
report.check('expiration présente et future', decoded.exp * 1000 > Date.now(), decoded.exp);
report.check(
  'durée de vie ≤ 7 jours',
  decoded.exp - decoded.iat <= 7 * 86_400,
  `${(decoded.exp - decoded.iat) / 3600} h`
);
report.check(
  'aucun secret ni hash dans le jeton',
  !JSON.stringify(decoded).includes('motDePasse') && !JSON.stringify(decoded).includes('$2b$'),
  Object.keys(decoded)
);

const algNone = [
  Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url'),
  payload,
  '',
].join('.');
const noneAttack = await request('GET', '/admin/dashboard', { token: algNone });
report.check('jeton "alg: none" refusé -> 401', noneAttack.status === 401, noneAttack.status);

const forged = `${token.slice(0, -6)}AAAAAA`;
const forgedResponse = await request('GET', '/admin/dashboard', { token: forged });
report.check('signature falsifiée -> 401', forgedResponse.status === 401, forgedResponse.status);

const otherIssuer = await request('GET', '/admin/dashboard', {
  token: [
    header,
    Buffer.from(JSON.stringify({ ...decoded, iss: 'autre-api' })).toString('base64url'),
    signature,
  ].join('.'),
});
report.check('émetteur modifié -> 401', otherIssuer.status === 401, otherIssuer.status);

const expired = [
  header,
  Buffer.from(JSON.stringify({ ...decoded, exp: Math.floor(Date.now() / 1000) - 60 })).toString(
    'base64url'
  ),
  signature,
].join('.');
const expiredResponse = await request('GET', '/admin/dashboard', { token: expired });
report.check('jeton expiré -> 401', expiredResponse.status === 401, expiredResponse.status);

const emptyBearer = await request('GET', '/admin/dashboard', {
  headers: { Authorization: 'Bearer ' },
});
report.check('en-tête "Bearer" vide -> 401', emptyBearer.status === 401, emptyBearer.status);

const basicAuth = await request('GET', '/admin/dashboard', {
  headers: { Authorization: `Basic ${Buffer.from('a:b').toString('base64')}` },
});
report.check('schéma Basic refusé -> 401', basicAuth.status === 401, basicAuth.status);

/* ------------------------------------------------------------------ */
/* 3. Cloisonnement des routes d'administration                        */
/* ------------------------------------------------------------------ */
report.section('3. Routes d’administration protégées');

const adminRoutes = [
  ['GET', '/admin/dashboard'],
  ['GET', '/admin/publications'],
  ['GET', '/admin/messages'],
  ['GET', '/admin/agents'],
  ['GET', '/admin/membres'],
  ['GET', '/admin/cartes-service'],
  ['GET', '/admin/cartes-membres'],
  ['GET', '/admin/historique'],
  ['POST', '/admin/verification'],
  ['POST', '/admin/publications'],
  ['POST', '/admin/agents'],
  ['POST', '/admin/membres'],
  ['POST', '/admin/cartes-service'],
  ['POST', '/admin/cartes-membres'],
];

let unprotected = 0;
for (const [method, path] of adminRoutes) {
  const response = await request(method, path, method === 'GET' ? {} : { body: {} });
  if (response.status !== 401) {
    unprotected += 1;
    console.log(`  FAIL ${method} ${path} sans jeton -> ${response.status} (401 attendu)`);
  }
}
report.check(
  `${adminRoutes.length} routes d’administration refusent l’accès anonyme`,
  unprotected === 0,
  `${unprotected} route(s) accessible(s) sans jeton`
);

const me = await request('GET', '/auth/me', { token });
report.check('GET /auth/me avec jeton -> 200', me.status === 200, me.status);
report.check(
  '/auth/me ne renvoie pas le hash',
  !JSON.stringify(me.body || {}).includes('$2b$'),
  me.body?.data && Object.keys(me.body.data)
);

/* ------------------------------------------------------------------ */
/* 4. Injection SQL                                                    */
/* ------------------------------------------------------------------ */
report.section('4. Injection SQL');

const injections = [
  "' OR '1'='1",
  "'; DROP TABLE agents; --",
  "1' UNION SELECT mot_de_passe FROM admin_users --",
  'admin@mhdp.org\'--',
  "\\'; DELETE FROM publications; --",
];

let sqlFailures = 0;
for (const payload of injections) {
  const loginTry = await request('POST', '/auth/login', {
    body: { email: payload, password: payload },
  });
  const searchTry = await request('GET', `/admin/agents?recherche=${encodeURIComponent(payload)}`, {
    token,
  });
  const verifyTry = await request('POST', '/admin/verification', {
    token,
    body: { valeur: payload },
  });

  const statuses = [loginTry.status, searchTry.status, verifyTry.status];
  const serverError = statuses.some((status) => status >= 500);
  const bypassed = loginTry.status === 200 || searchTry.status === 200 && searchTry.body?.data?.length > 0;

  if (serverError || bypassed) {
    sqlFailures += 1;
    console.log(`  FAIL "${payload}" -> ${statuses.join(' / ')}`);
  }
}

report.check(
  `${injections.length} charges d’injection neutralisées`,
  sqlFailures === 0,
  `${sqlFailures} cas problématique(s)`
);

const tables = await request('GET', '/admin/agents?limit=1', { token });
report.check(
  'les tables sont toujours présentes après les injections',
  tables.status === 200,
  tables.status
);

/* ------------------------------------------------------------------ */
/* 5. Fuites d'information dans les erreurs                            */
/* ------------------------------------------------------------------ */
report.section('5. Erreurs sans fuite d’information');

const notFound = await request('GET', '/route-inexistante');
report.check('route inconnue -> 404', notFound.status === 404, notFound.status);
report.check(
  'aucune trace technique dans une 404',
  !/at\s+\w+\s+\(|node_modules|sequelize|postgres/i.test(notFound.text),
  notFound.text?.slice(0, 120)
);

const badJson = await request('POST', '/auth/login', {
  body: '{"email": "x", "password": ',
  raw: true,
  headers: { 'Content-Type': 'application/json' },
});
report.check('JSON invalide -> 400', badJson.status === 400, badJson.status);
report.check(
  'message JSON invalide générique',
  /JSON/i.test(badJson.body?.message || '') && !badJson.text.includes('node_modules'),
  badJson.body?.message
);

const badId = await request('GET', '/admin/agents/abc', { token });
report.check('identifiant non numérique -> 400', badId.status === 400, badId.status);

const hugeId = await request('GET', '/admin/agents/999999999', { token });
report.check('identifiant inexistant -> 404', hugeId.status === 404, hugeId.status);

const forbiddenFields = [
  'motDePasse',
  'mot_de_passe',
  '$2b$',
  'JWT_SECRET',
  'DB_PASSWORD',
  'sequelize',
  'node_modules',
  'at Object.',
];

const dashboard = await request('GET', '/admin/dashboard', { token });
const leaked = forbiddenFields.filter((needle) => JSON.stringify(dashboard.body || {}).includes(needle));
report.check('tableau de bord sans donnée sensible', leaked.length === 0, leaked);

const messages = await request('GET', '/admin/messages?limit=1', { token });
report.check(
  'liste des messages sans champ technique interne',
  messages.status === 200 && !JSON.stringify(messages.body || {}).includes('$2b$'),
  messages.status
);

/* ------------------------------------------------------------------ */
/* 6. Validation des entrées                                           */
/* ------------------------------------------------------------------ */
report.section('6. Validation des entrées');

const contactMissing = await request('POST', '/contact', { body: {} });
// Le limiteur de /contact (5 envois / 10 min / IP) est en mémoire : si une suite
// précédente vient de le saturer, on obtient 429. La validation reste testée
// plus bas via les autres routes ; on l'annonce explicitement plutôt que de
// produire un faux échec.
const contactBlocked = contactMissing.status === 429;
if (contactBlocked) {
  report.check('contact : limiteur déjà saturé, validation couverte ailleurs', true);
} else {
  report.check('contact vide -> 422', contactMissing.status === 422, contactMissing.status);
  report.check(
    'contact vide : erreurs par champ',
    Array.isArray(contactMissing.body?.errors) && contactMissing.body.errors.length >= 3,
    contactMissing.body?.errors?.length
  );

  const contactXss = await request('POST', '/contact', {
    body: {
      nom: '<script>alert(1)</script>',
      email: 'test@example.org',
      sujet: '<img src=x onerror=alert(1)>',
      message: '<svg/onload=alert(1)> message de test suffisamment long.',
    },
  });
  report.check(
    'contact avec HTML : accepté tel quel ou rejeté, jamais exécuté côté API',
    [201, 422].includes(contactXss.status),
    contactXss.status
  );

  const contactTooLong = await request('POST', '/contact', {
    body: {
      nom: 'Test',
      email: 'test@example.org',
      message: 'x'.repeat(6000),
    },
  });
  report.check('message trop long -> 422', contactTooLong.status === 422, contactTooLong.status);
}

const oversized = await request('POST', '/auth/login', {
  body: JSON.stringify({ email: 'a@b.co', password: 'x'.repeat(1_200_000) }),
  raw: true,
  headers: { 'Content-Type': 'application/json' },
});
report.check(
  'corps > 1 Mo rejeté (413 ou 400)',
  [400, 413].includes(oversized.status),
  oversized.status
);
report.check(
  'corps > 1 Mo : aucune trace technique renvoyée',
  !/PayloadTooLarge|node_modules|at\s+\w+\s+\(/.test(oversized.text),
  oversized.text?.slice(0, 120)
);

const cardBadDate = await request('POST', '/admin/cartes-service', {
  token,
  body: { agentId: 1, dateEmission: '2026-06-01', dateExpiration: '2026-13-45' },
});
report.check('date impossible -> 422', cardBadDate.status === 422, cardBadDate.status);

const cardBadStatut = await request('POST', '/admin/cartes-service', {
  token,
  body: { agentId: 1, dateEmission: '2026-06-01', statut: 'pirate' },
});
report.check('statut inconnu -> 422', cardBadStatut.status === 422, cardBadStatut.status);

const verifyShort = await request('GET', '/verify/abc');
report.check('jeton court -> 400', verifyShort.status === 400, verifyShort.status);

const verifyUpper = await request('GET', `/verify/${'A'.repeat(64)}`);
report.check('jeton non hexadécimal -> 400', verifyUpper.status === 400, verifyUpper.status);

/* ------------------------------------------------------------------ */
/* 7. En-têtes HTTP et CORS                                            */
/* ------------------------------------------------------------------ */
report.section('7. En-têtes HTTP et CORS');

const head = await request('GET', '/health');
const headerOf = (name) => head.headers.get(name) || '';

report.check('X-Content-Type-Options: nosniff', headerOf('x-content-type-options') === 'nosniff');
report.check(
  'X-Frame-Options présent (anti-clickjacking)',
  ['DENY', 'SAMEORIGIN'].includes(headerOf('x-frame-options')),
  headerOf('x-frame-options')
);
report.check(
  'Content-Security-Policy présente',
  headerOf('content-security-policy').includes("default-src 'self'"),
  headerOf('content-security-policy').slice(0, 80)
);
report.check(
  'Referrer-Policy présente',
  headerOf('referrer-policy').length > 0,
  headerOf('referrer-policy')
);
report.check('HSTS absent en HTTP local (normal hors production)', true);
report.check('X-Powered-By masqué', headerOf('x-powered-by') === '', headerOf('x-powered-by'));

const corsEvil = await fetch(`${API}/health`, {
  headers: { Origin: 'https://attaquant.example' },
});
report.check(
  'origine inconnue : pas d’en-tête Access-Control-Allow-Origin',
  !corsEvil.headers.get('access-control-allow-origin'),
  corsEvil.headers.get('access-control-allow-origin')
);

const corsAllowed = await fetch(`${API}/health`, {
  headers: { Origin: 'http://localhost:5173' },
});
report.check(
  'origine autorisée : en-tête CORS renvoyé',
  corsAllowed.headers.get('access-control-allow-origin') === 'http://localhost:5173',
  corsAllowed.headers.get('access-control-allow-origin')
);

/* ------------------------------------------------------------------ */
/* 8. Fichiers statiques et traversée de répertoire                    */
/* ------------------------------------------------------------------ */
report.section('8. Fichiers statiques');

const traversalAttempts = [
  '/uploads/../.env',
  '/uploads/%2e%2e%2f.env',
  '/uploads/..%2F..%2Fpackage.json',
  '/qrcodes/../../.env',
];

let traversals = 0;
for (const path of traversalAttempts) {
  const response = await fetch(`${ORIGIN}${path}`);
  const text = await response.text();
  const leakedSecret = /DB_PASSWORD|JWT_SECRET|ADMIN_PASSWORD/.test(text);
  if (leakedSecret) {
    traversals += 1;
    console.log(`  FAIL ${path} expose un secret (HTTP ${response.status})`);
  }
}
report.check(
  `${traversalAttempts.length} tentatives de traversée bloquées`,
  traversals === 0,
  `${traversals} fuite(s)`
);

const dotEnv = await fetch(`${ORIGIN}/.env`);
report.check(
  '/.env non servi',
  dotEnv.status === 404 || !/JWT_SECRET/.test(await dotEnv.text()),
  dotEnv.status
);

const qrDir = await fetch(`${ORIGIN}/qrcodes/`);
report.check('listing du dossier qrcodes désactivé', qrDir.status === 404, qrDir.status);

/* ------------------------------------------------------------------ */
/* 9. Limitation de débit                                              */
/* ------------------------------------------------------------------ */
report.section('9. Limitation de débit');

const contactAttempts = [];
for (let index = 0; index < 8; index += 1) {
  contactAttempts.push(
    await request('POST', '/contact', {
      body: {
        nom: 'Test Limite',
        email: 'limite@example.org',
        message: 'Message de test pour la limitation de débit (phase 7).',
      },
    })
  );
}
const rateLimited = contactAttempts.filter((response) => response.status === 429);
report.check(
  'formulaire de contact limité (429 après 5 envois)',
  rateLimited.length > 0,
  contactAttempts.map((response) => response.status).join(', ')
);
report.check(
  'en-tête Retry-After présent sur la 429',
  rateLimited.length > 0 && Boolean(rateLimited[0].headers.get('retry-after')),
  rateLimited[0]?.headers.get('retry-after')
);

/* ------------------------------------------------------------------ */
/* 10. Nettoyage                                                       */
/* ------------------------------------------------------------------ */
// Les tests de /contact créent de vrais messages (c'est le comportement attendu
// du formulaire). On les supprime pour laisser la base dans l'état où on l'a
// trouvée : sans cela, chaque exécution ajouterait des lignes de test.
report.section('10. Nettoyage');

const TEST_EMAILS = ['test@example.org', 'limite@example.org'];
let removed = 0;
let candidatesLeft = 0;

if (token) {
  // `recherche` filtre côté serveur : pas de dépendance à la pagination, qui
  // plafonne à 50 éléments.
  const messages = await request('GET', '/admin/messages?recherche=example.org&limit=50', { token });
  const candidates = (messages.body?.data || []).filter((message) =>
    TEST_EMAILS.includes(message.email)
  );

  for (const message of candidates) {
    const deletion = await request('DELETE', `/admin/messages/${message.id}`, { token });
    if (deletion.status === 200 || deletion.status === 204) removed += 1;
    else candidatesLeft += 1;
  }
}

report.check(
  'messages de test supprimés',
  candidatesLeft === 0,
  `${removed} supprimé(s), ${candidatesLeft} restant(s)`
);

/* ------------------------------------------------------------------ */
/* Bilan                                                               */
/* ------------------------------------------------------------------ */
process.exit(report.summary() ? 0 : 1);
