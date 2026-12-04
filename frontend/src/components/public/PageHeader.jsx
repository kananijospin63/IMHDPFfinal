// Bandeau d'en-tête commun aux pages intérieures.
import { Link } from 'react-router-dom';

export default function PageHeader({ eyebrow, title, lead, children }) {
  return (
    <section className="page-header">
      <div className="container">
        <nav aria-label="Fil d’Ariane" className="page-breadcrumb">
          <Link to="/">Accueil</Link>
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
