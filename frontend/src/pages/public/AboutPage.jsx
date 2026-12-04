// Page de présentation de l'organisation.
import { Link } from 'react-router-dom';
import PageHeader from '../../components/public/PageHeader.jsx';
import { ABOUT_PARAGRAPHS, PAGE_INTROS, VALUES } from '../../utils/content.js';
import { MISSION_PILLARS, ORGANIZATION } from '../../utils/constants.js';

export default function AboutPage() {
  return (
    <>
      <PageHeader {...PAGE_INTROS.about} />

      <section className="section">
        <div className="container">
          <div className="row g-4 align-items-start">
            <div className="col-lg-7">
              <span className="section-eyebrow">Notre organisation</span>
              <h2 className="section-title">Une organisation au service des personnes</h2>
              {ABOUT_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph.slice(0, 30)} className="section-lead">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="col-lg-5">
              <div className="card-mhdp p-4">
                <h3 className="h6 mb-3">En bref</h3>
                <dl className="row small mb-0">
                  <dt className="col-5 text-mhdp-muted fw-normal">Nom complet</dt>
                  <dd className="col-7 mb-2">{ORGANIZATION.fullName}</dd>

                  <dt className="col-5 text-mhdp-muted fw-normal">Siège</dt>
                  <dd className="col-7 mb-2">{ORGANIZATION.address}</dd>

                  <dt className="col-5 text-mhdp-muted fw-normal">Email</dt>
                  <dd className="col-7 mb-2">
                    <a href={`mailto:${ORGANIZATION.email}`}>{ORGANIZATION.email}</a>
                  </dd>

                  <dt className="col-5 text-mhdp-muted fw-normal">Téléphone</dt>
                  <dd className="col-7 mb-0">
                    <a href={`tel:${ORGANIZATION.phone.replace(/\s/g, '')}`}>
                      {ORGANIZATION.phone}
                    </a>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-eyebrow">Cap</span>
            <h2 className="section-title">Mission, vision et valeurs</h2>
          </div>
          <div className="row g-4">
            {MISSION_PILLARS.map((pillar) => (
              <div className="col-md-4" key={pillar.title}>
                <article className="card-mhdp p-4 h-100">
                  <div className="card-mhdp-icon mb-3">
                    <i className={`bi ${pillar.icon}`} aria-hidden="true" />
                  </div>
                  <h3 className="h6 mb-2">{pillar.title}</h3>
                  <p className="small text-mhdp-muted mb-0">{pillar.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <span className="section-eyebrow">Nos valeurs</span>
              <h2 className="section-title">Ce qui guide nos décisions</h2>
              <p className="section-lead">
                Nos valeurs ne sont pas décoratives : elles déterminent la manière dont nous
                intervenons auprès des personnes et des communautés.
              </p>
            </div>
            <div className="col-lg-8">
              <div className="row g-3">
                {VALUES.map((value) => (
                  <div className="col-sm-6" key={value.title}>
                    <div className="d-flex gap-3 p-3 h-100">
                      <span className="card-mhdp-icon gold flex-shrink-0" aria-hidden="true">
                        <i className={`bi ${value.icon}`} />
                      </span>
                      <div>
                        <h3 className="h6 mb-1">{value.title}</h3>
                        <p className="small text-mhdp-muted mb-0">{value.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="card-mhdp p-4 p-lg-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
            <div>
              <h2 className="h4 mb-2">Découvrir nos domaines d’intervention</h2>
              <p className="text-mhdp-muted mb-0">
                Protection, promotion de la dignité et renforcement des capacités.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/domaines" className="btn btn-mhdp-primary">
                Nos domaines
              </Link>
              <Link to="/contact" className="btn btn-mhdp-ghost">
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
