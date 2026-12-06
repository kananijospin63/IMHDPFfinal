// Instance Axios centrale : URL de base, jeton JWT, gestion globale des erreurs.
import axios from 'axios';

const TOKEN_STORAGE_KEY = 'mhdp_admin_token';

/**
 * En production, l'API est servie sur la **même origine** que le site :
 * `vercel.json` réécrit `/api/*`, `/uploads/*` et `/qrcodes/*` vers le service
 * Render. Une requête same-origin ne déclenche aucun contrôle CORS, donc le
 * site fonctionne quel que soit le domaine attribué (domaine Vercel, domaine
 * personnalisé, URL de prévisualisation) sans rien configurer côté Render.
 *
 * `VITE_API_URL` reste prioritaire si elle est définie (développement local ou
 * API dédiée). Si elle pointe vers une adresse morte, la première lecture en
 * échec bascule automatiquement sur la même origine.
 */
const SAME_ORIGIN_BASE = '/api';

const configuredBaseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

const initialBaseUrl =
  configuredBaseUrl || (import.meta.env.DEV ? 'http://localhost:5000/api' : SAME_ORIGIN_BASE);

let activeBaseUrl = initialBaseUrl;

/** URL de base réellement utilisée (diagnostic). */
export function getApiBaseUrl() {
  return activeBaseUrl;
}

/**
 * Origine du serveur (sans le préfixe /api) : sert à construire les URL absolues
 * des fichiers servis par l'API (`/uploads/...`, `/qrcodes/...`).
 * Calculée à la demande, car l'URL de base peut changer après un repli.
 */
function apiOrigin() {
  return activeBaseUrl.replace(/\/api\/?$/, '');
}

/**
 * Origine des fichiers (`/uploads/...`, `/qrcodes/...`).
 *
 * En production le build est servi par le meme domaine que l'API : `vercel.json`
 * reecrit `/uploads/*` et `/qrcodes/*` vers Render. Passer par l'origine de la
 * page permet de servir directement les fichiers presents dans le build, sans
 * aller-retour vers Render (ni attente de reveil du service).
 *
 * En developpement, Vite ne sert pas ces dossiers : il faut viser l'API.
 */
function assetOrigin() {
  if (!import.meta.env.DEV && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return apiOrigin();
}

/** Résout une URL de fichier renvoyée par l'API en URL affichable. */
export function resolveAssetUrl(value) {
  if (!value) return null;
  // URL absolue, image embarquée (`data:`) ou blob : déjà affichable telle quelle.
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) return value;
  const origin = assetOrigin();
  return `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
}

export const tokenStorage = {
  get() {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  },
  set(token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  },
  clear() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  },
};

const api = axios.create({
  baseURL: activeBaseUrl,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Vrai quand la requête n'a pas atteint l'API elle-même : réseau coupé, DNS,
 * CORS refusé, ou page HTML renvoyée à la place du JSON (signe d'une URL d'API
 * incorrecte, typiquement un `404 Not Found` en texte brut).
 */
function isApiUnreachable(error) {
  if (!error.response) return true;
  const { status, data } = error.response;
  return status === 404 && typeof data === 'string';
}

/** Message de repli quand le serveur n'a rien dit d'exploitable. */
function buildFallbackMessage(error) {
  const status = error.response?.status;

  if (status === 401) return 'Session expirée. Veuillez vous reconnecter.';
  if (status === 403) {
    return "L'API a refusé la requête : ce domaine n'est pas autorisé (CORS).";
  }
  if (status === 404) {
    return "L'API est introuvable à cette adresse : vérifiez l'URL configurée.";
  }
  if (status >= 500) {
    return 'Le serveur a rencontré une erreur. Réessayez dans quelques instants.';
  }
  if (error.code === 'ECONNABORTED') {
    return 'Le serveur met trop de temps à répondre.';
  }
  return 'Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.';
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const method = (config?.method || 'get').toLowerCase();

    // Repli same-origin, uniquement sur les lectures (aucun risque de double
    // envoi d'un formulaire) et une seule fois par requête.
    const shouldFallback =
      Boolean(config) &&
      !config.__sameOriginRetry &&
      activeBaseUrl !== SAME_ORIGIN_BASE &&
      method === 'get' &&
      isApiUnreachable(error);

    if (shouldFallback) {
      activeBaseUrl = SAME_ORIGIN_BASE;
      api.defaults.baseURL = SAME_ORIGIN_BASE;

      return api.request({
        ...config,
        baseURL: SAME_ORIGIN_BASE,
        __sameOriginRetry: true,
      });
    }

    const status = error.response?.status;

    // Jeton absent, expiré ou invalide : on nettoie la session locale.
    if (status === 401 && tokenStorage.get()) {
      tokenStorage.clear();
      window.dispatchEvent(new Event('mhdp:unauthorized'));
    }

    // Le message du serveur reste prioritaire : il est déjà rédigé pour l'utilisateur.
    const message = error.response?.data?.message || buildFallbackMessage(error);

    return Promise.reject(
      Object.assign(new Error(message), {
        status,
        errors: error.response?.data?.errors,
        original: error,
      })
    );
  }
);

export default api;
