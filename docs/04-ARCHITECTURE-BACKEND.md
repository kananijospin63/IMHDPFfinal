# 04 - Architecture backend

Projet Node.js / Express en ES Modules. Dossier : `backend/`.

## Rôle des dossiers (`backend/src/`)
| Dossier / fichier | Rôle |
|---|---|
| `server.js` | Démarrage : dotenv, connexion BD, écoute HTTP |
| `app.js` | Instance Express, middlewares globaux, montage des routes |
| `config/` | Variables d'environnement, connexion Sequelize |
| `models/` | Modèles Sequelize (à définir après validation du schéma) |
| `migrations/` | Migrations de schéma |
| `seeders/` | Données initiales (ex. premier administrateur) |
| `controllers/` | Gestion requête/réponse HTTP |
| `services/` | Logique métier |
| `routes/` | Définition des endpoints, agrégés dans `routes/index.js` |
| `middlewares/` | `auth`, `error`, `upload` |
| `validators/` | Validation des entrées par module |
| `utils/` | JWT, QR Code, helpers |
| `constants/` | Rôles, statuts, messages |

## Dossiers hors `src/`
- `uploads/` : fichiers envoyés (Multer), non versionnés.
- `qrcodes/` : QR Codes générés, non versionnés.
- `tests/` : tests (outil à choisir).

## Flux d'une requête
`Route → Middleware(s) → Validator → Controller → Service → Model → PostgreSQL`

## Conventions
- ES Modules (`import`/`export`), extensions `.js` dans les imports.
- Réponses JSON homogènes (`success`, `data`, `message`).
- Erreurs gérées par `error.middleware.js`.
- Note : `sequelize-cli` exige du CommonJS, d'où `.sequelizerc` et `config/database.cjs`.

## Modèles (phase 2)
| Fichier | Modèle | Table |
|---|---|---|
| `models/adminUser.model.js` | `AdminUser` | `admin_users` |
| `models/publication.model.js` | `Publication` | `publications` |
| `models/message.model.js` | `Message` | `messages` |
| `models/agent.model.js` | `Agent` | `agents` |
| `models/carteService.model.js` | `CarteService` | `cartes_service` |
| `models/historiqueCarte.model.js` | `HistoriqueCarte` | `historique_cartes` |
| `models/membre.model.js` | `Membre` | `membres` |
| `models/carteMembre.model.js` | `CarteMembre` | `cartes_membres` |
| `models/historiqueCarteMembre.model.js` | `HistoriqueCarteMembre` | `historique_cartes_membres` |

`models/index.js` exporte tous les modèles et déclare les associations (voir
[05 - Base de données](05-BASE-DE-DONNEES.md)).

Les migrations sont en `.cjs` : `sequelize-cli` (Umzug 2) charge les fichiers via `require`,
incompatible avec les `.js` d'un projet `"type": "module"`. Les seeders suivent la même règle.

## Authentification (phase 3)
| Fichier | Rôle |
|---|---|
| `utils/jwt.util.js` | Signature / vérification du jeton (sujet, rôle, émetteur) |
| `services/auth.service.js` | Connexion, vérification bcrypt, mise à jour de la dernière connexion |
| `controllers/auth.controller.js` | `POST /auth/login`, `GET /auth/me` |
| `validators/auth.validator.js` | Validation de l'email et du mot de passe |
| `middlewares/auth.middleware.js` | `authenticate` (JWT + rechargement du compte), `requireRole` |
| `middlewares/login-rate-limit.middleware.js` | Limitation des tentatives par IP + email |
| `routes/auth.routes.js` | Montage des routes `/api/auth` |

## Site public (phase 4)
| Fichier | Rôle |
|---|---|
| `services/publication.service.js` | Liste des publications publiées (pagination, filtre catégorie, tri `date_publication` DESC NULLS LAST), détail par slug (404 si non publié, incrément de `vues`), liste des catégories |
| `services/directory.service.js` | Agents et membres actifs, attributs publics restreints (sans email ni téléphone) |
| `services/verification.service.js` | Vérification d'un jeton de carte (cartes de service puis cartes de membres), statut effectif (expiration calculée), 400 si format invalide, 404 si inconnu |
| `controllers/publication.controller.js` | Liste, détail, catégories |
| `controllers/contact.controller.js` | Création d'un message de contact (201, renvoie uniquement `{ id }`, enregistre IP et statut `nouveau`) |
| `controllers/directory.controller.js` | Listes publiques agents / membres |
| `controllers/verification.controller.js` | Résultat de vérification |
| `validators/contact.validator.js` | Nom 2–120, email, téléphone optionnel, sujet ≤ 180, message 10–5000 |
| `utils/pagination.js` | `parsePagination`, `buildPaginationMeta` (page, limit, total, totalPages) |
| `middlewares/rate-limit.middleware.js` | `createRateLimiter({ windowMs, max, message, keyGenerator })` — en mémoire |
| `routes/public.routes.js` | Montage des routes publiques sous `/api` |

