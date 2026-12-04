# 05 - Base de données (PostgreSQL / Sequelize)

> **Statut : schéma implémenté en phase 2 (modèles + migrations).**
> Le schéma MySQL d'origine n'étant pas disponible, les colonnes ci-dessous sont une
> **reconstitution cohérente** avec les noms de tables imposés par le cahier de mission.
> Toute divergence avec la base historique doit être corrigée par une nouvelle migration,
> jamais par une modification directe des fichiers déjà appliqués.

## Conventions
- Tables en `snake_case` pluriel (noms historiques conservés) ; modèles Sequelize en PascalCase.
- Colonnes en `snake_case` (option `underscored: true`), attributs JS en camelCase.
- Clé primaire : `id` entier auto-incrémenté (`SERIAL`).
- Horodatage : `created_at` / `updated_at` (`TIMESTAMP WITH TIME ZONE`) ; les tables
  d'historique n'ont que `created_at`.
- Statuts stockés en `VARCHAR(20)` avec validation applicative (`isIn`), et non en `ENUM`
  PostgreSQL : cela permet d'ajouter un statut sans migration de type.
- Mots de passe : uniquement des hachages bcrypt (jamais de mot de passe en clair).

## Tables

### `admin_users`
| Colonne | Type | Contraintes |
|---|---|---|
| `id` | SERIAL | PK |
| `nom` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(150) | NOT NULL, UNIQUE, minuscules forcées |
| `mot_de_passe` | VARCHAR(255) | NOT NULL (hash bcrypt) |
| `role` | VARCHAR(30) | NOT NULL, défaut `admin` (`super_admin`, `admin`, `editeur`) |
| `actif` | BOOLEAN | NOT NULL, défaut `true` |
| `derniere_connexion` | TIMESTAMPTZ | NULL |
| `created_at` / `updated_at` | TIMESTAMPTZ | NOT NULL |

Index : `role`. Le champ `mot_de_passe` est supprimé de `toJSON()`.

### `publications`
| Colonne | Type | Contraintes |
|---|---|---|
| `id` | SERIAL | PK |
| `titre` | VARCHAR(200) | NOT NULL |
| `slug` | VARCHAR(220) | NOT NULL, UNIQUE (URL publique) |
| `resume` | TEXT | NULL |
| `contenu` | TEXT | NOT NULL |
| `image_couverture` | VARCHAR(255) | NULL |
| `categorie` | VARCHAR(80) | NOT NULL, défaut `actualite` |
| `statut` | VARCHAR(20) | NOT NULL, défaut `brouillon` (`brouillon`, `publie`) |
| `auteur_id` | INTEGER | NULL, FK `admin_users.id` ON DELETE SET NULL |
| `date_publication` | TIMESTAMPTZ | NULL |
| `vues` | INTEGER | NOT NULL, défaut 0 |

Index : `statut`, `date_publication`, `auteur_id`.

### `messages`
| Colonne | Type | Contraintes |
|---|---|---|
| `id` | SERIAL | PK |
| `nom` | VARCHAR(120) | NOT NULL |
| `email` | VARCHAR(150) | NOT NULL |
| `telephone` | VARCHAR(40) | NULL |
| `sujet` | VARCHAR(180) | NULL |
| `message` | TEXT | NOT NULL (10 à 5000 caractères) |
| `statut` | VARCHAR(20) | NOT NULL, défaut `nouveau` (`nouveau`, `lu`, `archive`) |
| `lu_le` | TIMESTAMPTZ | NULL |
| `ip_adresse` | VARCHAR(45) | NULL |

Index : `statut`, `created_at`.

### `agents`
`id`, `matricule` (UNIQUE, NOT NULL), `nom`, `prenom`, `fonction`, `service`,
`telephone`, `email`, `photo`, `bio`, `date_embauche` (DATE), `statut`
(`actif`/`inactif`), horodatages. Index : `statut`, (`nom`, `prenom`).

