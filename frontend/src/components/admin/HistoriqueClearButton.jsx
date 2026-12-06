// Suppression du journal des cartes, avec choix du périmètre.
import { useState } from 'react';
import { clearHistorique } from '../../services/adminService.js';
import ConfirmDialog from './ConfirmDialog.jsx';

const SCOPES = [
  {
    value: 'tous',
    label: 'Tout l’historique',
    hint: 'Cartes de service et cartes des membres.',
  },
  {
    value: 'service',
    label: 'Cartes de service',
    hint: 'Uniquement les opérations sur les cartes de service.',
  },
  {
    value: 'membre',
    label: 'Cartes des membres',
    hint: 'Uniquement les opérations sur les cartes des membres.',
  },
];

/**
 * Bouton + confirmation de suppression de l'historique.
 *
 * @param {() => void} onCleared Appelé après une suppression réussie (rechargement).
 * @param {string} className Classes du bouton déclencheur.
 * @param {boolean} compact Réduit le bouton à son icône et son libellé court.
 */
export default function HistoriqueClearButton({ onCleared, className, compact = false }) {
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState('tous');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const handleConfirm = async () => {
    if (busy) return;
    setBusy(true);

    try {
      const { data } = await clearHistorique(scope);
      setResult({
        tone: 'success',
        message: `${data?.supprimees ?? 0} entrée(s) d’historique supprimée(s).`,
      });
      setOpen(false);
      if (onCleared) onCleared();
    } catch (error) {
      setResult({ tone: 'danger', message: error.message });
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className || 'btn btn-mhdp-danger'}
        onClick={() => {
          setResult(null);
          setOpen(true);
        }}
      >
        <i className="bi bi-trash3 me-2" aria-hidden="true" />
        {compact ? 'Vider' : 'Supprimer l’historique'}
      </button>

      {result && (
        <div className={`alert alert-${result.tone} mt-3 mb-0`} role="status">
          {result.message}
        </div>
      )}

      <ConfirmDialog
        open={open}
        title="Supprimer l’historique ?"
        message="Les opérations supprimées ne pourront pas être restaurées. Les cartes elles-mêmes ne sont pas modifiées."
        confirmLabel="Supprimer"
        tone="danger"
        busy={busy}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      >
        <fieldset className="mt-3">
          <legend className="form-label mb-2">Périmètre</legend>
          {SCOPES.map((item) => (
            <div className="form-check" key={item.value}>
              <input
                className="form-check-input"
                type="radio"
                name="historique-scope"
                id={`historique-scope-${item.value}`}
                value={item.value}
                checked={scope === item.value}
                onChange={(event) => setScope(event.target.value)}
              />
              <label className="form-check-label small" htmlFor={`historique-scope-${item.value}`}>
                <strong>{item.label}</strong>
                <span className="d-block text-mhdp-muted">{item.hint}</span>
              </label>
            </div>
          ))}
        </fieldset>
      </ConfirmDialog>
    </>
  );
}
