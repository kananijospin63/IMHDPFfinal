// Appels API des commentaires publics.
import api from './api.js';

export async function listComments(slug) {
  const { data } = await api.get(
    `/publications/${encodeURIComponent(slug)}/commentaires`
  );
  return data.data;
}

export async function createComment(slug, payload) {
  const { data } = await api.post(
    `/publications/${encodeURIComponent(slug)}/commentaires`,
    payload
  );
  return { data: data.data, message: data.message };
}
