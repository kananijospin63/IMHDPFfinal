# 08 - Identité visuelle

## Palette officielle (référence exclusive)
| Rôle | Couleur | Variable CSS |
|---|---|---|
| Bleu principal | `#1d60f1` | `--mhdp-blue` |
| Or / accent | `#d5a84b` | `--mhdp-gold` |
| Texte principal | `#262733` | `--mhdp-text` |
| Texte secondaire | `#68736e` | `--mhdp-text-muted` |
| Fond clair | `#f5f7f4` | `--mhdp-bg-light` |
| Fond foncé (footer) | `#0b2922` | `--mhdp-bg-dark` |

L'ancienne palette café (espresso, terracotta, sable) **n'est plus utilisée**.
Les variables sont définies dans `frontend/src/styles/variables.css`.

## Principes d'interface
- Professionnelle et institutionnelle.
- Moderne et responsive (mobile d'abord).
- Navigation simple et accessible.
- Bootstrap 5 complété par du CSS personnalisé (surcharge via variables).
- Composants réutilisables (`components/common`).
- Cohérence entre site public et administration.

## Accessibilité
- Contraste suffisant texte/fond (à vérifier en particulier pour l'or sur fond clair).
- Libellés explicites, focus visible, navigation clavier, attributs `alt`.

## Typographie
Deux polices Google Fonts, chargées depuis `frontend/index.html` :

| Usage | Police | Graisses |
|---|---|---|
| Titres (`h1`–`h6`, libellés de section) | **Poppins** | 500, 600, 700, 800 |
| Paragraphes et interface | **Inter** | 400, 500, 600, 700 |

Les variables `--mhdp-font-heading` et `--mhdp-font` (`frontend/src/styles/variables.css`)
sont les seuls points d'entrée : changer de police ne demande qu'une modification
de ces deux variables et du lien dans `index.html`.

## Composants à prévoir
Boutons, cartes, formulaires, tableaux admin, badges de statut, modales, barre de navigation, pied de page (fond `#0b2922`).

### Couleurs des boutons

Deux familles, sur le principe du bouton d'export : fond blanc, contour et texte
colorés, remplissage plein au survol.

| Famille | Usage | Repos | Survol |
|---|---|---|---|
| Verte `#1d6f42` | Actions courantes : imprimer, modifier, vérifier, actualiser, enregistrer, créer, émettre, envoyer, voir, publier | contour et texte verts sur fond blanc | fond plein vert, texte blanc |
| Rouge `#d31212` | Actions destructives : supprimer, retirer, révoquer, se déconnecter, confirmer une suppression | contour et texte rouges sur fond blanc | fond plein rouge, texte blanc |

Repères d'application :

- **Site public** : les boutons sont bleus au repos (`--mhdp-blue`) et passent au **vert
  `#1d6f42`** au survol. Les boutons de l'administration restent sur leur famille
  verte ou rouge.
- **Tableau de bord** : les boutons de la famille verte prennent le **rouge `#d31212`**
  au survol, pour que le geste reste lisible comme potentiellement destructif.
  La portée est limitée par la classe `.dashboard-green-hover`.
- **Confirmation finale** : le bouton d'un dialogue de suppression reste **plein en rouge**
  des le repos — c'est l'action irréversible.
- Portée : les règles de l'administration sont préfixées par `.admin-shell`, ce qui
  laisse le site public sur sa palette bleue.
