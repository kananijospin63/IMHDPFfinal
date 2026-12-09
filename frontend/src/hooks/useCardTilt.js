// Effet de survol 3D des cartes (tilt + reflet qui suit le curseur).
//
// Principe : UN SEUL ecouteur `pointermove` pour toute la page, pose sur
// `document`. On remonte ensuite au plus proche ancetre qui est une carte.
// C'est plus econome que d'attacher un ecouteur par carte, et cela couvre
// automatiquement les cartes rendues apres coup (listes chargees en
// asynchrone) sans avoir a les re-enregistrer.
//
// Le CSS fait le rendu : ce module ne fait que renseigner quatre variables
// personnalisees sur la carte survolee :
//   --rx / --ry : angles d'inclinaison, lus par la regle `transform`
//   --mx / --my : position du curseur en pourcentage, lue par le reflet
//
// Aucune dependance externe.
import { useEffect } from 'react';

// Selecteurs des cartes du site. Ils correspondent a la structure HTML
// existante :
//   .card-mhdp   -> carte generique (publications, domaines, contact, admin...)
//   .split-card  -> volets « Identifier / Orienter / Accompagner »
//   .person-card -> fiches membres et agents
//   .profil-card -> carte de profil
const CARD_SELECTOR = '.card-mhdp, .split-card, .person-card, .profil-card';

export default function useCardTilt() {
  useEffect(() => {
    // Respect de la preference systeme « mouvement reduit ».
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return undefined;

    // Carte actuellement inclinee : une seule a la fois.
    let tiltEl = null;

    /** Remet une carte a plat et efface les variables posees. */
    const reset = (card) => {
      if (!card) return;
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    };

    const onPointerMove = (event) => {
      // On ignore le tactile et le stylet : l'effet n'a de sens qu'a la souris.
      if (event.pointerType !== 'mouse') return;

      const target = event.target instanceof Element ? event.target : null;
      const card = target ? target.closest(CARD_SELECTOR) : null;

      // Changement de carte (ou sortie du groupe) : on remet la precedente a plat.
      if (card !== tiltEl) {
        reset(tiltEl);
        tiltEl = card;
      }
      if (!card) return;

      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      // Position du curseur dans la carte, normalisee de 0 a 1.
      const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

      // ±6° horizontalement, ±5° verticalement (voir la feuille de style).
      card.style.setProperty('--ry', `${(px - 0.5) * 12}deg`);
      card.style.setProperty('--rx', `${(0.5 - py) * 10}deg`);

      // Position du reflet, en pourcentage.
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    };

    const onPointerOut = (event) => {
      if (!tiltEl) return;
      // On ne nettoye que si le curseur quitte reellement la carte
      // (et non s'il passe simplement d'un enfant a un autre).
      const next = event.relatedTarget;
      if (next instanceof Node && tiltEl.contains(next)) return;
      reset(tiltEl);
      tiltEl = null;
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerout', onPointerOut);
      reset(tiltEl);
      tiltEl = null;
    };
  }, []);
}
