# Suites de vérification de l'API — MHDP

Scripts d'intégration qui vérifient le comportement réel de l'API Express contre
une base PostgreSQL réelle. Aucun mock : chaque assertion passe par HTTP et
contrôle la réponse de bout en bout (contrôleur → service → Sequelize → base).

Les scripts sont volontairement écrits en JavaScript pur avec `fetch` natif :
aucune dépendance de test à installer, aucun couplage avec `npm install`.

---

## Prérequis

1. **PostgreSQL démarré** et la base migrée :

   ```bash
   cd backend
   npm run db:migrate
   npm run db:seed          # crée l'administrateur par défaut
   ```

2. **L'API démarrée** sur `http://127.0.0.1:5000` :

   ```bash
   npm start                # ou npm run dev
   ```

   La suite s'arrête avec le code `2` si `GET /health` ne répond pas.

3. **Un administrateur de test** et ses identifiants dans l'environnement :

   ```bash
   # Git Bash / macOS / Linux
   export MHDP_TEST_EMAIL=admin@mhdp.org
   export MHDP_TEST_PASSWORD='MhdpTest2026!'

   # PowerShell
   $env:MHDP_TEST_EMAIL = 'admin@mhdp.org'
   $env:MHDP_TEST_PASSWORD = 'MhdpTest2026!'
   ```

   Les identifiants ne sont **jamais** écrits dans le dépôt : sans eux, les
   suites authentifiées s'arrêtent avec le code `2`.

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `MHDP_TEST_API` | `http://127.0.0.1:5000/api` | URL de base de l'API |
| `MHDP_TEST_EMAIL` | — (requis) | E-mail de l'administrateur de test |
| `MHDP_TEST_PASSWORD` | — (requis) | Mot de passe de l'administrateur de test |

---

## Exécution

```bash
npm test                   # toutes les suites, séquentiellement
npm run test:security      # authentification, JWT, injections, en-têtes, uploads
npm run test:admin         # CRUD administration + cartes + QR + historique
npm run test:public        # vérification publique des cartes
npm run test:robustness    # filtres, identifiants invalides, charges inattendues
npm run test:phase6        # ancienne suite à jeton fixe (conservée pour référence)
```

Codes de sortie : `0` tout est vert, `1` au moins un échec, `2` prérequis
manquants (API arrêtée ou identifiants absents).

`npm test` lance les quatre suites principales dans des processus séparés et
affiche un récapitulatif. L'ordre compte : la suite de sécurité sature
volontairement le limiteur de `/contact` (5 requêtes / 10 min / IP) ; elle passe
donc en premier et la suite d'administration tolère un `/contact` bloqué.

> **Après un `npm test` complet**, redémarrez l'API avant de relancer une suite
> individuelle : les limiteurs de débit sont en mémoire et restent saturés.

---

## Principes de conception

- **Autonomes.** Chaque suite crée les données dont elle a besoin (suffixe
  aléatoire dans les e-mails, numéros et titres) et supprime ce qu'elle a créé.
  Aucun jeton ni identifiant n'est codé en dur, aucune donnée de démonstration
  n'est supposée présente.
- **Ré-exécutables.** Rejouer une suite sur une base déjà utilisée ne casse rien.
- **Nettoyage ordonné.** Les cartes sont supprimées **avant** leur agent ou
  membre propriétaire : `cartes_service.agent_id` et `cartes_membres.membre_id`
  sont en `ON DELETE CASCADE`, donc supprimer un propriétaire efface ses cartes
  silencieusement — les assertions suivantes répondraient alors 404.
- **Dates locales.** Utiliser `localIso()` et non `todayIso()` pour « aujourd'hui » :
  la seconde est en UTC et peut différer d'un jour en début de matinée, ce qui
  fait apparaître des cartes fraîchement créées comme expirées.
- **Pas de fuite de secrets.** Les assertions `leaksNothing()` vérifient qu'aucun
  mot de passe, hash, `JWT_SECRET`, chaîne de connexion ni trace technique
  n'apparaît dans une réponse.

---

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `helpers.mjs` | Client HTTP, compteurs d'assertions, connexion, utilitaires de date |
| `run-all.mjs` | Orchestrateur `npm test` |
| `verify-security.mjs` | Authentification, JWT, accès non autorisé, injections SQL, validation, en-têtes, traversée de répertoire, limitation de débit, nettoyage |
| `verify-admin-api.mjs` | Tableau de bord, publications + upload, messages, agents, cartes de service, membres, cartes de membres, QR, historique, règles métier |
| `verify-public-verification.mjs` | Endpoint public de vérification : carte valide / révoquée / expirée, carte membre, jetons malformés, journalisation |
| `verify-robustness.mjs` | Filtres, pagination, identifiants invalides, charges utiles inattendues, méthodes inattendues — aucune 5xx tolérée |
| `verify-phase6.mjs` | Ancienne suite de la phase 6 (jeton fixe) ; couverture reprise par `verify-public-verification.mjs` |

---

## Écrire une nouvelle suite

```js
import {
  createReporter, request, loginOrExit, assertApiUp,
  randomSuffix, localIso, addDays,
} from './helpers.mjs';

const report = createReporter('Ma suite');
await assertApiUp();
const { token } = await loginOrExit();

report.section('Mon scénario');
const res = await request('GET', '/admin/publications', { token });
report.check('la liste est accessible', res.status === 200, `HTTP ${res.status}`);

process.exit(report.summary() ? 0 : 1);
```

Règles : préfixer les données créées avec un suffixe aléatoire, supprimer dans
l'ordre inverse de la création (cartes avant propriétaires), et toujours
transmettre un `detail` explicite aux assertions qui peuvent échouer.
