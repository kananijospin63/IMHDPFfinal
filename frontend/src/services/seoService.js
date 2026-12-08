// Service du module SEO – Référencement (toutes les routes admin sont JWT).
import api from './api.js';

const unwrap = (response) => response.data.data;

/* Paramètres généraux */
export const getSeoSettings = async () => unwrap(await api.get('/admin/seo/settings'));
export const updateSeoSettings = async (payload) =>
  unwrap(await api.put('/admin/seo/settings', payload));

/* SEO des pages */
export const listSeoPages = async () => unwrap(await api.get('/admin/seo/pages'));
export const updateSeoPage = async (payload) => unwrap(await api.put('/admin/seo/pages', payload));

/* SEO des publications */
export const listSeoPublications = async () => unwrap(await api.get('/admin/seo/publications'));
export const getSeoPublication = async (id) => unwrap(await api.get(`/admin/seo/publications/${id}`));
export const saveSeoPublication = async (id, payload) =>
  unwrap(await api.put(`/admin/seo/publications/${id}`, payload));

/* Images */
export const listSeoImages = async () => unwrap(await api.get('/admin/seo/images'));
export const updateSeoImage = async (payload) => unwrap(await api.put('/admin/seo/images', payload));

/* Redirections */
export const listSeoRedirects = async () => unwrap(await api.get('/admin/seo/redirects'));
export const createSeoRedirect = async (payload) => unwrap(await api.post('/admin/seo/redirects', payload));
export const updateSeoRedirect = async (id, payload) =>
  unwrap(await api.put(`/admin/seo/redirects/${id}`, payload));
export const deleteSeoRedirect = async (id) => unwrap(await api.delete(`/admin/seo/redirects/${id}`));

/* Sitemap, robots, données structurées */
export const getSitemapXml = async () => (await api.get('/admin/seo/sitemap', { responseType: 'text' })).data;
export const getRobotsAdmin = async () => unwrap(await api.get('/admin/seo/robots'));
export const updateRobots = async (robots) => unwrap(await api.put('/admin/seo/robots', { robots }));
export const getStructuredData = async (path = '/') =>
  unwrap(await api.get('/admin/seo/structured-data', { params: { path } }));

/* Analyse */
export const getSeoAnalysis = async () => unwrap(await api.get('/admin/seo/analysis'));
export const analyzeSeoPublication = async (id) => unwrap(await api.get(`/admin/seo/analysis/${id}`));

/* Google Search Console */
export const getGscAuthUrl = async (redirectUri) =>
  unwrap(await api.get('/admin/seo/gsc/auth-url', { params: { redirectUri } }));
export const getGscStats = async () => unwrap(await api.get('/admin/seo/gsc/stats'));

/* Métadonnées publiques (repli quand le pré-rendu n'est pas disponible) */
export const getPublicMetadata = async (path) =>
  unwrap(await api.get('/seo/metadata', { params: { path } }));
