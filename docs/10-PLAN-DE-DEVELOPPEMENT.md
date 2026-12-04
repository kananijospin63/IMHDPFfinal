# 10 - Plan de développement

Principe : un module à la fois, fichier par fichier, avec validation à chaque étape.

| Phase | Contenu | Statut |
|---|---|---|
| 0 | Structure et documentation | Terminée |
| 1 | Configuration technique : Express, Vite, Sequelize, charte, liaison API, sonde de santé | **Terminée** |
| 2 | Modèles, relations, migrations, index | **Terminée** |
| 3 | Authentification admin (modèle, JWT, page de connexion, routes protégées) | **Terminée** |
| 4 | Site public (pages, API, formulaires) | **Terminée** |
| 5 | Administration (tableau de bord, publications, messages, agents, membres, cartes, QR, historique) | **Terminée** |
| 6 | Finalisation des cartes : impression, export, page de vérification publique enrichie | **Terminée** |
| 7 | Tests, sécurité, corrections, documentation finale | **Terminée** |

> Note : l'analyse du code PHP/MySQL d'origine reste à faire (sources non fournies).
> Les tables imposées par le cahier de mission (`admin_users`, `messages`, `publications`,
> `agents`, `cartes_service`, `historique_cartes`, `membres`, `cartes_membres`,
> `historique_cartes_membres`) ont servi de base à la phase 2 ; la doc 05 décrit le schéma
> retenu et les points restant à confirmer.

## Phase 7 — livré

### Suites de vérification automatisées (`backend/tests/`)
Quatre suites d'intégration, sans dépendance de test à installer (`fetch` natif de Node),
toutes exécutables contre une API réellement démarrée et une base réelle.

| Suite | Commande | Assertions |
| --- | --- | --- |
| Sécurité | `npm run test:security` | 55 |
| API administration | `npm run test:admin` | 63 |
| Vérification publique | `npm run test:public` | 48 |
| Robustesse | `npm run test:robustness` | 8 sections |
| **Ensemble** | `npm test` | **174** |

- `helpers.mjs` : client HTTP, compteurs d'assertions, connexion, utilitaires de date.
- `run-all.mjs` : orchestrateur séquentiel (processus séparés), récapitulatif et code de
  sortie agrégé (`0` vert, `1` échec, `2` prérequis manquants).
- Chaque suite est **autonome** (suffixes aléatoires, aucun jeton ni identifiant codé en
  dur), **ré-exécutable** (deux passes consécutives sans redémarrage : 0 échec) et
  **propre** (elle supprime ses données, y compris les messages créés via `/contact`).
- `tests/README.md` documente prérequis, variables d'environnement et principes.

### Revue de sécurité (résultats)
- **Authentification** : bcrypt coût 12, comparaison à temps constant sur hash factice
  pour un e-mail inconnu, 401 générique sans distinction e-mail/mot de passe.
- **Jetons JWT** : `issuer` et expiration vérifiés ; `alg: none`, signature falsifiée,
  jeton d'un autre émetteur, jeton expiré et en-tête `Basic` tous rejetés.
- **Routes protégées** : les 14 routes d'administration testées renvoient 401 sans jeton ;
  l'administrateur est rechargé à chaque requête et son champ `actif` contrôlé.
- **Injections SQL** : 5 charges utiles (`' OR 1=1`, `'; DROP …`, commentaires, unions)
  neutralisées par les requêtes paramétrées de Sequelize.
- **Validation** : contrôle côté serveur systématique (422 avec erreurs par champ) en plus
  du contrôle côté client.
- **Uploads** : liste blanche MIME (jpeg/png/webp/gif), limite de taille, noms de fichiers
  régénérés, garde anti-évasion de chemin.
- **En-têtes** : Helmet (CSP `default-src 'self'`, `X-Frame-Options`, `nosniff`,
  `Referrer-Policy`), `X-Powered-By` masqué, CORS par liste blanche (origine inconnue
  sans en-tête `Access-Control-Allow-Origin`).
- **Fichiers statiques** : 4 tentatives de traversée bloquées, `/.env` non servi, listing
  du dossier `qrcodes` désactivé.
- **Limitation de débit** : 429 + `Retry-After` sur `/contact` et sur la connexion.
- **Aucun secret** dans les réponses (mot de passe, hash, `JWT_SECRET`, chaîne de
  connexion, trace technique).
- **Frontend** : audit XSS — zéro occurrence de `innerHTML`, `dangerouslySetInnerHTML`,
  `eval(` ou `new Function(` dans `frontend/src/`.

### Corrections apportées
1. **Corps de requête trop volumineux → 500 avec trace** (`error.middleware.js`).
   `express.json({ limit: '1mb' })` levait `PayloadTooLargeError`, normalisée en 500 :
   fuite de la pile technique en développement, erreur générique trompeuse en production.
   Ajout d'une branche `entity.too.large` / statut 413 → `413 Requête trop volumineuse.`,
   avec assertion dédiée vérifiant l'absence de pile dans la réponse.
