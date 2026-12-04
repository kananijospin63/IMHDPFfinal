// Tableau d'administration responsive : rendu en tableau sur desktop, en cartes sur mobile.
export default function DataTable({ columns, rows, keyField = 'id', emptyMessage, loading, caption }) {
  if (loading) {
    return (
      <div className="admin-table-loading">
        <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
        <span>Chargement…</span>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="admin-empty">
        <i className="bi bi-inbox" aria-hidden="true" />
        <p className="mb-0">{emptyMessage || 'Aucun élément à afficher.'}</p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-table-wrap d-none d-lg-block">
        <table className="table admin-table align-middle mb-0">
          {caption && <caption className="visually-hidden">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" style={column.width ? { width: column.width } : undefined}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[keyField]}>
                {columns.map((column) => (
                  <td key={column.key} className={column.cellClassName}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-card-list d-lg-none">
        {rows.map((row) => (
          <div className="admin-card-list-item" key={row[keyField]}>
            {columns.map((column) => (
              <div className="admin-card-list-row" key={column.key}>
                {column.mobileLabel !== false && (
                  <span className="admin-card-list-label">{column.header}</span>
                )}
                <span className="admin-card-list-value">
                  {column.render ? column.render(row) : row[column.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
