// Appels API des publications publiques.
import api from './api.js';

export async function listPublications({ page = 1, limit = 9, categorie } = {}) {
  const { data } = await api.get('/publications', {
    params: { page, limit, ...(categorie ? { categorie } : {}) },
  });
  return { items: data.data, meta: data.meta };
}

export async function getPublication(slug) {
  const { data } = await api.get(`/publications/${encodeURIComponent(slug)}`);
  return data.data;
}

export async function listCategories() {
  const { data } = await api.get('/publications/categories');
  return data.data;
}