Règle de publication : une publication n'est visible que si `statut = 'publie'` **et**
(`date_publication` nulle ou ≤ maintenant). Les brouillons renvoient `404`.

## Administration (phase 5)
Le back-office est monté sous `/api/admin`, entièrement derrière `authenticate` ;
les suppressions passent par `requireRole(SUPER_ADMIN, ADMIN)`.

| Fichier | Rôle |
|---|---|
| `services/admin/publication.service.js` | CRUD publications, slug unique dérivé du titre, suppression de l'image remplacée, `datePublication` posée au passage en ligne, options de filtre |
| `services/admin/message.service.js` | Liste/détail des messages, passage automatique `nouveau` → `lu` à l'ouverture, changement de statut, suppression, comptage par statut |
| `services/admin/agent.service.js` | CRUD agents avec leurs cartes (`include`), nettoyage du fichier photo remplacé ou supprimé |
| `services/admin/membre.service.js` | Idem pour les membres |
| `services/admin/card.service.js` | Cœur du module cartes : `CARD_KINDS` (préfixe, modèles, alias, attributs), statut effectif, sérialisation, liste paginée, création (numéro + jeton + QR), mise à jour, révocation, suppression, régénération du QR, historique unifié |
| `services/admin/dashboard.service.js` | Agrégats réels (publications, messages, agents, membres, cartes) et 8 dernières activités |
| `controllers/admin/*.controller.js` | Un contrôleur par ressource ; `card.controller.js` fabrique les contrôleurs des deux types de cartes |
| `validators/publication.validator.js` | Titre 3–200, contenu ≥ 20, résumé ≤ 600, catégorie ≤ 80, statut contrôlé |
| `validators/person.validator.js` | `validateIdentity` partagé (matricule, nom, prénom, email, téléphone, statut) + champs propres à l'agent ou au membre |
| `validators/card.validator.js` | Création (statut `revoquee` interdit, expiration après émission), mise à jour, révocation (motif ≤ 1000) |
| `validators/common.validator.js` | Helpers : `parseIdParam`, `toTrimmedString`, `isValidEmail`, `toIsoDate`, `assertNoErrors`, `validateStatus`… |
| `utils/slug.util.js` | `slugify` (suppression des accents, minuscules, tirets) et `buildUniqueSlug` (suffixes `-2`, `-3`…) |
| `utils/qrcode.util.js` | `generateCardToken` (64 hex), `isValidCardToken`, `buildVerificationUrl`, `generateCardQrCode` (PNG 512 px), `removeCardQrCode` |
| `utils/card-number.util.js` | `buildNextCardNumber` : dernier numéro `PREFIX-AAAA-%` + 1, sur 4 chiffres |
| `utils/history.util.js` | `logCardAction` (n'échoue jamais, journalise en console) et `normalizeHistoriqueEntry` |
| `middlewares/upload.middleware.js` | Multer `diskStorage`, nom de fichier régénéré, liste blanche MIME, taille limitée par `MAX_UPLOAD_SIZE_MB`, `publicUploadUrl`, `removeUploadedFile` (garde anti-traversée) |
| `routes/admin.routes.js` | Montage complet du back-office |

### Règles métier des cartes
- Le **numéro** (`CS-AAAA-NNNN` / `CM-AAAA-NNNN`), le **jeton** et le **QR Code** sont
  toujours générés côté serveur ; aucun n'est accepté depuis le client.
- Le titulaire doit exister et être `actif` (`404` / `422` sinon).
- `dateExpiration` doit être postérieure à `dateEmission`.
- Le statut `revoquee` est refusé à la création ; il ne s'obtient que par l'action de révocation.
- **La révocation est définitive** : une carte révoquée ne peut plus être modifiée (`409`).
- Chaque opération significative est journalisée : `creation`, `mise_a_jour`, `expiration`,
  `revocation`, `verification`.
- La suppression d'une carte journalise **avant** le `destroy` (la cascade effacerait l'entrée).

### Conflits d'unicité
`middlewares/error.middleware.js` convertit les violations d'unicité Sequelize
(`ValidationError` dont tous les messages contiennent « must be unique ») en `409`
avec `errors: [{ field, message }]`, au lieu du `422` générique.

## État actuel (phases 1 à 5 terminées)
Implémentés : `config/env.js` (validation des variables), `config/database.js` +
`config/database.cjs`, `app.js` (helmet, CORS, JSON, statiques, routes, erreurs),
`server.js` (connexion BD, écoute, arrêt propre), `routes/index.js` (`GET /api/health`,
`/api/auth`, routes publiques, `/api/admin`), `middlewares/error.middleware.js`,
`utils/http.js`, `constants/roles.js`, `scripts/check-db.js`, les 9 modèles, 9 migrations,
1 seeder, l'authentification complète, l'API publique et **l'ensemble du back-office**
(publications, messages, agents, membres, cartes de service, cartes de membres, QR Codes,
vérification, historique).

Reste à faire : tests automatisés et revue de sécurité (phase 7).

