// Assainissement du HTML des publications.
//
// Le contenu d'une publication est desormais mis en forme depuis l'editeur de
// l'administration (gras, italique, souligne, couleur, taille). Il est donc
// rendu comme du HTML cote site public : il doit passer par un filtre strict
// AVANT d'etre stocke, sinon un compte compromis pourrait injecter un script
// qui s'executerait chez chaque visiteur.
//
// Le filtre repose sur une liste blanche : tout ce qui n'y figure pas est
// supprime (balises inconnues) ou neutralise (attributs inconnus, valeurs de
// style hors liste). Aucune dependance externe : la logique reste auditable.

// Balises autorisees. Aucune balise interactive ni media : le contenu est du
// texte mis en forme, pas une page web.
const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'blockquote',
  'span',
  'div',
  'a',
]);

// Balises auto-fermantes (jamais de contenu ni de fermeture).
const VOID_TAGS = new Set(['br']);

// Proprietes de style autorisees, avec leur validateur.
const STYLE_RULES = {
  'font-size': (v) => /^(0\.(7[5-9]|[89]\d?)|[1-3](\.\d+)?)(rem|em|px)$/.test(v) || /^\d{1,2}(px)$/.test(v),
  'font-weight': (v) => /^(normal|bold|[1-9]00)$/.test(v),
  'font-style': (v) => /^(normal|italic)$/.test(v),
  'text-decoration': (v) => /^(none|underline|line-through)(\s+(underline|line-through))*$/.test(v),
  color: (v) => /^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\([\d\s.,%]+\)$/i.test(v),
  'text-align': (v) => /^(left|right|center|justify)$/.test(v),
  'background-color': (v) => /^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\([\d\s.,%]+\)$/i.test(v),
};

// Attributs autorises par balise (en plus de `style`, filtre a part).
const ALLOWED_ATTRS = {
  a: new Set(['href', 'title', 'target', 'rel']),
};

// Schemes d'URL acceptes pour les liens.
const SAFE_URL = /^(https?:\/\/|mailto:|\/)/i;

/** Decode les entites HTML basiques utilisees pour contourner le filtre. */
function decodeEntities(text) {
  return text
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&');
}

/**
 * Filtre une chaine de style et ne conserve que les proprietes autorisees
 * dont la valeur passe le validateur.
 */
function sanitizeStyle(value) {
  return String(value)
    .split(';')
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .reduce((kept, declaration) => {
      const index = declaration.indexOf(':');
      if (index === -1) return kept;

      const property = declaration.slice(0, index).trim().toLowerCase();
      const rawValue = declaration.slice(index + 1).trim();

      // `url(...)`, `expression(...)` et les caracteres de rupture sont
      // refuses partout : ce sont les vecteurs classiques d'injection.
      if (/url\s*\(|expression\s*\(|javascript:|[<>"]/i.test(rawValue)) return kept;

      const rule = STYLE_RULES[property];
      if (rule && rule(rawValue)) kept.push(`${property}: ${rawValue}`);
      return kept;
    }, [])
    .join('; ');
}

/**
 * Nettoie le HTML d'une publication.
 *
 * @param {string} html Contenu saisi dans l'editeur.
 * @returns {string} HTML ne contenant que les balises et styles autorises.
 */
export function sanitizePublicationHtml(html) {
  if (typeof html !== 'string' || !html) return '';

  let output = html;

  // 1. Supprime integralement les blocs dont le contenu est dangereux, avec
  //    leur contenu (sinon le texte interne ressortirait comme du HTML).
  output = output.replace(/<(script|style|iframe|object|embed|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  // 2. Supprime les balises auto-fermantes dangereuses et les commentaires.
  output = output.replace(/<(script|style|iframe|object|embed|svg|math|link|meta|base)\b[^>]*\/?>/gi, '');
  output = output.replace(/<!--[\s\S]*?-->/g, '');

  // 3. Traite chaque balise restante une par une.
  output = output.replace(/<\/?([a-z][a-z0-9]*)\b([^>]*)>/gi, (match, rawTag, rawAttrs) => {
    const tag = rawTag.toLowerCase();
    const isClosing = match.startsWith('</');

    if (!ALLOWED_TAGS.has(tag)) return '';

    if (isClosing) return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    if (VOID_TAGS.has(tag)) return `<${tag}>`;

    const allowed = ALLOWED_ATTRS[tag] || new Set();
    const attrs = [];

    // Parcourt les attributs `nom="valeur"`, `nom='valeur'` ou `nom=valeur`.
    const attrPattern = /([a-z_:][a-z0-9_.:-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
    let found;
    while ((found = attrPattern.exec(rawAttrs)) !== null) {
      const name = found[1].toLowerCase();
      const value = found[3] ?? found[4] ?? found[5] ?? '';

      if (name === 'style') {
        const style = sanitizeStyle(decodeEntities(value));
        if (style) attrs.push(`style="${style}"`);
        continue;
      }

      if (!allowed.has(name)) continue;

      if (name === 'href') {
        const href = decodeEntities(value).trim();
        if (!SAFE_URL.test(href)) continue;
        attrs.push(`href="${href.replace(/"/g, '&quot;')}"`);
        continue;
      }

      if (name === 'target') {
        if (value !== '_blank' && value !== '_self') continue;
        attrs.push('target="_blank"');
        continue;
      }

      if (name === 'rel') {
        attrs.push('rel="noopener noreferrer"');
        continue;
      }

      attrs.push(`${name}="${decodeEntities(value).replace(/"/g, '&quot;')}"`);
    }

    // Un lien ouvert dans un nouvel onglet doit toujours etre protege.
    if (tag === 'a' && attrs.some((a) => a.startsWith('target=')) && !attrs.some((a) => a.startsWith('rel='))) {
      attrs.push('rel="noopener noreferrer"');
    }

    return `<${tag}${attrs.length ? ` ${attrs.join(' ')}` : ''}>`;
  });

  // 4. Les entites encodees (`&lt;script&gt;`) restent du texte inerte : le
  //    navigateur les affiche sans les interpreter, il ne faut donc pas y
  //    toucher — les supprimer abimerait le texte legitime.

  return output.trim();
}

/**
 * Retire les balises pour obtenir le texte brut. Sert au comptage de
 * caracteres (le minimum de 20 caracteres porte sur le texte, pas sur le HTML).
 */
export function htmlToPlainText(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[2-4]|blockquote)>/gi, '\n')
      .replace(/<[^>]*>/g, '')
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
