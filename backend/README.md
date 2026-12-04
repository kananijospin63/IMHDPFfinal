# MHDP - Backend

Node.js + Express (ES Modules) + Sequelize + PostgreSQL.

## Configuration
```bash
cp .env.example .env
```
Variables obligatoires : `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`.
Le serveur refuse de démarrer si l'une d'elles manque (`src/config/env.js`).
Détail complet : [docs/12-DEMARRAGE.md](../docs/12-DEMARRAGE.md).

## Scripts
| Commande | Effet |
|---|---|
| `npm run dev` | Démarre l'API avec nodemon |
| `npm start` | Démarre l'API |
| `npm run db:check` | Vérifie la connexion PostgreSQL |
| `npm run db:create` | Crée la base |
| `npm run db:migrate` | Applique les migrations |
| `npm run db:migrate:status` | État des migrations |
| `npm run db:seed` | Données initiales |
| `npm test` | Toutes les suites d'intégration de l'API |
| `npm run test:security` | Sécurité : authentification, JWT, injections, en-têtes, débit |
| `npm run test:admin` | CRUD administration, cartes, QR, historique |
| `npm run test:public` | Vérification publique des cartes |
| `npm run test:robustness` | Filtres, identifiants et charges inattendus (aucune 5xx) |

## Modèles et base de données
9 modèles Sequelize : `AdminUser`, `Publication`, `Message`, `Agent`, `CarteService`,
`HistoriqueCarte`, `Membre`, `CarteMembre`, `HistoriqueCarteMembre`
(associations dans `src/models/index.js`, détail dans `docs/05-BASE-DE-DONNEES.md`).

Les migrations et le seeder sont en `.cjs` : `sequelize-cli` les charge avec `require`,
incompatible avec les `.js` d'un projet `"type": "module"`.

```bash
npm run db:migrate      # crée les 9 tables et leurs index
npm run db:seed         # crée le premier administrateur (ADMIN_* dans .env)
```

## Authentification
| Élément | Détail |
|---|---|
| Hachage | bcrypt, `BCRYPT_SALT_ROUNDS` (12 par défaut) |
| Jeton | JWT signé (`JWT_SECRET`, `JWT_ISSUER`, `JWT_EXPIRES_IN`) |
| Routes | `POST /api/auth/login`, `GET /api/auth/me` |
| Middlewares | `authenticate` (JWT + compte rechargé), `requireRole(...roles)` |
| Limitation | `LOGIN_MAX_ATTEMPTS` échecs / `LOGIN_WINDOW_MINUTES` par IP + email → `429` |
| Réponse | le hash du mot de passe n'est jamais sérialisé (`toJSON`) |

## API publique
| Méthode | Route | Détail |
|---|---|---|
| GET | `/api/publications` | `?page&limit&categorie`, brouillons exclus, `contenu` omis |
| GET | `/api/publications/categories` | Catégories distinctes publiées |
| GET | `/api/publications/:slug` | Détail + incrément de `vues` |
| POST | `/api/contact` | 5 envois / 10 min / IP → `429` |
| GET | `/api/agents` · `/api/membres` | Personnes actives, sans email ni téléphone |
| GET | `/api/verify/:token` | Carte de service puis carte de membre, statut recalculé |

Contrats complets : [docs/07-ROUTES-API.md](../docs/07-ROUTES-API.md).

