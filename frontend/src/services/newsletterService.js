// Inscription à la newsletter depuis le site public.
import api from './api.js';

export async function subscribeToNewsletter(email, nom = '') {
  const { data } = await api.post('/newsletter/subscribe', { email, nom });
  return data;
}
