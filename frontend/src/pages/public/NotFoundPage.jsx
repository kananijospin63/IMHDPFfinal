// Page 404.
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/LanguageContext.jsx';

export default function NotFoundPage() {
  const { t } = useI18n();

  return (
    <section className="section">
      <div className="container text-center" style={{ maxWidth: 620 }}>
        <span className="badge-mhdp mb-3">{t('common.notFoundBadge')}</span>
        <h1 className="section-title">{t('common.notFoundTitle')}</h1>
        <p className="section-lead mx-auto">{t('common.notFoundText')}</p>
        <Link to="/" className="btn btn-mhdp-primary mt-3">
          <i className="bi bi-arrow-left me-2" aria-hidden="true" />
          {t('common.backHome')}
        </Link>
      </div>
    </section>
  );
}
