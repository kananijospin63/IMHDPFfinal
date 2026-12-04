// Gestion de l'état de pagination et du rechargement d'une liste d'administration.
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Charge une liste paginée depuis l'API.
 *
 * @param {(params: object) => Promise<{data: any[], meta: object}>} loader
 * @param {object} initialParams Paramètres additionnels (recherche, filtres…)
 */
export default function useAdminList(loader, initialParams = {}, { defaultLimit = 10 } = {}) {
  const [page, setPage] = useState(1);
  const [params, setParams] = useState(initialParams);
  const [state, setState] = useState({ rows: [], meta: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  // Évite les mises à jour d'état après démontage.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    loader({ ...params, page, limit: defaultLimit })
      .then((result) => {
        if (!active || !mounted.current) return;
        setState({ rows: result.data || [], meta: result.meta || null, loading: false, error: null });
      })
      .catch((error) => {
        if (!active || !mounted.current) return;
        setState({ rows: [], meta: null, loading: false, error: error.message || 'Erreur de chargement.' });
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, JSON.stringify(params), reloadKey]);

  /** Met à jour les filtres et revient à la première page. */
  const setFilters = useCallback((updates) => {
    setParams((previous) => ({ ...previous, ...updates }));
    setPage(1);
  }, []);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return {
    ...state,
    page,
    params,
    setPage,
    setFilters,
    reload,
    totalPages: state.meta?.totalPages || 1,
    total: state.meta?.total || 0,
  };
}
