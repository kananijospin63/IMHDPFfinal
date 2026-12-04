# 02 - Architecture générale

## Vue d'ensemble
Application en deux parties indépendantes dans un seul dépôt :

```text
Navigateur  ──►  Frontend (React + Vite)  ──HTTP/JSON (Axios)──►  Backend (Express)  ──Sequelize──►  PostgreSQL
                                                                     │
                                                                     ├── uploads/  (fichiers via Multer)
                                                                     └── qrcodes/  (QR Codes générés)
```

## Technologies imposées
- **Frontend** : React.js (JSX), Bootstrap 5, CSS personnalisé, React Router, Axios.
- **Backend** : Node.js, Express.js (ES Modules), Sequelize, PostgreSQL, JWT, Bcrypt.
- **Outils** : Git/GitHub, npm, dotenv, Multer, bibliothèque QR Code.
- Pas de TypeScript ni de Tailwind CSS.

## Communication frontend / backend
- API REST JSON préfixée par `/api` (voir [07 - Routes API](07-ROUTES-API.md)).
- Le frontend utilise une instance Axios unique (`frontend/src/services/api.js`) configurée via `VITE_API_URL`.
- Le token JWT est joint dans l'en-tête `Authorization: Bearer <token>` pour les routes admin.
- CORS restreint à `CLIENT_URL`.

## Séparation des responsabilités
| Couche | Rôle |
|---|---|
| Routes | Déclarent les endpoints et enchaînent middlewares + contrôleur |
| Contrôleurs | Lisent la requête, appellent un service, renvoient la réponse |
| Services | Logique métier et accès aux modèles |
| Modèles | Définition Sequelize des tables |
| Middlewares | Authentification, erreurs, upload |

## Environnements
Variables via `.env` (modèles `.env.example` dans `frontend/` et `backend/`). Aucun secret n'est versionné.

## Commandes générales (package.json racine)
`npm run install:all`, `npm run dev:frontend`, `npm run dev:backend`, `npm run build:frontend`.

## Décisions ouvertes
- Hébergement et déploiement (non définis).
- Stratégie de génération de l'URL encodée dans les QR Codes.
