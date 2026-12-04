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

## Typographie (à décider)
Aucune police n'est imposée. Proposition : une police sans empattement lisible pour le texte et une police distincte pour les titres, via fichiers locaux dans `assets/fonts`.

## Composants à prévoir
Boutons, cartes, formulaires, tableaux admin, badges de statut, modales, barre de navigation, pied de page (fond `#0b2922`).
