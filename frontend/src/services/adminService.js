// Services d'administration : un fichier par module.
// Tous les appels passent par l'instance Axios centrale (jeton JWT inclus).
import api from './api.js';

/** Construit les paramètres de requête en ignorant les valeurs vides. */
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
}

function unwrap(response) {
  return { data: response.data.data, meta: response.data.meta };
}

// --- Tableau de bord ---
export async function getDashboardStats() {
  return unwrap(await api.get('/admin/dashboard'));
}

// --- Publications ---
export async function listPublications(params = {}) {
  return unwrap(await api.get('/admin/publications', { params: cleanParams(params) }));
}

export async function getPublication(id) {
  return unwrap(await api.get(`/admin/publications/${id}`));
}

export async function getPublicationOptions() {
  return unwrap(await api.get('/admin/publications/options'));
}

export async function createPublication(formData) {
  return unwrap(await api.post('/admin/publications', formData));
}

export async function updatePublication(id, formData) {
  return unwrap(await api.put(`/admin/publications/${id}`, formData));
}

export async function updatePublicationStatus(id, statut) {
  return unwrap(await api.patch(`/admin/publications/${id}/statut`, { statut }));
}

export async function deletePublication(id) {
  return unwrap(await api.delete(`/admin/publications/${id}`));
}

// --- Newsletter ---
// --- Diffusion de messages (broadcast) ---
export async function getBroadcastSettings() {
  return unwrap(await api.get('/admin/broadcast/settings'));
}

export async function listBroadcasts(params = {}) {
  return unwrap(await api.get('/admin/broadcast', { params: cleanParams(params) }));
}

export async function getBroadcast(id) {
  return unwrap(await api.get(`/admin/broadcast/${id}`));
}

export async function sendBroadcast(payload) {
  return unwrap(await api.post('/admin/broadcast', payload));
}

export async function listNewsletter(params = {}) {
  return unwrap(await api.get('/admin/newsletter', { params: cleanParams(params) }));
}

export async function getNewsletterStats() {
  return unwrap(await api.get('/admin/newsletter/stats'));
}

export async function createNewsletterSubscriber(payload) {
  return unwrap(await api.post('/admin/newsletter', payload));
}

export async function updateNewsletterStatus(id, statut) {
  return unwrap(await api.patch(`/admin/newsletter/${id}/statut`, { statut }));
}

export async function deleteNewsletterSubscriber(id) {
  return unwrap(await api.delete(`/admin/newsletter/${id}`));
}

// --- Messages ---
export async function listMessages(params = {}) {
  return unwrap(await api.get('/admin/messages', { params: cleanParams(params) }));
}

export async function getMessage(id) {
  return unwrap(await api.get(`/admin/messages/${id}`));
}

export async function updateMessageStatus(id, statut) {
  return unwrap(await api.patch(`/admin/messages/${id}/statut`, { statut }));
}

export async function deleteMessage(id) {
  return unwrap(await api.delete(`/admin/messages/${id}`));
}

// --- Commentaires ---
export async function listCommentaires(params = {}) {
  return unwrap(await api.get('/admin/commentaires', { params: cleanParams(params) }));
}

export async function updateCommentaireStatus(id, statut) {
  return unwrap(await api.patch(`/admin/commentaires/${id}/statut`, { statut }));
}

export async function deleteCommentaire(id) {
  return unwrap(await api.delete(`/admin/commentaires/${id}`));
}

// --- Agents ---
export async function listAgents(params = {}) {
  return unwrap(await api.get('/admin/agents', { params: cleanParams(params) }));
}

export async function getAgent(id) {
  return unwrap(await api.get(`/admin/agents/${id}`));
}

export async function createAgent(formData) {
  return unwrap(await api.post('/admin/agents', formData));
}

export async function updateAgent(id, formData) {
  return unwrap(await api.put(`/admin/agents/${id}`, formData));
}

export async function deleteAgent(id) {
  return unwrap(await api.delete(`/admin/agents/${id}`));
}

// --- Membres ---
export async function listMembres(params = {}) {
  return unwrap(await api.get('/admin/membres', { params: cleanParams(params) }));
}

export async function getMembre(id) {
  return unwrap(await api.get(`/admin/membres/${id}`));
}

export async function createMembre(formData) {
  return unwrap(await api.post('/admin/membres', formData));
}

export async function updateMembre(id, formData) {
  return unwrap(await api.put(`/admin/membres/${id}`, formData));
}

export async function deleteMembre(id) {
  return unwrap(await api.delete(`/admin/membres/${id}`));
}

// --- Cartes (service et membres) ---
const CARD_ENDPOINTS = {
  service: '/admin/cartes-service',
  membre: '/admin/cartes-membres',
};

function cardEndpoint(type) {
  const endpoint = CARD_ENDPOINTS[type];
  if (!endpoint) throw new Error('Type de carte inconnu.');
  return endpoint;
}

export async function listCards(type, params = {}) {
  return unwrap(await api.get(cardEndpoint(type), { params: cleanParams(params) }));
}

export async function getCard(type, id) {
  return unwrap(await api.get(`${cardEndpoint(type)}/${id}`));
}

export async function createCard(type, payload) {
  return unwrap(await api.post(cardEndpoint(type), payload));
}

export async function updateCard(type, id, payload) {
  return unwrap(await api.put(`${cardEndpoint(type)}/${id}`, payload));
}

export async function revokeCard(type, id, motifRevocation) {
  return unwrap(await api.post(`${cardEndpoint(type)}/${id}/revoquer`, { motifRevocation }));
}

export async function regenerateCardQr(type, id) {
  return unwrap(await api.post(`${cardEndpoint(type)}/${id}/qrcode`));
}

export async function deleteCard(type, id) {
  return unwrap(await api.delete(`${cardEndpoint(type)}/${id}`));
}

// --- Vérification et historique ---
export async function verifyCard(valeur) {
  return unwrap(await api.post('/admin/verification', { valeur }));
}

export async function listHistorique(params = {}) {
  return unwrap(await api.get('/admin/historique', { params: cleanParams(params) }));
}

// --- Suppression de l'historique des cartes ---
/** `type` : 'tous' (defaut), 'service' ou 'membre'. */
export async function clearHistorique(type = 'tous') {
  return unwrap(await api.delete('/admin/historique', { params: { type } }));
}

// --- Gestion des comptes administrateurs (super administrateur) ---
export async function listUsers(params = {}) {
  return unwrap(await api.get('/admin/utilisateurs', { params: cleanParams(params) }));
}

export async function createUser(payload) {
  return unwrap(await api.post('/admin/utilisateurs', payload));
}

export async function updateUser(id, payload) {
  return unwrap(await api.put(`/admin/utilisateurs/${id}`, payload));
}

export async function setUserStatus(id, actif) {
  return unwrap(await api.patch(`/admin/utilisateurs/${id}/statut`, { actif }));
}

export async function resetUserPassword(id, motDePasse) {
  return unwrap(await api.patch(`/admin/utilisateurs/${id}/mot-de-passe`, { motDePasse }));
}

export async function deleteUser(id) {
  return unwrap(await api.delete(`/admin/utilisateurs/${id}`));
}
