// Appels lies a l'etat de sante de l'API (verification de la liaison frontend/backend).
import api from './api.js';

export async function getHealth() {
  const { data } = await api.get('/health');
  return data.data;
}
