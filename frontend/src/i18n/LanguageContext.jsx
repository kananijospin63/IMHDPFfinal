// Contexte de langue du site public (français / anglais).
//
// Le choix est mémorisé dans le navigateur et appliqué à `document.documentElement.lang`
// pour que les lecteurs d'écran et les moteurs de recherche suivent la langue
// réellement affichée.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, TRANSLATIONS } from './translations.js';

const STORAGE_KEY = 'mhdp_lang';
const DEFAULT_LANGUAGE = 'fr';

function isSupported(code) {
  return LANGUAGES.some((language) => language.code === code);
}

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isSupported(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Lit une clé pointée (`home.heroLead`) dans un arbre de traductions. */
function readPath(tree, path) {
  return path.split('.').reduce((node, key) => {
    if (node && typeof node === 'object' && key in node) return node[key];
    return undefined;
  }, tree);
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => readStoredLanguage() || DEFAULT_LANGUAGE);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Mode navigation privée : le choix vaut pour la session en cours.
    }
  }, [lang]);

  const setLang = useCallback((code) => {
    if (isSupported(code)) setLangState(code);
  }, []);

  /**
   * `t('nav.home')` renvoie le libellé dans la langue courante. Si la clé
   * n'existe pas encore en anglais, on retombe sur le français : un texte
   * manquant ne doit jamais laisser un trou dans l'interface.
   */
  const t = useCallback(
    (path, fallback = '') => {
      const value = readPath(TRANSLATIONS[lang], path);
      if (typeof value === 'string') return value;

      const french = readPath(TRANSLATIONS[DEFAULT_LANGUAGE], path);
      if (typeof french === 'string') return french;

      return fallback || path;
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, t, languages: LANGUAGES, isEnglish: lang === 'en' }),
    [lang, setLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useI18n doit être utilisé à l’intérieur de <LanguageProvider>.');
  }
  return context;
}

export default LanguageContext;
