# 01 - Présentation du projet

## Contexte
**MHDP (Mission for Human Dignity and Protection)** est une organisation disposant d'un site existant développé en **PHP/MySQL**. Le projet de modernisation vise à reconstruire ce site sur une architecture **React / Express / PostgreSQL**, tout en conservant l'ensemble des fonctionnalités existantes.

> **Limite de l'analyse.** Lors de la préparation de cette structure, ni le code source PHP d'origine ni la documentation existante n'ont été fournis. Les fonctionnalités ci-dessous proviennent de la liste donnée dans le cahier de mission. Tout le reste est une **proposition à valider** (voir section « Points à vérifier »).

## Objectifs
- Séparer clairement frontend et backend.
- Moderniser l'interface (Bootstrap 5 + CSS personnalisé, responsive, accessible).
- Sécuriser l'authentification (JWT, Bcrypt) et les données.
- Conserver : site public, administration, agents, membres, cartes à QR Code, historique.
- Permettre un développement progressif, module par module.

## Périmètre fonctionnel (issu du cahier de mission)
- **Site public** : accueil, présentation, mission/vision/valeurs, domaines d'intervention, projets, actualités et publications, détail d'une publication, contact, agents, vérification des cartes par QR Code, membres (selon l'existant).
- **Administration** : authentification, tableau de bord, publications, messages, agents, cartes de service, membres, cartes de membres, QR Codes, vérification, historique.

## Comparaison ancienne / nouvelle architecture

| Aspect | Ancienne (PHP/MySQL) | Nouvelle |
|---|---|---|
| Rendu | Pages PHP côté serveur | SPA React (JSX) |
| Serveur | PHP | Node.js + Express (ES Modules) |
| Base de données | MySQL | PostgreSQL |
| Accès aux données | À vérifier (SQL direct ?) | Sequelize (ORM) |
| Authentification | À vérifier (sessions ?) | JWT + Bcrypt |
| Styles | Palette café (abandonnée) | Bootstrap 5 + palette officielle MHDP |

## Points à vérifier
- Schéma réel de la base MySQL (tables, colonnes, relations).
- Mécanisme d'authentification et de hachage actuels (migration des mots de passe).
- Format actuel des QR Codes et URL de vérification (compatibilité des cartes déjà imprimées).
- Contenu de la section « membres » publique.
- Données à migrer (publications, images, messages).

Voir aussi : [02 - Architecture générale](02-ARCHITECTURE-GENERALE.md), [06 - Modules fonctionnels](06-MODULES-FONCTIONNELS.md).
