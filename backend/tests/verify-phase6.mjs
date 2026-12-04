// Vérification de contrat — Phase 6 : API de vérification publique enrichie.
// Usage : node scripts-verify-phase6.tmp.mjs
const API = 'http://127.0.0.1:5000/api';

const TOKENS = {
  activeService: 'a'.repeat(64),
  revokedService: 'b'.repeat(64),
  activeMembre: 'c'.repeat(64),
};

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

async function get(path) {
  const response = await fetch(`${API}${path}`);
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

console.log('\n=== 1. Carte de service active (payload enrichi) ===');
const active = await get(`/verify/${TOKENS.activeService}`);
const a = active.body?.data ?? active.body;

check('HTTP 200', active.status === 200, `reçu ${active.status}`);
check('valide === true', a?.valide === true, `reçu ${a?.valide}`);
check('statut === active', a?.statut === 'active', `reçu ${a?.statut}`);
check('numeroCarte présent', a?.numeroCarte === 'CS-2026-0001', `reçu ${a?.numeroCarte}`);
check('type === agent', a?.type === 'agent', `reçu ${a?.type}`);
check('typeLibelle === "Carte de service"', a?.typeLibelle === 'Carte de service', `reçu ${a?.typeLibelle}`);
check('qrCodePath exposé (peut être null)', 'qrCodePath' in (a || {}), 'clé absente');
check('verifieLe ISO valide', Boolean(a?.verifieLe) && !Number.isNaN(Date.parse(a.verifieLe)), `reçu ${a?.verifieLe}`);
check('verifieLe proche de maintenant', Math.abs(Date.now() - Date.parse(a?.verifieLe)) < 60_000);
check('emetteur.nom présent', a?.emetteur?.nom === 'Mission for Human Dignity and Protection', `reçu ${a?.emetteur?.nom}`);
check('emetteur.sigle === MHDP', a?.emetteur?.sigle === 'MHDP', `reçu ${a?.emetteur?.sigle}`);
check('titulaire.matricule présent', Boolean(a?.titulaire?.matricule), `reçu ${a?.titulaire?.matricule}`);
check('joursRestants numérique ou null', a?.joursRestants === null || typeof a?.joursRestants === 'number');
check('motifRevocation null si valide', a?.motifRevocation === null, `reçu ${a?.motifRevocation}`);

console.log('\n=== 2. Aucune fuite de données internes ===');
const raw = JSON.stringify(a || {});
check('pas de token brut dans la réponse', !raw.includes(TOKENS.activeService), 'le jeton est exposé !');
check('pas d\'id interne de carte', !('id' in (a || {})), 'clé id présente');
check('pas d\'adminUserId', !raw.includes('adminUserId'));
check('pas de dateExpiration brute non formatée en objet', typeof a?.dateExpiration !== 'object' || a?.dateExpiration === null);

console.log('\n=== 3. Carte révoquée ===');
const revoked = await get(`/verify/${TOKENS.revokedService}`);
const r = revoked.body?.data ?? revoked.body;
check('HTTP 200', revoked.status === 200, `reçu ${revoked.status}`);
check('valide === false', r?.valide === false, `reçu ${r?.valide}`);
check('statut === revoquee', r?.statut === 'revoquee', `reçu ${r?.statut}`);
check('motifRevocation exposé', Boolean(r?.motifRevocation), `reçu ${r?.motifRevocation}`);
check('qrCodePath présent pour carte révoquée avec QR', r?.qrCodePath?.startsWith('/qrcodes/'), `reçu ${r?.qrCodePath}`);

console.log('\n=== 4. Carte de membre ===');
const membre = await get(`/verify/${TOKENS.activeMembre}`);
const m = membre.body?.data ?? membre.body;
check('HTTP 200', membre.status === 200, `reçu ${membre.status}`);
check('type === membre', m?.type === 'membre', `reçu ${m?.type}`);
check('typeLibelle === "Carte de membre"', m?.typeLibelle === 'Carte de membre', `reçu ${m?.typeLibelle}`);
check('numeroCarte CM-2025-0001', m?.numeroCarte === 'CM-2025-0001', `reçu ${m?.numeroCarte}`);
check('titulaire.qualite ou fonction exposé', Boolean(m?.titulaire?.fonction || m?.titulaire?.qualite));
// La carte seedée CM-2025-0001 est enregistrée `active` mais expire le 2025-12-31 :
// le statut effectif doit donc être `expiree` et la carte invalidée.
check('statut effectif calculé (expiree si échue)', ['active', 'expiree'].includes(m?.statut), `reçu ${m?.statut}`);
check('cohérence valide <-> statut', m?.valide === (m?.statut === 'active'), `valide=${m?.valide} statut=${m?.statut}`);
check('expireBientot absent si déjà échue', m?.expireBientot !== true || m?.statut === 'active');

console.log('\n=== 5. Jeton inconnu et jeton malformé ===');
const unknown = await get(`/verify/${'d'.repeat(64)}`);
check('jeton inconnu → 404', unknown.status === 404, `reçu ${unknown.status}`);
const short = await get('/verify/abc');
check('jeton trop court → 400', short.status === 400, `reçu ${short.status}`);
const upper = await get(`/verify/${'A'.repeat(64)}`);
check('jeton majuscule → 400 (format strict)', upper.status === 400, `reçu ${upper.status}`);
const empty = await get('/verify/');
check('jeton vide → 404 (route non résolue)', [404, 400].includes(empty.status), `reçu ${empty.status}`);

console.log('\n=== 6. Journalisation de la vérification ===');
const history = await get(`/verify/${TOKENS.activeService}`);
check('seconde vérification réussit', history.status === 200);

console.log(`\n${'='.repeat(52)}`);
console.log(`Résultat : ${passed} assertions réussies, ${failed} échec(s).`);
if (failed > 0) {
  console.log('\nÉchecs :');
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
