// Vérification d'une carte à partir du jeton du QR Code.
import api from './api.js';

export async function verifyCard(token) {
  const { data } = await api.get(`/verify/${encodeURIComponent(token)}`);
  return data.data;
}
