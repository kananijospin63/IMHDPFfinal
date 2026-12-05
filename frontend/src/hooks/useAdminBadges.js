// Compteurs d'elements a traiter, affiches en rouge dans le menu d'administration.
// Rafraichis a chaque changement de page pour rester a jour apres une action.
import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getDashboardStats } from '../services/adminService.js';

const VIDE = { messages: 0, commentaires: 0 };

export default function useAdminBadges() {
  const location = useLocation();
  const [compteurs, setCompteurs] = useState(VIDE);

  const refresh = useCallback(async () => {
    try {
      const { data } = await getDashboardStats();
      setCompteurs({
        messages: data?.messages?.nouveaux || 0,
        commentaires: data?.commentaires?.enAttente || 0,
      });
    } catch {
      /* Le menu reste utilisable meme si les compteurs echouent. */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [location.pathname, refresh]);

  return compteurs;
}
