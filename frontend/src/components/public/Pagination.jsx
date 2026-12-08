// Pagination simple (page précédente / suivante + position).
import { useI18n } from '../../i18n/LanguageContext.jsx';

export default function Pagination({ meta, onChange }) {
  const { t } = useI18n();

  if (!meta || meta.totalPages <= 1) return null;

  const { page, totalPages } = meta;

  return (
    <nav
      className="d-flex justify-content-center align-items-center gap-3 mt-4"
      aria-label="Pagination"
    >
      <button
        type="button"
        className="btn btn-mhdp-ghost btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        {t('common.previous')}
      </button>

      <span className="small text-mhdp-muted">
        {t('common.pageLabel')} {page} {t('common.of')} {totalPages}
      </span>

      <button
        type="button"
        className="btn btn-mhdp-ghost btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
      >
        {t('common.next')}
        <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
      </button>
    </nav>
  );
}
