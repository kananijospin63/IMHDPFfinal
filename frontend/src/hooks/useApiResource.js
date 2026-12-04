// Chargement d'une ressource API avec états chargement / erreur / données.
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Charge une ressource et expose `reload` pour la rafraîchir après une action
 * (révocation, changement de statut…).
 *
 * Le chargeur est censé renvoyer l'enveloppe de l'API déjà dépouillée par
 * `adminService` : `{ data, meta }`. L'enveloppe est normalisée ici afin que
 * `data` corresponde toujours à la ressource attendue (un objet unique pour une
 * fiche, un tableau pour une collection) et que `meta` reste accessible.
 *
 * @param {() => Promise<any>} loader Fonction de chargement.
 * @param {any[]} deps Dépendances déclenchant un rechargement.
 */
export default function useApiResource(loader, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    loaderRef
      .current()
      .then((result) => {
        if (!active) return;

        // `adminService` renvoie `{ data, meta }` ; les services publics
        // (`verificationService`) renvoient déjà la charge utile dépouillée.
        // On ne dépouille que si l'enveloppe est indiscutable : un objet simple
        // possessing une clé `data` ET (`meta` ou aucune autre charge utile).
        const isEnvelope =
          result !== null &&
          typeof result === 'object' &&
          !Array.isArray(result) &&
          'data' in result &&
          (('meta' in result) || Object.keys(result).length === 1);

        const data = isEnvelope ? result.data : result;
        const meta = isEnvelope ? result.meta ?? null : null;

        setState({ data: data ?? null, meta, loading: false, error: null });
      })
      .catch((error) => {
        if (active) {
          setState({
            data: null,
            meta: null,
            loading: false,
            error: error.message || 'Erreur de chargement.',
          });
        }
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, reload };
}
