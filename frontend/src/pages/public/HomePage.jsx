// Page d'accueil publique : hero, présentation, domaines, actualités, vérification, contact.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicationCard from '../../components/public/PublicationCard.jsx';
import ProfilePanel from '../../components/public/ProfilePanel.jsx';
import { EmptyState, LoadingState } from '../../components/public/StateMessage.jsx';
import TypewriterText from '../../components/public/TypewriterText.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { listPublications } from '../../services/publicationService.js';
import {
  INTERVENTION_AREAS,
  MISSION_PILLARS,
  ORGANIZATION,
  PROFILE_PANEL,
} from '../../utils/constants.js';

// Les visuels du heros vivent dans `public/` : leur nom reste stable, ce qui
// permet de les precharger depuis index.html et de les mettre en cache
// durablement (au lieu d'un nom hache qui change a chaque build).
const HERO_IMAGES = ['/hero-1.webp', '/hero-2.webp'];
const SLIDE_DURATION = 5000;

function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const nextIndex = (current + 1) % HERO_IMAGES.length;
      setNext(nextIndex);
      setTransitioning(true);
      setTimeout(() => {
        setCurrent(nextIndex);
        setNext(null);
        setTransitioning(false);
      }, 900);
    }, SLIDE_DURATION);
    return () => clearInterval(timerRef.current);
  }, [current]);

  return (
    <div className="mhdp-hero-slider" aria-hidden="true">
      <img
        key={`cur-${current}`}
        src={HERO_IMAGES[current]}
        alt=""
        className="mhdp-hero-slide is-current"
        // La premiere image est au-dessus de la ligne de flottaison : elle est
        // chargee en priorite, la suivante attendra.
        fetchPriority={current === 0 ? 'high' : 'auto'}
        decoding="async"
      />
      {next !== null && (
        <img
          key={`next-${next}`}
          src={HERO_IMAGES[next]}
          alt=""
          className={`mhdp-hero-slide is-next ${transitioning ? 'is-visible' : ''}`}
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="mhdp-hero-overlay" />
    </div>
  );
}

export default function HomePage() {
  const { data, loading, error } = useApiResource(
    () => listPublications({ limit: 3 }),
    []
  );

  return (
    <>
      <ProfilePanel {...PROFILE_PANEL} />

      <section className="mhdp-hero py-5 py-lg-0">
        <HeroSlider />
        <div className="container">
          <div className="row align-items-center g-4 py-5">
            <div className="col-lg-7">
              <span className="mhdp-hero-badge mb-3">
                <i className="bi bi-globe2" aria-hidden="true" />
                <span>{ORGANIZATION.fullName}</span>
              </span>
              <h1 className="mb-3">
                Agir pour la dignité et la protection de{' '}
                <TypewriterText />
              </h1>
              <p className="mb-4" style={{ maxWidth: '58ch' }}>
                MHDP accompagne les personnes vulnérables, défend leurs droits fondamentaux et
                mobilise les communautés autour d’une même exigence : la dignité humaine.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/a-propos" className="btn btn-mhdp-primary">
                  Découvrir MHDP
                  <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
                </Link>
                <Link to="/contact" className="btn btn-mhdp-outline">
                  Nous contacter
                </Link>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="mhdp-hero-panel">
                <h2 className="h6 text-uppercase text-mhdp-gold mb-3">Nos engagements</h2>
                <div className="stat py-2 d-flex justify-content-between align-items-center">
                  <span className="stat-label">Dignité humaine</span>
                  <span className="stat-value">
                    <i className="bi bi-gem" aria-hidden="true" />
                  </span>
                </div>
                <div className="stat py-2 d-flex justify-content-between align-items-center">
                  <span className="stat-label">Protection des personnes vulnérables</span>
                  <span className="stat-value">
                    <i className="bi bi-shield-check" aria-hidden="true" />
                  </span>
                </div>
                <div className="stat py-2 d-flex justify-content-between align-items-center">
                  <span className="stat-label">Transparence et redevabilité</span>
                  <span className="stat-value">
                    <i className="bi bi-eye" aria-hidden="true" />
                  </span>
                </div>
                <p className="mb-0 mt-3 small" style={{ color: 'rgba(255,255,255,0.65)' }}>
                  Chaque agent et chaque membre de MHDP dispose d’une carte vérifiable en ligne.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-4 align-items-start">
            <div className="col-lg-5">
              <span className="section-eyebrow">Qui sommes-nous</span>
              <h2 className="section-title">Une organisation engagée au service des personnes</h2>
              <p className="section-lead">
                Mission for Human Dignity and Protection est une organisation dédiée à la
                protection des personnes vulnérables et à la promotion des droits fondamentaux.
                Nos équipes travaillent au plus près des communautés, en partenariat avec les
                acteurs locaux.
              </p>
              <Link to="/a-propos" className="btn btn-mhdp-ghost btn-sm mt-2">
                En savoir plus
                <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
              </Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-4">
                {MISSION_PILLARS.map((pillar) => (
                  <div className="col-md-4" key={pillar.title}>
                    <article className="card-mhdp p-4">
                      <div className="card-mhdp-icon mb-3">
                        <i className={`bi ${pillar.icon}`} aria-hidden="true" />
                      </div>
                      <h3 className="h6 mb-2">{pillar.title}</h3>
                      <p className="mb-0 small text-mhdp-muted">{pillar.text}</p>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-eyebrow">Domaines d’intervention</span>
            <h2 className="section-title">Nos axes d’action</h2>
            <p className="section-lead mx-auto">
              Nos interventions s’organisent autour de la protection, de la promotion de la
              dignité et du renforcement des capacités locales.
            </p>
          </div>
          <div className="row g-4">
            {INTERVENTION_AREAS.map((area) => (
              <div className="col-md-6 col-lg-4" key={area.title}>
                <article className="card-mhdp p-4 h-100">
                  <div className="card-mhdp-icon gold mb-3">
                    <i className={`bi ${area.icon}`} aria-hidden="true" />
                  </div>
                  <h3 className="h6 mb-2">{area.title}</h3>
                  <p className="mb-0 small text-mhdp-muted">{area.text}</p>
                </article>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/domaines" className="btn btn-mhdp-ghost btn-sm">
              Tous nos domaines
              <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <span className="section-eyebrow">Actualités</span>
              <h2 className="section-title mb-0">Publications et communiqués</h2>
            </div>
            <Link to="/actualites" className="btn btn-mhdp-ghost btn-sm">
              Toutes les actualités
              <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
            </Link>
          </div>

          {loading && <LoadingState label="Chargement des publications…" />}

          {!loading && error && (
            <EmptyState
              icon="bi-wifi-off"
              title="Publications momentanément indisponibles"
              text="Les actualités ne peuvent pas être chargées pour le moment. Merci de réessayer plus tard."
            />
          )}

          {!loading && !error && data?.items?.length === 0 && (
            <EmptyState
              icon="bi-journal-text"
              title="Les publications arrivent bientôt"
              text="Les actualités de MHDP seront affichées ici dès leur mise en ligne."
            />
          )}

          {!loading && !error && data?.items?.length > 0 && (
            <div className="row g-4">
              {data.items.map((publication) => (
                <div className="col-md-6 col-lg-4" key={publication.id}>
                  <PublicationCard publication={publication} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <span className="section-eyebrow">Cartes et agents</span>
              <h2 className="section-title">Vérifier l’authenticité d’une carte MHDP</h2>
              <p className="section-lead">
                Les cartes de service des agents et les cartes des membres comportent un QR Code.
                En le scannant, vous accédez à la page de vérification qui confirme la validité de
                la carte auprès de MHDP.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/verification" className="btn btn-mhdp-primary">
                  <i className="bi bi-qr-code-scan me-2" aria-hidden="true" />
                  Vérifier une carte
                </Link>
                <Link to="/membres" className="btn btn-mhdp-ghost">
                  Voir les membres
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="card-mhdp p-4">
                <h3 className="h6 mb-3">
                  <i className="bi bi-shield-check me-2 text-primary" aria-hidden="true" />
                  Comment vérifier une carte
                </h3>
                <ol className="small text-mhdp-muted mb-0 ps-3 d-grid gap-2">
                  <li>Scannez le QR Code imprimé sur la carte.</li>
                  <li>La page de vérification s’ouvre automatiquement.</li>
                  <li>Le statut de la carte est confirmé par nos serveurs.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <span className="section-eyebrow">Contact</span>
              <h2 className="section-title">Écrivez-nous</h2>
              <p className="section-lead">
                Une question, une demande de partenariat ou un signalement ? Notre équipe vous
                répond dans les meilleurs délais.
              </p>
              <ul className="list-unstyled d-grid gap-3 mt-4">
                <li className="d-flex gap-3">
                  <span className="card-mhdp-icon">
                    <i className="bi bi-envelope" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="d-block">Email</strong>
                    <a href={`mailto:${ORGANIZATION.email}`} className="text-mhdp-muted">
                      {ORGANIZATION.email}
                    </a>
                  </span>
                </li>
                <li className="d-flex gap-3">
                  <span className="card-mhdp-icon">
                    <i className="bi bi-telephone" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="d-block">Téléphone</strong>
                    <a
                      href={`tel:${ORGANIZATION.phone.replace(/\s/g, '')}`}
                      className="text-mhdp-muted"
                    >
                      {ORGANIZATION.phone}
                    </a>
                  </span>
                </li>
                <li className="d-flex gap-3">
                  <span className="card-mhdp-icon">
                    <i className="bi bi-geo-alt" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="d-block">Adresse</strong>
                    <span className="text-mhdp-muted">{ORGANIZATION.address}</span>
                  </span>
                </li>
              </ul>
            </div>
            <div className="col-lg-6">
              <div className="card-mhdp p-4 p-lg-5 h-100 d-flex flex-column justify-content-center">
                <h3 className="h5 mb-2">Une demande à formuler ?</h3>
                <p className="text-mhdp-muted">
                  Utilisez notre formulaire de contact : votre message est enregistré et traité
                  directement par l’équipe MHDP.
                </p>
                <div>
                  <Link to="/contact" className="btn btn-mhdp-primary">
                    <i className="bi bi-send me-2" aria-hidden="true" />
                    Accéder au formulaire
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
