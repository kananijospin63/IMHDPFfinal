// Suite de contrat — vérification publique d'une carte (phase 6).
//
// Contrairement à la version de la phase 6, cette suite ne dépend pas de jetons
// codés en dur : elle émet elle-même une carte active, une carte révoquée et une
// carte de membre, vérifie la charge utile publique, puis supprime ses données.
//
// Usage : node tests/verify-public-verification.mjs
// Prérequis : API démarrée, MHDP_TEST_EMAIL / MHDP_TEST_PASSWORD.

import {
  addDays,
  assertApiUp,
  createReporter,
  localIso,
  loginOrExit,
  randomSuffix,
  request,
} from './helpers.mjs';

await assertApiUp();
const report = createReporter('Suite de contrat — vérification publique');
const { token } = await loginOrExit();

// Les dates de carte sont comparées à la date locale du serveur : on aligne le jeu
// de données sur la même référence pour éviter un décalage UTC/local d'un jour.
const TODAY = localIso();
const suffix = randomSuffix(6).toUpperCase();
const cleanup = [];
const isOwner = (path) => path === '/admin/agents' || path === '/admin/membres';

/* ------------------------------------------------------------------ */
/* Jeu de données                                                      */
/* ------------------------------------------------------------------ */
report.section('Jeu de données');

const agent = await request('POST', '/admin/agents', {
  token,
  body: {
    matricule: `AG-VERIF-${suffix}`,
    nom: 'Traoré',
    prenom: 'Moussa',
    fonction: 'Agent de terrain',
    service: 'Protection',
    statut: 'actif',
  },
});
const agentId = agent.body?.data?.id;
cleanup.push(['/admin/agents', agentId]);
report.check('agent de test créé', Boolean(agentId), agent.status);

const activeCard = await request('POST', '/admin/cartes-service', {
  token,
  body: { agentId, dateEmission: TODAY, dateExpiration: addDays(TODAY, 400) },
});
const active = activeCard.body?.data;
cleanup.push(['/admin/cartes-service', active?.id]);
report.check('carte de service active émise', Boolean(active?.token), activeCard.status);

const revokedCard = await request('POST', '/admin/cartes-service', {
  token,
  body: { agentId, dateEmission: TODAY, dateExpiration: addDays(TODAY, 400) },
});
const revoked = revokedCard.body?.data;
cleanup.push(['/admin/cartes-service', revoked?.id]);
report.check('seconde carte émise', Boolean(revoked?.token), revokedCard.status);

await request('POST', `/admin/cartes-service/${revoked?.id}/revoquer`, {
  token,
  body: { motifRevocation: 'Perte déclarée par le titulaire.' },
});

const membre = await request('POST', '/admin/membres', {
  token,
  body: {
    matricule: `MB-VERIF-${suffix}`,
    nom: 'Sow',
    prenom: 'Fatou',
    qualite: 'Membre fondatrice',
    statut: 'actif',
  },
});
const membreId = membre.body?.data?.id;
cleanup.push(['/admin/membres', membreId]);

const membreCard = await request('POST', '/admin/cartes-membres', {
  token,
  body: { membreId, dateEmission: TODAY, dateExpiration: addDays(TODAY, 200) },
});
const membreCarte = membreCard.body?.data;
cleanup.push(['/admin/cartes-membres', membreCarte?.id]);
report.check('carte de membre émise', Boolean(membreCarte?.token), membreCard.status);

const expiredCard = await request('POST', '/admin/cartes-service', {
  token,
  body: { agentId, dateEmission: addDays(TODAY, -400), dateExpiration: addDays(TODAY, -10) },
});
const expired = expiredCard.body?.data;
cleanup.push(['/admin/cartes-service', expired?.id]);
report.check('carte échue émise', Boolean(expired?.token), expiredCard.status);

/* ------------------------------------------------------------------ */
/* 1. Carte de service active                                          */
/* ------------------------------------------------------------------ */
report.section('1. Carte de service active — charge utile enrichie');

const activeResponse = await request('GET', `/verify/${active?.token}`);
const a = activeResponse.body?.data;

