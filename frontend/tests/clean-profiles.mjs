// Supprime les profils Chrome jetables laissés par les tests navigateur.
//
// Les tests ne les suppriment pas eux-mêmes : un `rmSync` récursif sur un profil
// Chrome est peu fiable (processus enfants, verrous, indexation Windows). La
// stratégie retenue est donc :
//   1. déplacer le dossier hors de l'arborescence du projet — un `rename` ne
//      dépend pas du contenu, donc il réussit même si des fichiers sont ouverts ;
//   2. supprimer la copie déplacée, où un échec est sans conséquence.
//
// Sous Windows, `fs.renameSync` peut échouer en `EPERM` sur un profil Chrome
// encore indexé : on bascule alors sur `mv`, qui ne passe pas par les mêmes
// verrous.
//
// Usage : npm run test:e2e:clean

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '.chrome-profiles');
const BIN = path.join(os.tmpdir(), 'mhdp-chrome-profiles');

if (!fs.existsSync(ROOT)) {
  console.log('Aucun profil à supprimer.');
  process.exit(0);
}

const entries = fs.readdirSync(ROOT, { withFileTypes: true }).filter((entry) => entry.isDirectory());

if (entries.length === 0) {
  console.log('Aucun profil à supprimer.');
  process.exit(0);
}

fs.mkdirSync(BIN, { recursive: true });

let removed = 0;
let locked = 0;

for (const entry of entries) {
  const source = path.join(ROOT, entry.name);
  const target = path.join(BIN, `${entry.name}-${Date.now()}`);

  let moved = false;

  try {
    fs.renameSync(source, target);
    moved = true;
  } catch {
    // Repli : `mv` gère les verrous Windows différemment de `fs.renameSync`.
    try {
      execFileSync('mv', [source, target], { stdio: 'ignore' });
      moved = fs.existsSync(target) && !fs.existsSync(source);
    } catch {
      moved = false;
    }
  }

  if (!moved) {
    locked += 1;
    continue;
  }

  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  } catch {
    // Déplacé mais pas supprimé : sans conséquence, le dossier temporaire du
    // système est purgé par l'OS.
  }
  removed += 1;
}

console.log(
  `${removed} profil(s) supprimé(s)${locked ? `, ${locked} verrouillé(s) — relancez plus tard` : ''}.`
);
process.exit(locked === 0 ? 0 : 1);
