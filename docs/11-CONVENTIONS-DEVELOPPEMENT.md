# 11 - Conventions de développement

## Nommage
| Élément | Convention | Exemple |
|---|---|---|
| Composants et pages React | PascalCase `.jsx` | `PublicationCard.jsx` |
| Hooks | `use` + camelCase | `useAuth.js` |
| Services frontend | camelCase + `Service` | `publicationService.js` |
| Fichiers backend | kebab/point par rôle | `publication.controller.js` |
| Modèles Sequelize | PascalCase singulier | `Publication` |
| Tables / colonnes | snake_case | `agent_cards` |
| Routes API | kebab-case, pluriel | `/api/agent-cards` |
| Variables CSS | préfixe `--mhdp-` | `--mhdp-blue` |
| Constantes | UPPER_SNAKE_CASE | `MAX_UPLOAD_SIZE` |

## Organisation
- Un module = un contrôleur, un service, un fichier de routes, un validator.
- Pas de logique métier dans les contrôleurs ni dans les composants.
- Imports ES Modules avec extension `.js` côté backend.

## Git
- Branches : `main`, `develop`, `feature/<module>`.
- Commits courts et explicites (ex. `feat(auth): ...`, `docs: ...`).
- Jamais de `.env` ni de fichiers de `uploads/` dans Git.

## Qualité
- Commentaires utiles en français, code et identifiants en anglais.
- Mettre à jour la documentation à chaque évolution de module.
- Relecture avant fusion.

## Interdits
TypeScript, Tailwind CSS, ancienne palette café, tout remplacement des technologies imposées.