report.check('HTTP 200', activeResponse.status === 200, activeResponse.status);
report.check('valide === true', a?.valide === true, a?.valide);
report.check('statut === active', a?.statut === 'active', a?.statut);
report.check('numeroCarte exposé', a?.numeroCarte === active?.numeroCarte, a?.numeroCarte);
report.check('type === agent', a?.type === 'agent', a?.type);
report.check('typeLibelle === « Carte de service »', a?.typeLibelle === 'Carte de service', a?.typeLibelle);
report.check('qrCodePath exposé', typeof a?.qrCodePath === 'string' && a.qrCodePath.startsWith('/qrcodes/'), a?.qrCodePath);
report.check(
  'verifieLe ISO valide et proche de maintenant',
  Boolean(a?.verifieLe) &&
    !Number.isNaN(Date.parse(a.verifieLe)) &&
    Math.abs(Date.now() - Date.parse(a.verifieLe)) < 60_000,
  a?.verifieLe
);
report.check('emetteur.nom', a?.emetteur?.nom === 'Mission for Human Dignity and Protection', a?.emetteur?.nom);
report.check('emetteur.sigle === MHDP', a?.emetteur?.sigle === 'MHDP', a?.emetteur?.sigle);
report.check('titulaire.matricule présent', a?.titulaire?.matricule === `AG-VERIF-${suffix}`, a?.titulaire?.matricule);
report.check('titulaire.fonction présent', a?.titulaire?.fonction === 'Agent de terrain', a?.titulaire?.fonction);
report.check('joursRestants numérique', typeof a?.joursRestants === 'number', a?.joursRestants);
report.check('motifRevocation null si valide', a?.motifRevocation === null, a?.motifRevocation);

/* ------------------------------------------------------------------ */
/* 2. Aucune fuite de données internes                                 */
/* ------------------------------------------------------------------ */
report.section('2. Aucune fuite de données internes');

const raw = JSON.stringify(a || {});
// Le QR Code contient le jeton dans son nom de fichier (`/qrcodes/<token>.png`) :
// on compare donc la charge utile hors ce chemin, qui est volontairement exposé
// pour permettre la comparaison avec le code imprimé sur la carte physique.
const rawWithoutQr = JSON.stringify({ ...a, qrCodePath: null });
report.check('le jeton brut n’apparaît pas ailleurs que dans le chemin du QR Code',
  !rawWithoutQr.includes(active?.token),
  'jeton exposé'
);
report.check('aucun identifiant interne de carte', !('id' in (a || {})), Object.keys(a || {}));
report.check('aucun identifiant de titulaire', !('id' in (a?.titulaire || {})), Object.keys(a?.titulaire || {}));
report.check('aucun compte administrateur', !/admin|motDePasse|email/i.test(raw), raw.slice(0, 120));
report.check(
  'ni email ni téléphone du titulaire',
  !a?.titulaire?.email && !a?.titulaire?.telephone,
  Object.keys(a?.titulaire || {})
);

/* ------------------------------------------------------------------ */
/* 3. Carte révoquée                                                   */
/* ------------------------------------------------------------------ */
report.section('3. Carte révoquée');

const revokedResponse = await request('GET', `/verify/${revoked?.token}`);
const r = revokedResponse.body?.data;
report.check('HTTP 200', revokedResponse.status === 200, revokedResponse.status);
report.check('valide === false', r?.valide === false, r?.valide);
report.check('statut === revoquee', r?.statut === 'revoquee', r?.statut);
report.check('motifRevocation exposé', r?.motifRevocation === 'Perte déclarée par le titulaire.', r?.motifRevocation);

/* ------------------------------------------------------------------ */
/* 4. Carte échue                                                      */
/* ------------------------------------------------------------------ */
report.section('4. Carte échue');

const expiredResponse = await request('GET', `/verify/${expired?.token}`);
const e = expiredResponse.body?.data;
report.check('HTTP 200', expiredResponse.status === 200, expiredResponse.status);
report.check('valide === false', e?.valide === false, e?.valide);
report.check('statut effectif === expiree', e?.statut === 'expiree', e?.statut);
report.check('joursRestants négatif', typeof e?.joursRestants === 'number' && e.joursRestants < 0, e?.joursRestants);
report.check('expireBientot désactivé une fois échue', e?.expireBientot === false, e?.expireBientot);

/* ------------------------------------------------------------------ */
/* 5. Carte de membre                                                  */
/* ------------------------------------------------------------------ */
report.section('5. Carte de membre');