### `cartes_service`
| Colonne | Type | Contraintes |
|---|---|---|
| `id` | SERIAL | PK |
| `agent_id` | INTEGER | NOT NULL, FK `agents.id` ON DELETE CASCADE |
| `numero_carte` | VARCHAR(50) | NOT NULL, UNIQUE |
| `token` | VARCHAR(64) | NOT NULL, UNIQUE (64 caractères hexadécimaux) |
| `date_emission` | DATE | NOT NULL |
| `date_expiration` | DATE | NULL |
| `statut` | VARCHAR(20) | NOT NULL, défaut `active` (`active`, `expiree`, `revoquee`) |
| `qr_code_path` | VARCHAR(255) | NULL |
| `motif_revocation` | TEXT | NULL |

Index : `agent_id`, `statut`. Le `token` est la seule donnée encodée dans le QR Code.

### `historique_cartes`
`id`, `carte_service_id` (FK CASCADE), `admin_user_id` (FK SET NULL), `action`
(`creation`, `mise_a_jour`, `revocation`, `expiration`, `verification`),
`ancien_statut`, `nouveau_statut`, `commentaire`, `created_at`.
Index : `carte_service_id`, `admin_user_id`, `created_at`.

### `membres`
`id`, `matricule` (UNIQUE), `nom`, `prenom`, `qualite`, `email`, `telephone`,
`adresse`, `photo`, `date_adhesion` (DATE), `statut`, horodatages.
Index : `statut`, (`nom`, `prenom`).

### `cartes_membres`
Structure identique à `cartes_service`, avec `membre_id` (FK `membres.id`).
Index : `membre_id`, `statut`.

### `historique_cartes_membres`
Structure identique à `historique_cartes`, avec `carte_membre_id`.
Index : `carte_membre_id`, `admin_user_id`, `created_at`.

## Relations
```text
admin_users 1 ── N publications              (auteur_id, SET NULL)
admin_users 1 ── N historique_cartes         (admin_user_id, SET NULL)
admin_users 1 ── N historique_cartes_membres (admin_user_id, SET NULL)

agents      1 ── N cartes_service            (agent_id, CASCADE)
cartes_service 1 ── N historique_cartes      (carte_service_id, CASCADE)

membres     1 ── N cartes_membres            (membre_id, CASCADE)
cartes_membres 1 ── N historique_cartes_membres (carte_membre_id, CASCADE)
```

Un agent peut avoir plusieurs cartes (renouvellements successifs) : la carte courante est
celle dont le statut est `active` et dont `date_expiration` est la plus récente.

## Migrations
| Fichier | Table |
|---|---|
| `20261203230001-create-admin-users.cjs` | `admin_users` |
| `20261203230002-create-publications.cjs` | `publications` |
| `20261203230003-create-messages.cjs` | `messages` |
| `20261203230004-create-agents.cjs` | `agents` |
| `20261203230005-create-cartes-service.cjs` | `cartes_service` |
| `20261203230006-create-historique-cartes.cjs` | `historique_cartes` |
| `20261203230007-create-membres.cjs` | `membres` |
| `20261203230008-create-cartes-membres.cjs` | `cartes_membres` |
| `20261203230009-create-historique-cartes-membres.cjs` | `historique_cartes_membres` |

Les migrations sont en **CommonJS** (`.cjs`) : `sequelize-cli` les charge via `require`,
ce qui est incompatible avec les fichiers `.js` d'un projet `"type": "module"`.

Commandes : `npm run db:migrate`, `npm run db:migrate:undo`, `npm run db:migrate:status`.

## Seeder
`20261203231000-default-admin.cjs` crée le premier administrateur (`super_admin`) à partir de
`ADMIN_NOM`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` (backend/.env). Sans ces variables, le seeder
ne crée rien et affiche un avertissement. Le mot de passe doit contenir au moins 10 caractères.

## Points à confirmer avec le schéma d'origine
- Nom exact des colonnes (`mot_de_passe` vs `password`, `numero_carte` vs `numero`, etc.).
- Existence éventuelle de colonnes supplémentaires (réseau, région, pièce jointe…).
- Règles métier : durée de validité par défaut d'une carte, unicité d'une carte active par
  personne, procédure de révocation.
- Format des numéros de carte et des matricules déjà imprimés.
