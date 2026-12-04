// Lance l'ensemble des suites de vérification de l'API MHDP, une par une.
//
// Les suites sont exécutées séquentiellement et dans un processus séparé :
//   - séquentiellement, car elles partagent la même base et les mêmes compteurs
//     de limitation de débit (le test de sécurité sature volontairement /contact) ;
//   - dans un processus séparé, car chaque suite appelle process.exit() et
//     possède ses propres compteurs.
//
// Usage : npm test
// Variables : MHDP_TEST_API, MHDP_TEST_EMAIL, MHDP_TEST_PASSWORD (voir README.md).

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// `verify-phase6.mjs` n'est pas listé : sa couverture est reprise (et étendue) par
// `verify-public-verification.mjs`, qui crée ses propres cartes au lieu de dépendre
// d'un jeton codé en dur. Il reste disponible via `npm run test:phase6`.
const SUITES = [
  ['Sécurité', 'verify-security.mjs'],
  ['API administration', 'verify-admin-api.mjs'],
  ['Vérification publique', 'verify-public-verification.mjs'],
  ['Robustesse', 'verify-robustness.mjs'],
];

function runSuite(script) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(HERE, script)], {
      stdio: 'inherit',
      env: process.env,
    });
    child.on('exit', (code) => resolve(code ?? 1));
    child.on('error', () => resolve(1));
  });
}

const results = [];

for (const [label, script] of SUITES) {
  console.log(`\n\n########## ${label} — ${script} ##########`);
  const code = await runSuite(script);
  results.push({ label, script, code });
  // Code 2 = prérequis manquants (API arrêtée, identifiants absents) : inutile
  // de lancer les suites suivantes, elles échoueront de la même manière.
  if (code === 2) {
    console.log(`\nPrérequis non satisfaits pour « ${label} » : arrêt des suites.`);
    break;
  }
}

console.log(`\n\n${'#'.repeat(52)}`);
console.log('Récapitulatif');
console.log('#'.repeat(52));

let ok = 0;
let ko = 0;
let skipped = 0;

for (const { label, code } of results) {
  const status = code === 0 ? 'OK   ' : code === 2 ? 'SKIP ' : 'ÉCHEC';
  if (code === 0) ok += 1;
  else if (code === 2) skipped += 1;
  else ko += 1;
  console.log(`  ${status} ${label}`);
}

const notRun = SUITES.length - results.length;
if (notRun > 0) console.log(`  SKIP  ${notRun} suite(s) non exécutée(s)`);

console.log(`\n${ok} suite(s) réussie(s), ${ko} en échec, ${skipped + notRun} non exécutée(s).`);

process.exit(ko === 0 && skipped === 0 && notRun === 0 ? 0 : 1);
