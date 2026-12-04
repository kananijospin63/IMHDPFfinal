// Indicateur discret de l’état de l’API (visible en développement uniquement).
import { useEffect, useState } from 'react';
import { getHealth } from '../../services/healthService.js';

export default function ApiStatusBadge() {
  const [state, setState] = useState({ status: 'loading', database: null });

  useEffect(() => {
    let active = true;

    getHealth()
      .then((data) => {
        if (active) setState({ status: 'up', database: data.database });
      })
      .catch(() => {
        if (active) setState({ status: 'down', database: null });
      });

    return () => {
      active = false;
    };
  }, []);

  const label =
    state.status === 'loading'
      ? 'Vérification de l’API...'
      : state.status === 'up'
        ? `API connectée${state.database === 'down' ? ' (base indisponible)' : ''}`
        : 'API injoignable';

  return (
    <span className={`mhdp-api-status is-${state.status}`} title="État de la liaison frontend / backend">
      <span className="dot" aria-hidden="true" />
      {label}
    </span>
  );
}
