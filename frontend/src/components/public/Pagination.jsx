// Pagination simple (page précédente / suivante + position).
export default function Pagination({ meta, onChange }) {
  if (!meta || meta.totalPages <= 1) return null;

  const { page, totalPages } = meta;

  return (
    <nav className="d-flex justify-content-center align-items-center gap-3 mt-4" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-mhdp-ghost btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Précédent
      </button>

      <span className="small text-mhdp-muted">
        Page {page} sur {totalPages}
      </span>

      <button
        type="button"
        className="btn btn-mhdp-ghost btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
      >
        Suivant
        <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
      </button>
    </nav>
  );
}