const membreResponse = await request('GET', `/verify/${membreCarte?.token}`);
const m = membreResponse.body?.data;
report.check('HTTP 200', membreResponse.status === 200, membreResponse.status);
report.check('type === membre', m?.type === 'membre', m?.type);
report.check('typeLibelle === « Carte de membre »', m?.typeLibelle === 'Carte de membre', m?.typeLibelle);
report.check('numeroCarte CM-AAAA-NNNN', /^CM-\d{4}-\d{4}$/.test(m?.numeroCarte || ''), m?.numeroCarte);
report.check('qualité du titulaire exposée', m?.titulaire?.qualite === 'Membre fondatrice', m?.titulaire?.qualite);
report.check('cohérence valide <-> statut', m?.valide === (m?.statut === 'active'), `${m?.valide}/${m?.statut}`);

/* ------------------------------------------------------------------ */
/* 6. Jetons inconnus et malformés                                     */
/* ------------------------------------------------------------------ */
report.section('6. Jetons inconnus et malformés');

const unknown = await request('GET', `/verify/${'d'.repeat(64)}`);
report.check('jeton inconnu -> 404', unknown.status === 404, unknown.status);

const short = await request('GET', '/verify/abc');
report.check('jeton trop court -> 400', short.status === 400, short.status);

const upper = await request('GET', `/verify/${'A'.repeat(64)}`);
report.check('jeton non hexadécimal -> 400', upper.status === 400, upper.status);

const injected = await request('GET', `/verify/${encodeURIComponent("' OR '1'='1")}`);
report.check('jeton avec injection SQL -> 400', injected.status === 400, injected.status);

const unknownLeak = await request('GET', `/verify/${'e'.repeat(64)}`);
report.check(
  'la 404 ne révèle pas de détail interne',
  !/sequelize|sql|select/i.test(unknownLeak.text),
  unknownLeak.text?.slice(0, 100)
);

/* ------------------------------------------------------------------ */
/* 7. Journalisation des consultations                                 */
/* ------------------------------------------------------------------ */
report.section('7. Journalisation des consultations');

const beforeHistory = await request('GET', `/admin/cartes-service/${active?.id}`, { token });
const countBefore = (beforeHistory.body?.data?.historiques || []).filter(
  (entry) => entry.action === 'verification'
).length;

await request('GET', `/verify/${active?.token}`);

const afterHistory = await request('GET', `/admin/cartes-service/${active?.id}`, { token });
const verifications = (afterHistory.body?.data?.historiques || []).filter(
  (entry) => entry.action === 'verification'
);
report.check(
  'chaque consultation publique ajoute une entrée d’historique',
  verifications.length > countBefore,
  `${countBefore} -> ${verifications.length}`
);
report.check(
  'les consultations publiques sont tracées sans administrateur',
  verifications.some((entry) => entry.admin === null),
  verifications.map((entry) => entry.admin?.id ?? null)
);
report.check(
  'commentaire explicite sur l’origine publique',
  verifications.some((entry) => /publique/i.test(entry.commentaire || '')),
  verifications[0]?.commentaire
);

/* ------------------------------------------------------------------ */
/* 8. Nettoyage                                                        */
/* ------------------------------------------------------------------ */
report.section('8. Nettoyage');

// L'ordre compte : `cartes_service.agent_id` et `cartes_membres.membre_id` sont en
// ON DELETE CASCADE. Les cartes doivent donc être supprimées AVANT leur titulaire ;
// sinon le titulaire efface ses cartes sans passer par l'endpoint dédié et les
// suppressions suivantes répondent 404.
cleanup.sort((a, b) => Number(isOwner(a[0])) - Number(isOwner(b[0])));

let deleted = 0;
let attempted = 0;
for (const [path, id] of cleanup) {
  if (!id) continue;
  attempted += 1;
  const response = await request('DELETE', `${path}/${id}`, { token });
  if (response.status === 200) deleted += 1;
  else console.log(`  info ${path}/${id} -> ${response.status} : ${response.body?.message}`);
}
report.check(
  `${attempted} enregistrements de test supprimés`,
  deleted === attempted,
  `${deleted}/${attempted}`
);

process.exit(report.summary() ? 0 : 1);
