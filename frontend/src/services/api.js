// Instance Axios centrale : URL de base, jeton JWT, gestion globale des erreurs.
import axios from 'axios';

const TOKEN_STORAGE_KEY = 'mhdp_admin_token';

// En production (Vercel), VITE_API_URL doit pointer vers l'API Render.
// Sans cette variable, les requetes partiraient sur /api du domaine Vercel (404).
const configuredBaseUrl = (import.meta.env.VITE_API_URL || '').trim();

if (!configuredBaseUrl && !import.meta.env.DEV) {
  console.error(
    '[api] VITE_API_URL est absent : definissez-le dans Vercel ' +
      '(Settings > Environment Variables) puis redeployez.'
  );
}

const API_BASE_URL =
  configuredBaseUrl || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

/**
 * Origine du serveur (sans le préfixe /api) : sert à construire les URL absolues
 * des fichiers servis par l'API (`/uploads/...`, `/qrcodes/...`).
 */
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/** Résout une URL de fichier renvoyée par l'API en URL affichable. */
export function resolveAssetUrl(value) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;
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
  baseURL: API_BASE_URL,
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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Jeton absent, expiré ou invalide : on nettoie la session locale.
    if (status === 401 && tokenStorage.get()) {
      tokenStorage.clear();
      window.dispatchEvent(new Event('mhdp:unauthorized'));
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Le serveur met trop de temps à répondre.'
        : "Impossible de joindre le serveur. Vérifiez que l’API est démarrée.");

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
