# 12 - Démarrage et configuration

Procédure d'installation complète, à jour après la **phase 5 (administration)**.

## Prérequis
- Node.js 18+ (testé avec Node 22)
- PostgreSQL 14+ (testé avec PostgreSQL 18, port 5432)
- npm 9+

## 1. Installer les dépendances
```bash
npm run install:all
```

## 2. Créer le rôle et la base PostgreSQL
Le projet utilise un rôle dédié `mhdp` (jamais le superutilisateur `postgres`).
À exécuter une fois, en superutilisateur (pgAdmin ou `psql -U postgres`) :

```sql
CREATE ROLE mhdp WITH LOGIN PASSWORD 'remplacer_par_un_mot_de_passe_fort';
CREATE DATABASE mhdp OWNER mhdp ENCODING 'UTF8';
```

Vérification :
```bash
psql -h localhost -U mhdp -d mhdp -c "select current_user, current_database();"
```

## 3. Variables d'environnement
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Puis renseigner **au minimum** dans `backend/.env` :

| Variable | Rôle | Obligatoire |
|---|---|---|
| `DB_HOST` | Hôte PostgreSQL | oui |
| `DB_PORT` | Port PostgreSQL | oui |
| `DB_NAME` | Nom de la base (`mhdp`) | oui |
| `DB_USER` | Rôle applicatif (`mhdp`) | oui |
| `DB_PASSWORD` | Mot de passe du rôle `mhdp` | oui |
| `JWT_SECRET` | Secret de signature JWT (≥ 32 caractères) | oui |
| `JWT_EXPIRES_IN` | Durée du token (ex. `1d`) | non |
| `CLIENT_URL` | Origine autorisée par CORS | non |
| `PUBLIC_URL` | Base des liens encodés dans les QR Codes | non |
| `DB_LOGGING` | Journalisation SQL (`true`/`false`) | non |
| `DB_SSL` | Connexion SSL | non |
| `BCRYPT_SALT_ROUNDS` | Coût bcrypt (12 par défaut) | non |
| `LOGIN_MAX_ATTEMPTS` / `LOGIN_WINDOW_MINUTES` | Limitation des tentatives de connexion | non |
| `ADMIN_NOM` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Premier administrateur créé par le seeder (mot de passe ≥ 10 caractères) | pour `db:seed` |
| `UPLOAD_DIR` / `QRCODE_DIR` | Dossiers de cache disque (les images vivent en base, les QR Codes sont regeneres) | non |
| `MAX_UPLOAD_SIZE_MB` | Taille maximale des fichiers | non |

`backend/src/config/env.js` **refuse de démarrer** si une variable obligatoire manque.
Générer un secret JWT :
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Côté frontend, `VITE_API_URL` (par défaut `http://localhost:5000/api`).

## 4. Vérifier la connexion
```bash
npm run db:check --prefix backend
```
Attendu : `[check] connexion PostgreSQL : OK`.

## 4 bis. Créer le schéma et le premier administrateur
```bash
npm run db:migrate --prefix backend    # 9 tables + index
npm run db:seed --prefix backend       # admin défini par ADMIN_* dans .env
```
Vérifier : `npm run db:migrate:status --prefix backend` doit lister les 9 migrations
en statut `up`.

## 5. Démarrer
```bash
npm run dev:backend    # http://localhost:5000
npm run dev:frontend   # http://localhost:5173
```
Si le port 5173 est déjà occupé, Vite en choisit un autre (ex. 5174) : ajouter alors cette
origine dans `CLIENT_URL` (backend) pour que l'API ne la rejette pas en `403`.

Sonde de santé : `GET http://localhost:5000/api/health`
```json
{ "success": true, "data": { "status": "ok", "database": "up", "uptime": 12, "timestamp": "..." } }
```
Si la base est injoignable, `status` vaut `degraded` et `database` vaut `down`.

