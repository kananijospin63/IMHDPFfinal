// Animation de frappe avec curseur clignotant, pour la fin d'un titre.
//
// Le debut de la phrase reste fixe ; seule la fin est saisie puis effacee, en
// boucle sur une liste d'expressions. La zone animee reserve d'emblee la place
// de l'expression la plus longue : le titre ne saute donc jamais d'une ligne a
// l'autre pendant la frappe.
//
// Reglages exposes en props (valeurs par defaut ci-dessous) :
//   - expressions     liste des fins de phrase a alterner ;
//   - typeSpeed       ms par caractere a la frappe ;
//   - deleteSpeed     ms par caractere a l'effacement ;
//   - holdDelay       pause de lecture une fois l'expression complete ;
//   - accentColor     couleur du curseur (ou "currentColor" pour heriter) ;
//   - cursorWidth     epaisseur du curseur, en px.

import { useEffect, useMemo, useRef, useState } from 'react';

const DEFAULTS = {
  expressions: ['chaque personne', 'chaque enfant', 'chaque famille', 'chaque communauté'],
  // Rythme volontairement lent : la lecture doit rester confortable.
  typeSpeed: 170,
  deleteSpeed: 90,
  holdDelay: 3200,
  accentColor: '#f2b705',
  cursorWidth: 3,
};

// Respecte la preference systeme : pas d'animation si l'utilisateur la refuse.
function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function TypewriterText({
  expressions = DEFAULTS.expressions,
  typeSpeed = DEFAULTS.typeSpeed,
  deleteSpeed = DEFAULTS.deleteSpeed,
  holdDelay = DEFAULTS.holdDelay,
  accentColor = DEFAULTS.accentColor,
  cursorWidth = DEFAULTS.cursorWidth,
  className = '',
}) {
  const reduced = useMemo(prefersReducedMotion, []);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(reduced ? expressions[0] : '');
  const [deleting, setDeleting] = useState(false);

  // Minuterie unique : chaque passage programme le suivant, ce qui evite les
  // intervalles concurrents quand les props changent.
  const timer = useRef(null);

  useEffect(() => {
    if (reduced) return undefined;

    const target = expressions[index % expressions.length];

    const schedule = (delay) => {
      timer.current = window.setTimeout(() => {
        if (!deleting) {
          // Frappe caractere par caractere.
          if (text.length < target.length) {
            setText(target.slice(0, text.length + 1));
            schedule(typeSpeed);
            return;
          }
          // Expression complete : pause de lecture puis effacement.
          setDeleting(true);
          schedule(holdDelay);
          return;
        }

        // Effacement.
        if (text.length > 0) {
          setText(target.slice(0, text.length - 1));
          schedule(deleteSpeed);
          return;
        }

        // Vide : on passe a l'expression suivante.
        setDeleting(false);
        setIndex((current) => (current + 1) % expressions.length);
      }, delay);
    };

    schedule(deleting ? deleteSpeed : typeSpeed);

    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [text, deleting, index, expressions, typeSpeed, deleteSpeed, holdDelay, reduced]);

  // L'expression la plus longue fixe la largeur reservee : aucune variation de
  // hauteur ni de largeur pendant le cycle.
  const longest = expressions.reduce(
    (best, item) => (item.length > best.length ? item : best),
    expressions[0] || ''
  );

  return (
    <span className={`typewriter ${className}`.trim()}>
      {/* Fantome invisible : reserve la place de la plus longue expression. */}
      <span className="typewriter-ghost" aria-hidden="true">
        {longest}
      </span>
      <span className="typewriter-live">
        <span className="typewriter-text">{text}</span>
        <span
          className="typewriter-cursor"
          style={{ backgroundColor: accentColor, width: `${cursorWidth}px` }}
          aria-hidden="true"
        />
      </span>
    </span>
  );
}
