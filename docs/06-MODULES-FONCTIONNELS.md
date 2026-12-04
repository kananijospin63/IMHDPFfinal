# 06 - Modules fonctionnels

Les modules reprennent les fonctionnalités annoncées du projet existant. Les modules
publics sont réalisés (phase 4) ; les modules d'administration restent à développer
(phase 5). Les détails marqués « à vérifier » dépendent de l'analyse du site PHP d'origine.

## Modules publics (phase 4 — ✅ réalisés)
| Module | Description | État |
|---|---|---|
| Accueil | Page d'entrée, piliers, axes, 3 dernières publications | ✅ |
| Présentation | Qui est MHDP, encart d'identité, mission / vision / valeurs | ✅ |
| Mission, vision, valeurs | Contenu éditorial statique (`utils/content.js`) | ✅ — texte à valider |
| Domaines d'intervention | Liste des domaines | ✅ — contenu statique |
| Projets et réalisations | Publications `categorie=projet` | ✅ |
| Actualités et publications | Liste paginée + filtres + détail | ✅ |
| Contact | Formulaire → table `messages`, consultable en admin | ✅ |
| Agents | Annuaire des agents actifs (sans coordonnées) | ✅ |
| Membres | Annuaire des membres actifs (sans coordonnées) | ✅ |
| Vérification de carte | `/verification` et `/verification/:token`, validité affichée | ✅ |
| Vérification enrichie | Horodatage serveur, émetteur, matricule, QR Code de contrôle, motif de révocation, expiration proche, impression du justificatif | ✅ phase 6 |

> Les contenus institutionnels (présentation, domaines, valeurs) ne sont pas encore
> administrables : ils sont dans `frontend/src/utils/content.js` et doivent être remplacés
> par les textes officiels MHDP. Une gestion en base pourra être ajoutée si le besoin est
> confirmé.

## Modules d'administration
| Module | Description | État |
|---|---|---|
| Authentification | Connexion administrateur, JWT, session revalidée | ✅ phase 3 |
| Tableau de bord | Indicateurs réels (publications, messages, agents, membres, cartes) et dernières activités | ✅ phase 5 |
| Publications | Création, modification, suppression, publication/dépublication, image de couverture | ✅ phase 5 |
| Messages | Consultation, marquage lu automatique, archivage, suppression, réponse par email | ✅ phase 5 |
| Agents | Gestion des fiches agents (photo, statut, bio) | ✅ phase 5 |
| Cartes de service | Émission, mise à jour, révocation, régénération du QR, suppression | ✅ phase 5 |
| Membres | Gestion des fiches membres (photo, qualité, adresse) | ✅ phase 5 |
| Cartes des membres | Idem cartes de service, préfixe `CM` | ✅ phase 5 |
| QR Codes | Génération à l'émission et régénération à la demande | ✅ phase 5 |
| Vérification | Contrôle d'une carte par numéro ou jeton, avec journalisation | ✅ phase 5 |
| Historique | Journal unifié des opérations sur les deux types de cartes | ✅ phase 5 |
| Impression des cartes | Aperçu recto/verso au format CR80, impression ou export PDF via le navigateur | ✅ phase 6 |

### Détail des règles appliquées
- **Publications** : le slug public est dérivé du titre ; il n'est régénéré que tant que la
  publication est en brouillon, afin de ne pas casser les liens déjà partagés. Le passage en
  `publie` renseigne `datePublication` si elle est vide.
- **Messages** : ouvrir un message `nouveau` le passe automatiquement en `lu` (`luLe` renseigné).
  L'archivage est réversible.
- **Personnes** : le matricule est unique (conflit → `409`) et normalisé en majuscules. Une
  personne inactive ne peut pas recevoir de carte. La suppression est en cascade sur ses cartes.
- **Cartes** : numéro `CS-AAAA-NNNN` / `CM-AAAA-NNNN`, jeton opaque de 64 caractères
  hexadécimaux, QR Code PNG 512 px pointant vers `/verification/<jeton>`. Le statut effectif
  tient compte de la date d'expiration (une carte `active` échue s'affiche `expiree`).
  **La révocation est définitive** : une carte révoquée ne peut plus être modifiée.
- **Traçabilité** : chaque opération significative écrit une ligne d'historique
  (`creation`, `mise_a_jour`, `expiration`, `revocation`, `verification`) avec l'administrateur
  auteur. Les consultations publiques d'un QR Code sont également journalisées, sans
  administrateur rattaché.
- **Impression** : la carte imprimable respecte le format réel CR80 (85,6 × 54 mm). Le
  recto porte l'identité du titulaire, le numéro, les dates et le QR Code (21 mm de côté,
  scannable après impression) ; le verso porte les mentions légales, la consigne en cas de
  perte ou de vol, et l'adresse de vérification. Une carte révoquée ou expirée est
  imprimée avec une mention explicite et une trame diagonale, afin qu'elle ne puisse pas
  servir de justificatif valide. L'impression passe par les capacités natives du
  navigateur (aucune bibliothèque PDF ajoutée).

## Propositions (à valider, absentes de la liste d'origine)
- Gestion des rôles administrateur (ex. super-admin / éditeur).
- Marquage lu/non lu et archivage des messages.
- Révocation et expiration des cartes.

> Les trois propositions ci-dessus sont désormais **implémentées** en phase 5 : rôles
> `super_admin` / `admin` / `editeur` avec `requireRole` sur les suppressions, statuts de
> message `nouveau` / `lu` / `archive`, révocation et expiration automatique des cartes.

Références : [05 - Base de données](05-BASE-DE-DONNEES.md), [07 - Routes API](07-ROUTES-API.md).
