// Éditeur de contenu des publications.
//
// Le texte est saisi dans une zone `contentEditable` : la mise en forme
// (gras, italique, souligné, couleur, taille) s'applique sur la sélection,
// comme dans un traitement de texte. Le HTML produit est nettoyé côté serveur
// avant d'être stocké (voir `backend/src/utils/sanitizeHtml.js`) : cet éditeur
// ne fait donc aucune confiance au contenu, il se contente de le composer.
//
// Commandes disponibles :
//   - gras, italique, souligné, barré ;
//   - couleur du texte (palette + sélecteur libre) ;
//   - taille de police (petite, normale, grande, très grande, énorme) ;
//   - titres de section, listes, citation ;
//   - liens.

import { useCallback, useEffect, useRef, useState } from 'react';

const TEXT_COLORS = [
  { value: '#262733', label: 'Noir' },
  { value: '#1d6f42', label: 'Vert MHDP' },
  { value: '#1d60f1', label: 'Bleu' },
  { value: '#d31212', label: 'Rouge' },
  { value: '#b8860b', label: 'Or' },
  { value: '#6c757d', label: 'Gris' },
];

const FONT_SIZES = [
  { value: '0.875rem', label: 'Petite' },
  { value: '1rem', label: 'Normale' },
  { value: '1.25rem', label: 'Grande' },
  { value: '1.5rem', label: 'Très grande' },
  { value: '2rem', label: 'Énorme' },
];

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Texte de la publication…',
  error = false,
  hint,
  label = 'Contenu',
  htmlFor = 'contenu',
  required = false,
}) {
  const editorRef = useRef(null);
  // Évite la boucle valeur -> DOM -> onChange -> valeur pendant la frappe.
  const isInternalUpdate = useRef(false);

  const [active, setActive] = useState({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
  });
  const [colorOpen, setColorOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);

  // Synchronise le DOM quand la valeur change depuis l'extérieur (chargement
  // d'une publication existante), sans casser le curseur pendant la frappe.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }
    if (editor.innerHTML !== value) {
      editor.innerHTML = value || '';
    }
  }, [value]);

  const emitChange = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    isInternalUpdate.current = true;
    onChange?.(editor.innerHTML);
  }, [onChange]);

  /** Lit l'état des marques au niveau du curseur pour allumer les boutons. */
  const syncActiveState = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const node = selection.anchorNode;
    const element = node?.nodeType === 1 ? node : node?.parentElement;
    if (!element || !editorRef.current?.contains(element)) return;

    setActive({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strike: document.queryCommandState('strikeThrough'),
    });
  }, []);

  /**
   * Applique une commande de mise en forme.
   * `execCommand` est déprécié mais reste le seul mécanisme universel qui
   * respecte la sélection dans un `contentEditable` ; il est utilisé ici avec
   * des valeurs contrôlées, jamais issues d'une saisie libre.
   */
  const runCommand = (command, commandValue = null) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();

    // Sans sélection, on place le curseur à la fin pour éviter une commande
    // silencieuse qui ne ferait rien.
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    document.execCommand(command, false, commandValue);
    emitChange();
    syncActiveState();
  };

  /** Change la taille du texte sélectionné (ou du curseur). */
  const applyFontSize = (size) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      // Pas de sélection : on applique à tout ce qui sera tapé ensuite.
      document.execCommand('fontSize', false, '7');
      // `fontSize` ne produit que des tailles 1-7 : on remplace le marqueur
      // par un span portant la taille exacte demandée.
      editor.querySelectorAll('font[size="7"]').forEach((node) => {
        const span = document.createElement('span');
        span.style.fontSize = size;
        span.innerHTML = node.innerHTML;
        node.replaceWith(span);
      });
      emitChange();
      return;
    }

    const range = selection.getRangeAt(0);
    if (range.collapsed) {
      document.execCommand('fontSize', false, '7');
      editor.querySelectorAll('font[size="7"]').forEach((node) => {
        const span = document.createElement('span');
        span.style.fontSize = size;
        span.innerHTML = node.innerHTML;
        node.replaceWith(span);
      });
    } else {
      // Enveloppe la sélection dans un span de la taille voulue.
      const span = document.createElement('span');
      span.style.fontSize = size;
      span.appendChild(range.extractContents());
      range.insertNode(span);
      selection.removeAllRanges();
      const next = document.createRange();
      next.selectNodeContents(span);
      selection.addRange(next);
    }

    emitChange();
    setSizeOpen(false);
  };

  const insertLink = () => {
    const url = window.prompt('Adresse du lien (https://…)');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      window.alert('Seules les adresses commençant par http:// ou https:// sont acceptées.');
      return;
    }
    runCommand('createLink', url);
  };

  const handlePaste = (event) => {
    // Colle en texte brut : évite d'importer du HTML d'une autre application,
    // que le serveur refuserait de toute façon.
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain') || '';
    document.execCommand('insertText', false, text);
    emitChange();
  };

  return (    <div className="rte">
      <div className="d-flex justify-content-between align-items-baseline mb-2">
        <label className="form-label mb-0" htmlFor={htmlFor}>
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
        <span className="small text-mhdp-muted">{value.replace(/<[^>]*>/g, '').length} caractères</span>
      </div>

      <div className={`rte-shell ${error ? 'is-invalid' : ''}`}>
        <div className="rte-toolbar" role="toolbar" aria-label="Mise en forme du contenu">
          {/* Gras, italique, souligné, barré */}
          <button
            type="button"
            className={`rte-btn ${active.bold ? 'is-active' : ''}`}
            onClick={() => runCommand('bold')}
            title="Gras (Ctrl+B)"
            aria-label="Gras"
            aria-pressed={active.bold}
          >
            <i className="bi bi-type-bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`rte-btn ${active.italic ? 'is-active' : ''}`}
            onClick={() => runCommand('italic')}
            title="Italique (Ctrl+I)"
            aria-label="Italique"
            aria-pressed={active.italic}
          >
            <i className="bi bi-type-italic" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`rte-btn ${active.underline ? 'is-active' : ''}`}
            onClick={() => runCommand('underline')}
            title="Souligné (Ctrl+U)"
            aria-label="Souligné"
            aria-pressed={active.underline}
          >
            <i className="bi bi-type-underline" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`rte-btn ${active.strike ? 'is-active' : ''}`}
            onClick={() => runCommand('strikeThrough')}
            title="Barré"
            aria-label="Barré"
            aria-pressed={active.strike}
          >
            <i className="bi bi-type-strikethrough" aria-hidden="true" />
          </button>

          <span className="rte-sep" aria-hidden="true" />

          {/* Couleur du texte */}
          <div className="rte-dropdown">
            <button
              type="button"
              className="rte-btn rte-btn-wide"
              onClick={() => {
                setColorOpen((v) => !v);
                setSizeOpen(false);
              }}
              title="Couleur du texte"
              aria-label="Couleur du texte"
              aria-expanded={colorOpen}
            >
              <i className="bi bi-palette" aria-hidden="true" />
              <i className="bi bi-caret-down-fill rte-caret" aria-hidden="true" />
            </button>
            {colorOpen && (
              <div className="rte-menu">
                <div className="rte-swatches">
                  {TEXT_COLORS.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className="rte-swatch"
                      style={{ backgroundColor: color.value }}
                      onClick={() => {
                        runCommand('foreColor', color.value);
                        setColorOpen(false);
                      }}
                      title={color.label}
                      aria-label={color.label}
                    />
                  ))}
                </div>
                <label className="rte-menu-row">
                  <span>Autre couleur</span>
                  <input
                    type="color"
                    className="rte-color-input"
                    defaultValue="#1d60f1"
                    onChange={(event) => runCommand('foreColor', event.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Taille de police */}
          <div className="rte-dropdown">
            <button
              type="button"
              className="rte-btn rte-btn-wide"
              onClick={() => {
                setSizeOpen((v) => !v);
                setColorOpen(false);
              }}
              title="Taille du texte"
              aria-label="Taille du texte"
              aria-expanded={sizeOpen}
            >
              <i className="bi bi-fonts" aria-hidden="true" />
              <i className="bi bi-caret-down-fill rte-caret" aria-hidden="true" />
            </button>
            {sizeOpen && (
              <div className="rte-menu">
                {FONT_SIZES.map((size) => (
                  <button
                    key={size.value}
                    type="button"
                    className="rte-menu-item"
                    onClick={() => applyFontSize(size.value)}
                  >
                    <span style={{ fontSize: size.value }}>Aa</span>
                    <span>{size.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="rte-sep" aria-hidden="true" />

          {/* Structure : titres, listes, citation */}
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('formatBlock', '<h2>')}
            title="Titre de section"
            aria-label="Titre de section"
          >
            H2
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('formatBlock', '<h3>')}
            title="Sous-titre"
            aria-label="Sous-titre"
          >
            H3
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('formatBlock', '<p>')}
            title="Paragraphe normal"
            aria-label="Paragraphe normal"
          >
            <i className="bi bi-text-paragraph" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('insertUnorderedList')}
            title="Liste à puces"
            aria-label="Liste à puces"
          >
            <i className="bi bi-list-ul" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('insertOrderedList')}
            title="Liste numérotée"
            aria-label="Liste numérotée"
          >
            <i className="bi bi-list-ol" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('formatBlock', '<blockquote>')}
            title="Citation"
            aria-label="Citation"
          >
            <i className="bi bi-quote" aria-hidden="true" />
          </button>
          <button type="button" className="rte-btn" onClick={insertLink} title="Lien" aria-label="Insérer un lien">
            <i className="bi bi-link-45deg" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rte-btn"
            onClick={() => runCommand('removeFormat')}
            title="Effacer la mise en forme"
            aria-label="Effacer la mise en forme"
          >
            <i className="bi bi-eraser" aria-hidden="true" />
          </button>
        </div>

        <div
          id={htmlFor}
          ref={editorRef}
          className="rte-content"
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          data-placeholder={placeholder}
          onInput={emitChange}
          onBlur={emitChange}
          onPaste={handlePaste}
          onKeyUp={syncActiveState}
          onMouseUp={syncActiveState}
          onFocus={syncActiveState}
          suppressContentEditableWarning
        />
      </div>

      {hint && <div className="form-text">{hint}</div>}
    </div>
  );
}
