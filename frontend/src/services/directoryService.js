// Annuaire public : agents et membres.
import api from './api.js';

export async function listAgents({ page = 1, limit = 12 } = {}) {
  const { data } = await api.get('/agents', { params: { page, limit } });
  return { items: data.data, meta: data.meta };
}

export async function listMembres({ page = 1, limit = 12 } = {}) {
  const { data } = await api.get('/membres', { params: { page, limit } });
  return { items: data.data, meta: data.meta };
}