## Structure implémentée (phases 1 à 4)
| Fichier | Rôle |
|---|---|
| `src/config/env.js` | Chargement + validation des variables d'environnement |
| `src/config/database.js` | Instance Sequelize unique, `connectDatabase`, `closeDatabase` |
| `src/config/database.cjs` | Configuration pour `sequelize-cli` (CommonJS) |
| `src/app.js` | Express : helmet, CORS restreint, JSON, statiques, routes, erreurs |
| `src/server.js` | Connexion PostgreSQL puis écoute HTTP, arrêt propre |
| `src/routes/index.js` | Agrégateur `/api` + `GET /api/health` + routes publiques |
| `src/routes/public.routes.js` | Publications, contact, annuaires, vérification |
| `src/middlewares/error.middleware.js` | 404 et erreurs normalisées (Sequelize, Multer, JSON) |
| `src/middlewares/rate-limit.middleware.js` | Limitation en mémoire configurable |
| `src/utils/http.js` | `ApiError`, `asyncHandler`, `sendSuccess` |
| `src/utils/pagination.js` | `parsePagination`, `buildPaginationMeta` |
| `src/constants/roles.js` | Rôles admin, statuts de cartes, messages, publications |
| `src/scripts/check-db.js` | Vérification de la connexion à la base |
| `src/models/*.model.js` | 9 modèles Sequelize |
| `src/models/index.js` | Chargement des modèles + associations |
| `src/migrations/*.cjs` | 9 migrations (tables + index) |
| `src/seeders/*.cjs` | Création du premier administrateur |
| `src/routes/auth.routes.js` | `/api/auth/login`, `/api/auth/me` |
| `src/services/auth.service.js` | Connexion, bcrypt, dernière connexion |
| `src/middlewares/auth.middleware.js` | `authenticate`, `requireRole` |
| `src/middlewares/login-rate-limit.middleware.js` | Anti-bruteforce en mémoire |
| `src/validators/auth.validator.js` | Validation des identifiants |
| `src/services/publication.service.js` | Publications publiées, détail, catégories |
| `src/services/directory.service.js` | Agents et membres actifs |
| `src/services/verification.service.js` | Vérification des jetons de carte |
| `src/validators/contact.validator.js` | Validation du formulaire de contact |
| `src/routes/admin.routes.js` | Back-office `/api/admin` (38 routes, JWT requis) |
| `src/services/admin/*.service.js` | Un service par module : publication, message, agent, membre, card, dashboard |
| `src/controllers/admin/*.controller.js` | Contrôleurs du back-office |
| `src/validators/{publication,person,card,common}.validator.js` | Validation des entrées d'administration |
| `src/middlewares/upload.middleware.js` | Multer : MIME autorisés, taille limitée, noms régénérés |
| `src/utils/slug.util.js` | Slug unique dérivé du titre |
| `src/utils/qrcode.util.js` | Jeton 64 hex, QR Code PNG 512 px |
| `src/utils/card-number.util.js` | Numérotation `CS-AAAA-NNNN` / `CM-AAAA-NNNN` |
| `src/utils/history.util.js` | Journalisation des opérations sur cartes |

## Réponses JSON
```json
{ "success": true, "data": {}, "message": "", "meta": {} }
{ "success": false, "data": null, "message": "", "errors": [] }
```

## Sécurité déjà en place
- `helmet`, `x-powered-by` désactivé, `trust proxy` en production.
- CORS limité à `CLIENT_URL` ; origine inconnue → 403.
- Corps JSON limité à 1 Mo ; dépassement → **413** (et non 500 avec trace).
- Aucune erreur interne détaillée renvoyée en production.
- Secrets uniquement dans `.env` (non versionné).

Revue complète (phase 7), résultat des 55 assertions et comportement `ON DELETE CASCADE` :
[docs/09-SECURITE.md](../docs/09-SECURITE.md).

## Statut
Phases 1 à 7 terminées : socle HTTP, schéma complet, authentification opérationnelle, API
publique (publications, contact, annuaires, vérification de carte enrichie) et **back-office
complet** sous `/api/admin` : tableau de bord, publications (CRUD + upload d'image), messages,
agents, membres, cartes de service, cartes de membres (émission, révocation, régénération
du QR), vérification et historique unifié.

Règles notables : numéro de carte, jeton et QR Code générés côté serveur ; titulaire
obligatoirement actif ; révocation définitive (une carte révoquée renvoie `409` sur toute
modification) ; chaque opération significative est journalisée.

Depuis la phase 6, la vérification publique renvoie un résultat enrichi (horodatage
serveur, émetteur, matricule, QR Code, motif de révocation, jours restants) et journalise
chaque consultation publique dans l'historique de la carte, sans administrateur rattaché.
Aucune donnée interne n'est exposée : ni jeton brut, ni identifiant de carte.

Depuis la phase 7, quatre suites d'intégration (`tests/`) couvrent la sécurité, l'API
d'administration, la vérification publique et la robustesse — 174 assertions, exécutables
par `npm test` contre une API démarrée. Voir [tests/README.md](tests/README.md).
