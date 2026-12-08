// Bandeau d'en-tête commun aux pages intérieures.
// `image` : photo de fond du bandeau (fichier de `public/`, ex. « /hero-1.webp »).
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/LanguageContext.jsx';

export default function PageHeader({ eyebrow, title, lead, image, children }) {
  const { t } = useI18n();

  return (
    <section
      className="page-header"
      style={image ? { '--page-header-image': `url(${image})` } : undefined}
    >
      <div className="container">
        <nav aria-label="Fil d’Ariane" className="page-breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>

        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lead && <p className="page-header-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
