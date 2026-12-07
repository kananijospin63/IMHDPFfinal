// Annuaire public : membres uniquement. La liste des agents n'est plus
// publique : elle reste reservee au tableau de bord.
import api from './api.js';

export async function listMembres({ page = 1, limit = 12 } = {}) {
  const { data } = await api.get('/membres', { params: { page, limit } });
  // `items` reste toujours un tableau : une charge utile inattendue ne doit
  // pas faire planter le rendu de la page.
  return { items: Array.isArray(data?.data) ? data.data : [], meta: data?.meta ?? null };
}
