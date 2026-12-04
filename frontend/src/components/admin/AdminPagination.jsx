// Pagination compacte pour les listes d'administration.
export default function AdminPagination({ page, totalPages, total, onChange, itemLabel = 'élément' }) {
  if (!total) return null;

  const plural = total > 1 ? 's' : '';
  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);

  for (let index = start; index <= end; index += 1) pages.push(index);

  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
      <span className="small text-mhdp-muted">
        {total} {itemLabel}
        {plural} — page {page} sur {totalPages}
      </span>

      {totalPages > 1 && (
        <nav aria-label="Pagination">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
              <button
                type="button"
                className="page-link"
                onClick={() => onChange(page - 1)}
                aria-label="Page précédente"
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </button>
            </li>
            {pages.map((value) => (
              <li key={value} className={`page-item ${value === page ? 'active' : ''}`}>
                <button type="button" className="page-link" onClick={() => onChange(value)}>
                  {value}
                </button>
              </li>
            ))}
            <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
              <button
                type="button"
                className="page-link"
                onClick={() => onChange(page + 1)}
                aria-label="Page suivante"
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