2. **Ordre de suppression dans les tests** (défaut de conception des suites, pas de
   l'application). `cartes_service.agent_id` et `cartes_membres.membre_id` sont en
   `ON DELETE CASCADE` : supprimer un agent ou un membre efface ses cartes sans passer par
   l'endpoint carte ni par l'historique. Les nettoyages suppriment donc désormais les
   cartes **avant** leur propriétaire. Ce comportement du schéma est réel et documenté.
3. **Robustesse des suites** : `fetch` (undici) interdit un corps sur `GET`/`HEAD` (levée
   `TypeError`), le helper ignore silencieusement le corps dans ce cas ; les dates
   « du jour » sont calculées en heure locale (`localIso()`) et non en UTC, faute de quoi
   une carte créée le matin apparaissait expirée.

### Robustesse
- 19 filtres et paginations d'administration, 8 identifiants de route invalides, 9 routes
  publiques aux paramètres aberrants, 10 charges utiles inattendues, 6 méthodes HTTP
  inattendues : **aucune réponse 5xx**. Les erreurs sortent en 400/404/422 avec un message
  en français.
- Sonde `GET /health` : 200, état de la base, sans révéler la chaîne de connexion.

### Non-régression frontend
- `npm run test:e2e:public` : 17 assertions (formulaire, jeton invalide, carte révoquée,
  carte active, captures, aucune exception JavaScript).
- `npm run test:e2e:print` : 14 assertions (connexion, fiche carte, aperçu d'impression,
  format CR80 recto/verso, QR, aucune exception).
- `npm run build` : 161 modules transformés, aucune erreur ni avertissement.

## Phase 7 — ce qui reste ouvert
- Les suites tournent sur l'instance PostgreSQL temporaire (port 55432, base `mhdp_test`) :
  elles sont à rejouer sur la base réelle après `npm run db:migrate` / `db:seed`.
- **Côté serveur, à faire** : créer le rôle `mhdp` et la base, définir `DB_PASSWORD` et
  `JWT_SECRET` (≥ 32 caractères, obligatoire en production), puis migrer et seeder.
- Pas de tests unitaires isolés (services seuls) ni de mesure de couverture : la stratégie
  retenue est l'intégration HTTP de bout en bout, qui couvre les mêmes chemins avec la
  base réelle.
- Les textes institutionnels du site public restent dans `frontend/src/utils/content.js`.
- L'analyse du code PHP/MySQL d'origine reste à faire (sources non fournies).

## Phase 6 — livré
- Carte imprimable au format réel CR80 (85,6 × 54 mm) : recto (identité du titulaire,
  numéro, dates, QR Code de 21 mm) et verso (mentions légales, consigne en cas de perte,
  adresse de vérification). Composant unique `CardPrintable`, palette officielle MHDP.
- Aperçu d'impression côté administration (bouton « Imprimer » sur la fiche carte), avec
  avertissement lorsque la carte n'est plus active. Impression via `window.print()` et une
  feuille `@media print` qui isole la carte du reste de l'interface : aucune bibliothèque
  PDF n'est ajoutée au bundle.
- Impression du justificatif de vérification depuis la page publique.
- Page de vérification publique enrichie : horodatage serveur de la vérification, émetteur,
  matricule du titulaire, QR Code de contrôle, motif de révocation, alerte d'expiration
  proche et jours restants.
- Chaque consultation publique d'un QR Code est journalisée dans l'historique de la carte
  (action `verification`, sans administrateur).

## Phase 6 — ce qui reste ouvert
- L'export PDF passe par la boîte d'impression du navigateur (« Enregistrer au format
  PDF ») : il n'y a pas de génération PDF côté serveur. Un flux d'impression par lot
  (planche de plusieurs cartes) n'est pas prévu.
- L'impression suppose un PDF compatible `print-color-adjust` (navigateurs modernes) ;
  sur les anciens moteurs, les aplans de fond ne sont pas garantis.

## Phase 5 — livré
- Back-office complet sous `/api/admin` (38 routes protégées) et 15 écrans React
  (16 fichiers de page, dont un fichier de routes partagées pour les cartes).
- Publications : CRUD, upload d'image de couverture, publication/dépublication, slug unique.
- Messages : liste, détail avec passage automatique en `lu`, archivage, suppression.
- Agents et membres : CRUD complet avec photo, statut, recherche et filtre.
- Cartes de service et de membres : émission (numéro + jeton + QR générés côté serveur),
  mise à jour des dates, révocation définitive, régénération du QR, suppression.
- Vérification par numéro ou jeton, journalisée ; historique unifié filtrable par type
  et par action.
- Tableau de bord alimenté par des agrégats réels.

## Phase 5 — ce qui reste ouvert
- La vérification a été faite sur une instance PostgreSQL temporaire (port 55432, base
  `mhdp_test`) : elle est à rejouer sur la base réelle après `npm run db:migrate` / `db:seed`.
- Le rôle `mhdp` et la base de production restent à créer côté serveur, avec `DB_PASSWORD`.
- Les cartes importées sans QR Code peuvent être réparées via « Régénérer le QR Code ».

## Correction apportée en phase 6
- Le hook `useApiResource` dépouillait mal l'enveloppe `{ data, meta }` renvoyée par
  `adminService` : le tableau de bord d'administration plantait et les fiches carte et
  message affichaient des champs vides. Le hook normalise désormais l'enveloppe, comme le
  fait déjà `useAdminList`. Vérifié par test navigateur (14 assertions sur la fiche carte).

## Phase 4 — ce qui reste ouvert
- Les textes institutionnels (présentation, mission/vision/valeurs, domaines, démarche) sont
  dans `frontend/src/utils/content.js` et doivent être remplacés par les contenus officiels
  MHDP, ou basculés en base si le besoin de les administrer est confirmé.
- Aucune donnée de démonstration n'est livrée : le site public reste vide tant que les
  migrations/seeders ne sont pas exécutés et que des publications ne sont pas créées.

## Critères de fin de phase
Fonctionnalité testée manuellement, documentation mise à jour, code relu et commité.
