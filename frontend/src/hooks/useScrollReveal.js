// Revelation sequentielle au defilement.
//
// Les elements marques avec `data-reveal` (ou places dans un conteneur
// marque) apparaissent l'un apres l'autre lorsqu'ils entrent dans la
// fenetre : l'element visible declenche l'animation, puis les suivants
// s'enchainent avec un petit decalage.
//
// Le composant ne modifie aucun contenu : il ajoute seulement des classes
// et un style de retard calcule a partir de la position de l'element.
import { useEffect, useRef } from 'react';

const DEFAULT_OPTIONS = {
  // Selecteur des elements a reveler a l'interieur de la racine observee.
  selector: '[data-reveal]',
  // Decalage (ms) entre deux elements consecutifs de la meme sequence.
  stagger: 120,
  // Marge autour de la fenetre pour anticiper l'apparition.
  rootMargin: '0px 0px -12% 0px',
  // Seuil de declenchement de l'observateur.
  threshold: 0.15,
};

/**
 * @param {object} [options]
 * @param {string} [options.selector]      Selecteur des elements a reveler.
 * @param {number} [options.stagger]       Decalage entre deux elements.
 * @param {string} [options.rootMargin]    Marge de l'observateur.
 * @param {number} [options.threshold]     Seuil de declenchement.
 * @param {boolean} [options.disabled]     Desactive l'animation.
 */
export default function useScrollReveal(options = {}) {
  const rootRef = useRef(null);
  const config = { ...DEFAULT_OPTIONS, ...options };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (config.disabled) return undefined;

    // Pas d'observateur : on affiche tout directement (fallback ancien
    // navigateurs / environment de test).
    if (typeof IntersectionObserver === 'undefined') {
      root.querySelectorAll(config.selector).forEach((node) => {
        node.classList.add('is-revealed');
      });
      return undefined;
    }

    const items = Array.from(root.querySelectorAll(config.selector));
    if (!items.length) return undefined;

    // Regroupement par sequence : chaque conteneur possedant
    // `data-reveal-group` revele ses enfants l'un apres l'autre.
    const groups = new Map();
    items.forEach((node) => {
      const group = node.closest('[data-reveal-group]');
      const key = group ? group.dataset.revealGroup : '__root__';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(node);
    });

    // Ordre stable dans chaque groupe : position dans le document.
    groups.forEach((nodes) => {
      nodes.sort((a, b) => {
        const rectA = a.getBoundingClientRect();
        const rectB = b.getBoundingClientRect();
        return rectA.top - rectB.top;
      });
    });

    const revealed = new WeakSet();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const node = entry.target;
          if (revealed.has(node)) return;
          revealed.add(node);

          const group = node.closest('[data-reveal-group]');
          const key = group ? group.dataset.revealGroup : '__root__';
          const siblings = groups.get(key) || [];
          const index = siblings.indexOf(node);
          const delay = index > 0 ? index * config.stagger : 0;

          node.style.setProperty('--reveal-delay', `${delay}ms`);
          node.classList.add('is-revealed');
          observer.unobserve(node);
        });
      },
      { rootMargin: config.rootMargin, threshold: config.threshold }
    );

    items.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [config.disabled, config.selector, config.stagger, config.rootMargin, config.threshold]);

  return rootRef;
}