## 6. Scripts disponibles
| Commande | Effet |
|---|---|
| `npm run dev` (backend) | Serveur avec nodemon |
| `npm run start` (backend) | Serveur sans rechargement |
| `npm run db:check` | Teste la connexion PostgreSQL |
| `npm run db:create` | Crée la base via sequelize-cli |
| `npm run db:migrate` | Applique les migrations |
| `npm run db:migrate:undo` | Annule la dernière migration |
| `npm run db:migrate:status` | Liste l'état des migrations |
| `npm run db:seed` | Insère les données initiales |
| `npm run dev` (frontend) | Serveur Vite |
| `npm run build` (frontend) | Build de production |

## État vérifié (phases 1 à 4)
| Vérification | Résultat |
|---|---|
| `npm run install:all` | OK (305 paquets backend + frontend) |
| Chargement de `src/app.js` | OK |
| `GET /api/health` | `200`, `status: degraded` (base non initialisée) |
| Route inconnue | `404` avec message normalisé |
| CORS origine autorisée | `200` + `access-control-allow-origin` |
| CORS origine inconnue | `403` |
| `npm run build` (frontend) | OK |
| Rendu responsive | Vérifié à 1440 px et 390 px, aucun débordement horizontal |
| Migrations (phase 2) | Les 9 migrations s'appliquent et se rejouent (`undo:all`) sur une instance PostgreSQL 18 temporaire |
| Seeder (phase 2) | Administrateur créé avec hash bcrypt `$2b$12$` (60 caractères) |
| Modèles (phase 2) | Associations, validations, unicité et suppression en cascade vérifiées |
| Connexion (phase 3) | `200` avec jeton, `401` identifiants faux, `422` validation, `403` compte désactivé |
| `/auth/me` | `200` avec jeton, `401` sans jeton, `401` jeton invalide |
| Limitation | 5 échecs → `429` + `Retry-After` |
| Parcours navigateur | `/admin` → redirection, connexion, rechargement (session restaurée), déconnexion |
| API publiques (phase 4) | Liste (brouillons exclus, `contenu` absent), détail + `vues`, brouillon → `404`, catégories, agents, membres, vérification (active / révoquée / expirée / invalide / inconnue) |
| Contact (phase 4) | `201` valide, `422` avec 3 erreurs de champ, `429` + `Retry-After` après 5 envois, ligne créée en `nouveau` |
| Site public (phase 4) | Les 11 routes rendues à 1440 px et 390 px, `<h1>` unique, aucun débordement horizontal |
| Contrats admin (phase 5) | 53 vérifications : tableau de bord, agents, membres, cartes (les deux types), vérification, historique, fichiers statiques |
| Filtres cartes (phase 5) | 11 vérifications : `titulaireId` serveur, cohérence de `meta.total` avec recherche, filtres combinés |
| Règles métier cartes (phase 5) | 14 vérifications : expiration < émission → `422`, `revoquee` refusé à la création → `422`, titulaire inactif/absent → `404`/`422`, double révocation → `409`, modification d'une carte révoquée → `409`, numéro `CS-AAAA-NNNN`, QR généré |
| Robustesse API (phase 5) | Aucune erreur `5xx` sur `type` invalide (`400`), `titulaireId` non numérique (`422`), pages hors limites, jokers SQL dans la recherche |
| Protection admin (phase 5) | Les 8 routes admin testées → `401` sans jeton, `200` avec jeton ; jeton falsifié → `401` |

**Reste à faire pour clôturer les phases 1 à 5** : créer le rôle `mhdp`, renseigner
`DB_USER=mhdp` et `DB_PASSWORD` dans `backend/.env`, puis exécuter `npm run db:check`,
`npm run db:migrate` et `npm run db:seed`. Les vérifications ci-dessus ont été faites sur
une instance PostgreSQL temporaire ; elles sont à rejouer sur la base réelle.

## Dépannage
- **`Variables d'environnement manquantes`** : `.env` absent ou incomplet dans `backend/`.
- **`authentification par mot de passe échouée`** : `DB_USER`/`DB_PASSWORD` incorrects.
- **`database "mhdp" does not exist`** : exécuter l'étape 2.
- **CORS 403** : ajouter l'origine du frontend dans `CLIENT_URL` (séparateur `,` pour plusieurs origines).
