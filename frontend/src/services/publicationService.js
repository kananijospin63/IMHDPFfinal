// Appels API des publications publiques.
import api from './api.js';

export async function listPublications({ page = 1, limit = 9, categorie } = {}) {
  const { data } = await api.get('/publications', {
    params: { page, limit, ...(categorie ? { categorie } : {}) },
  });
  // `items` reste toujours un tableau : une charge utile inattendue ne doit
  // pas faire planter le rendu de la page.
  return { items: Array.isArray(data?.data) ? data.data : [], meta: data?.meta ?? null };
}

export async function getPublication(slug) {
  const { data } = await api.get(`/publications/${encodeURIComponent(slug)}`);
  return data.data;
}

export async function listCategories() {
  const { data } = await api.get('/publications/categories');
  return data.data;
}
