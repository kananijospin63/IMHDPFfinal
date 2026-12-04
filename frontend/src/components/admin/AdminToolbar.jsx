// Barre d'outils de liste : recherche, filtres et compteur.
export default function AdminToolbar({ children, onSearch, searchValue, searchPlaceholder, searchLabel }) {
  return (
    <div className="admin-toolbar">
      {onSearch && (
        <div className="admin-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            className="form-control"
            placeholder={searchPlaceholder || 'Rechercher…'}
            aria-label={searchLabel || 'Rechercher'}
            value={searchValue}
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>
      )}
      {children}
    </div>
  );
}
