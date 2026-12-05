# MHDP - Mission for Human Dignity and Protection

Modernisation du projet MHDP : **React (JSX) + Express + Sequelize + PostgreSQL**.

> **Statut : projet terminé (phases 1 à 7)**. Le socle frontend/backend, le schéma de base,
> l'espace admin sécurisé, l'ensemble du site public et le back-office complet (publications,
> messages, agents, membres, cartes de service et de membres, QR Codes, vérification,
> historique) sont opérationnels, tout comme l'impression des cartes au format CR80 et la
> page de vérification publique enrichie. Les tests d'intégration et la revue de sécurité
> sont passés. Reste à faire côté serveur : créer le rôle `mhdp`, définir `DB_PASSWORD` et
> `JWT_SECRET`, puis appliquer migrations et seeders sur la base réelle.

## Structure
- `frontend/` : application React (Vite, Bootstrap 5, Bootstrap Icons, React Router, Axios)
- `backend/` : API Express (ES Modules, Sequelize, PostgreSQL, JWT, Bcrypt, Multer, QR Code)
- `docs/` : documentation technique (01 à 12)

## Démarrage
```bash
npm run install:all
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env     # puis renseigner DB_PASSWORD et JWT_SECRET
npm run db:check --prefix backend        # vérifie PostgreSQL
npm run dev:backend                      # http://localhost:5000
npm run dev:frontend                     # http://localhost:5173
```

Procédure détaillée (création du rôle PostgreSQL, variables, dépannage) :
[12 - Démarrage](docs/12-DEMARRAGE.md).

## État d'avancement
| Phase | Contenu | Statut |
|---|---|---|
| 1 | Configuration technique (Express, Vite, Sequelize, charte, liaison API) | Terminée |
| 2 | Modèles, relations, migrations, seeder | Terminée |
| 3 | Authentification administrateur | Terminée |
| 4 | Site public (accueil, présentation, domaines, projets, actualités, agents, membres, contact, vérification) | Terminée |
| 5 | Administration (tableau de bord, publications, messages, agents, membres, cartes, QR, historique) | Terminée |
| 6 | Finalisation des cartes (impression CR80, export PDF, vérification publique enrichie) | Terminée |
| 7 | Tests d'intégration, revue de sécurité, corrections, documentation finale | Terminée |

## Vérification

```bash
# Suites d'intégration de l'API (API et PostgreSQL démarrés, administrateur de test requis)
cd backend
export MHDP_TEST_EMAIL=admin@mhdp.org
export MHDP_TEST_PASSWORD='…'
npm test                  # sécurité + administration + vérification publique + robustesse

# Tests navigateur du frontend (serveur Vite démarré)
cd frontend
npm run test:e2e:public   # page publique de vérification
npm run test:e2e:print    # aperçu d'impression des cartes (identifiants requis)
npm run build             # build de production
```

Détail des suites, variables et principes : [`backend/tests/README.md`](backend/tests/README.md).

## Déploiement

Mise en ligne : **Neon** (PostgreSQL) + **Render** (API) + **Vercel** (frontend).
Guide complet, variables d'environnement et checklist : [`DEPLOYMENT.md`](DEPLOYMENT.md).

- `render.yaml` : blueprint de l'API (build, migrations, seeder).
- `frontend/vercel.json` : build Vite + réécriture SPA.
- Réinitialiser l'admin : `cd backend && npm run admin:reset`.

## Documentation
Voir le dossier [`docs/`](docs/), en commençant par [01 - Présentation](docs/01-PRESENTATION-PROJET.md).
