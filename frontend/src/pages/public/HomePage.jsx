// Page d'accueil publique.
//
// Structure calquée sur la page d'accueil de référence (wnhelp.org) :
//   1. héros plein écran (image + contenu en bas à gauche + pastilles/flèches)
//   2. bande d'engagements sous le héros
//   3. présentation en deux colonnes (photo + texte + mission/vision/valeurs)
//   4. valeurs numérotées sur fond institutionnel
//   5. approche en trois volets dans un même cadre
//   6. domaines d'intervention en trois colonnes de listes
//   7. présence et contact (coordonnées + carte)
//   8. actualités (une à la une + trois en liste)
//   9. double appel à l'action
//
// Les couleurs, les textes et les composants restent ceux de MHDP : seuls
// l'ordre et la mise en page des sections changent.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LocationMap from '../../components/public/LocationMap.jsx';
import ProfilePanel from '../../components/public/ProfilePanel.jsx';
import { EmptyState, LoadingState } from '../../components/public/StateMessage.jsx';
import TypewriterText from '../../components/public/TypewriterText.jsx';
import useApiResource from '../../hooks/useApiResource.js';
import { resolveAssetUrl } from '../../services/api.js';
import { listPublications } from '../../services/publicationService.js';
import { formatDate, truncate } from '../../utils/format.js';
import { ABOUT_PARAGRAPHS, APPROACH_STEPS, DOMAIN_DETAILS, VALUES } from '../../utils/content.js';
import { MISSION_PILLARS, ORGANIZATION, PROFILE_PANEL } from '../../utils/constants.js';

// Les visuels du heros vivent dans `public/` : leur nom reste stable, ce qui
// permet de les precharger depuis index.html et de les mettre en cache
// durablement (au lieu d'un nom hache qui change a chaque build).
const HERO_IMAGES = ['/hero-1.webp', '/hero-2.webp'];
const SLIDE_DURATION = 6000;

// Engagements affiches dans la bande situee sous le heros (contenu inchange :
// ils etaient auparavant dans le panneau du heros).
const COMMITMENTS = [
  { icon: 'bi-gem', title: 'Dignité humaine', text: 'Chaque personne compte' },
  { icon: 'bi-shield-check', title: 'Protection', text: 'Des personnes vulnérables' },
  { icon: 'bi-eye', title: 'Transparence', text: 'Et redevabilité' },
];

/**
 * Fond du heros : les images sont empilees, seule celle d'index courant est
 * opaque. Le fondu est donc assure par la transition CSS, sans minuterie de
 * transition a gerer cote composant.
 */
function HeroBackdrop({ index }) {
  return (
    <div className="mhdp-hero-slider" aria-hidden="true">
      {HERO_IMAGES.map((source, position) => (
        <img
          key={source}
          src={source}
          alt=""
          className={`mhdp-hero-slide${position === index ? ' is-current' : ''}`}
          // La premiere image est au-dessus de la ligne de flottaison : elle est
          // chargee en priorite. Attribut en minuscules : React 18 ne connait
          // pas `fetchPriority` et avertirait en console.
          fetchpriority={position === 0 ? 'high' : 'auto'}
          loading={position === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
      <div className="mhdp-hero-overlay" />
    </div>
  );
}

/** Actualite mise en avant : grande image, categorie, titre, resume, date. */
function FeaturedPublication({ publication }) {
  const { titre, slug, resume, categorie, datePublication, createdAt, imageCouverture } =
    publication;
  const imageUrl = resolveAssetUrl(imageCouverture);
  const date = formatDate(datePublication || createdAt);
  const [imageBroken, setImageBroken] = useState(false);

  return (
    <Link to={`/actualites/${slug}`} className="news-featured">
      <span className="news-featured-media">
        {imageUrl && !imageBroken ? (
          <img src={imageUrl} alt="" loading="lazy" onError={() => setImageBroken(true)} />
        ) : (
          <i className="bi bi-journal-text" aria-hidden="true" />
        )}
      </span>
      <span className="d-flex align-items-center gap-2 mt-3 flex-wrap">
        <span className="badge-mhdp text-capitalize">{categorie || 'actualité'}</span>
        {date && <time className="news-date">{date}</time>}
      </span>
      <h3>{titre}</h3>
      <p>{truncate(resume, 190)}</p>
    </Link>
  );
}

/** Ligne d'actualite : vignette, titre, date. */
function NewsRow({ publication }) {
  const { titre, slug, datePublication, createdAt, imageCouverture } = publication;
  const imageUrl = resolveAssetUrl(imageCouverture);
  const date = formatDate(datePublication || createdAt);

  return (
    <li className="news-item">
      <Link to={`/actualites/${slug}`}>
        <span className="news-thumb">
          {imageUrl ? (
            <img src={imageUrl} alt="" loading="lazy" />
          ) : (
            <i className="bi bi-journal-text" aria-hidden="true" />
          )}
        </span>
        <span>
          <h3>{titre}</h3>
          {date && <time className="news-date">{date}</time>}
        </span>
      </Link>
    </li>
  );
}

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const { data, loading, error } = useApiResource(
    () => listPublications({ limit: 4 }),
    []
  );

  const goTo = useCallback((position) => {
    setSlide((position + HERO_IMAGES.length) % HERO_IMAGES.length);
  }, []);

  // Defilement automatique ; `slide` en dependance relance le compte a rebours
  // des qu'une pastille ou une fleche est utilisee.
  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % HERO_IMAGES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [slide]);

  const publications = data?.items ?? [];
  const [featured, ...others] = publications;

  return (
    <>
      <ProfilePanel {...PROFILE_PANEL} />

      {/* 1 — Héros plein écran */}
      <section className="mhdp-hero mhdp-hero--full">
        <HeroBackdrop index={slide} />
        <div className="container">
          <div className="hero-content">
            <span className="mhdp-hero-badge mb-3">
              <i className="bi bi-globe2" aria-hidden="true" />
              <span>{ORGANIZATION.fullName}</span>
            </span>
            <h1 className="mb-3">
              Agir pour la dignité et la protection de <TypewriterText />
            </h1>
            <p className="mb-4">
              MHDP accompagne les personnes vulnérables, défend leurs droits fondamentaux et
              mobilise les communautés autour d’une même exigence : la dignité humaine.
            </p>
            <div className="hero-actions">
              <Link to="/a-propos" className="btn btn-mhdp-primary">
                Découvrir MHDP
                <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-mhdp-outline">
                Nous contacter
              </Link>
            </div>

            <div className="hero-controls">
              <div className="hero-dots" role="group" aria-label="Images du héros">
                {HERO_IMAGES.map((source, position) => (
                  <button
                    key={source}
                    type="button"
                    className={`hero-dot${position === slide ? ' is-active' : ''}`}
                    aria-label={`Image ${position + 1} sur ${HERO_IMAGES.length}`}
                    aria-current={position === slide}
                    onClick={() => goTo(position)}
                  />
                ))}
              </div>
              <div className="hero-arrows">
                <button
                  type="button"
                  className="hero-arrow"
                  aria-label="Image précédente"
                  onClick={() => goTo(slide - 1)}
                >
                  <i className="bi bi-chevron-left" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hero-arrow"
                  aria-label="Image suivante"
                  onClick={() => goTo(slide + 1)}
                >
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — Bande d'engagements */}
      <section className="engagement-band" aria-label="Nos engagements">
        <div className="container">
          <ul className="engagement-band-list">
            {COMMITMENTS.map((item) => (
              <li className="engagement-band-item" key={item.title}>
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <span>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 — Présentation */}
      <section className="section">
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            <div className="col-lg-5">
              <figure className="about-split-media">
                <img src="/hero-2.webp" alt="" loading="lazy" decoding="async" />
              </figure>
            </div>
            <div className="col-lg-7">
              <span className="section-eyebrow">Qui sommes-nous</span>
              <h2 className="section-title">
                Une organisation engagée au service des personnes
              </h2>
              {ABOUT_PARAGRAPHS.map((paragraph) => (
                <p className="section-lead" key={paragraph.slice(0, 40)}>
                  {paragraph}
                </p>
              ))}

              <dl className="about-deflist">
                {MISSION_PILLARS.map((pillar) => (
                  <div className="about-deflist-row" key={pillar.title}>
                    <dt>{pillar.title}</dt>
                    <dd>{pillar.text}</dd>
                  </div>
                ))}
              </dl>

              <Link to="/a-propos" className="link-arrow">
                Découvrir MHDP
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — Valeurs numérotées */}
      <section className="section section-dark">
        <div className="container">
          {/* `g-4` sur mobile : la gouttière `g-5` (3 rem) déborde de la marge
              négative du `.row` et provoque un défilement horizontal. */}
          <div className="row g-4 g-lg-5">
            <div className="col-lg-4">
              <span className="section-eyebrow">Nos valeurs</span>
              <h2 className="section-title">Ce qui guide notre action</h2>
              <p className="section-lead mb-0">
                Dignité humaine, intégrité, solidarité, transparence et redevabilité envers les
                communautés servies.
              </p>
            </div>
            <div className="col-lg-8">
              <ol className="numbered-list">
                {VALUES.map((value, position) => (
                  <li key={value.title}>
                    <span className="numbered-index" aria-hidden="true">
                      {String(position + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3>{value.title}</h3>
                      <p>{value.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 5 — Approche */}
      <section className="section section-light">
        <div className="container">
          <span className="section-eyebrow">Notre approche</span>
          <h2 className="section-title">Identifier, orienter, accompagner</h2>
          <p className="section-lead">
            Chaque situation signalée suit le même chemin, du premier entretien au suivi de la
            personne accompagnée.
          </p>
          <div className="split-cards">
            {APPROACH_STEPS.map((step) => (
              <article className="split-card" key={step.title}>
                <i className={`bi ${step.icon} split-card-icon`} aria-hidden="true" />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — Domaines d'intervention */}
      <section className="section">
        <div className="container">
          <span className="section-eyebrow">Domaines d’intervention</span>
          <h2 className="section-title">Nos axes d’action</h2>
          <p className="section-lead">
            Nos interventions s’organisent autour de la protection, de la promotion de la
            dignité et du renforcement des capacités locales.
          </p>

          <div className="domain-columns">
            {DOMAIN_DETAILS.map((domain) => (
              <div className="domain-column" key={domain.title}>
                <h3>{domain.title}</h3>
                <ul>
                  {domain.points.map((point) => (
                    <li key={point}>
                      <Link to="/domaines">
                        <span>{point}</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Link to="/domaines" className="btn btn-mhdp-ghost btn-sm">
              Tous nos domaines
              <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7 — Présence et contact */}
      <section className="section section-light">
        <div className="container">
          <span className="section-eyebrow">Nous trouver</span>
          <h2 className="section-title">Une présence au plus près des communautés</h2>
          <p className="section-lead">
            MHDP agit depuis son siège de Bukavu, en partenariat avec les acteurs locaux engagés
            dans la protection des populations.
          </p>

          <div className="row g-4 g-lg-5 align-items-start mt-2">
            <div className="col-lg-6">
              <ul className="presence-list">
                <li>
                  <span className="presence-icon">
                    <i className="bi bi-geo-alt" aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Siège</strong>
                    <span>{ORGANIZATION.address}</span>
                  </span>
                </li>
                <li>
                  <span className="presence-icon">
                    <i className="bi bi-envelope" aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Email</strong>
                    <a href={`mailto:${ORGANIZATION.email}`}>{ORGANIZATION.email}</a>
                  </span>
                </li>
                <li>
                  <span className="presence-icon">
                    <i className="bi bi-telephone" aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Téléphone</strong>
                    <a href={`tel:${ORGANIZATION.phone.replace(/\s/g, '')}`}>
                      {ORGANIZATION.phone}
                    </a>
                  </span>
                </li>
              </ul>
              <Link to="/contact" className="btn btn-mhdp-primary mt-4">
                <i className="bi bi-send me-2" aria-hidden="true" />
                Accéder au formulaire
              </Link>
            </div>
            <div className="col-lg-6">
              <LocationMap />
            </div>
          </div>
        </div>
      </section>

      {/* 8 — Actualités */}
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

          {!loading && !error && publications.length === 0 && (
            <EmptyState
              icon="bi-journal-text"
              title="Les publications arrivent bientôt"
              text="Les actualités de MHDP seront affichées ici dès leur mise en ligne."
            />
          )}

          {!loading && !error && publications.length > 0 && (
            <div className="news-split">
              <FeaturedPublication publication={featured} />
              {others.length > 0 && (
                <ul className="news-list">
                  {others.map((publication) => (
                    <NewsRow key={publication.id} publication={publication} />
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 9 — Double appel à l'action */}
      <section className="section cta-duo-section">
        <div className="container">
          <div className="cta-duo">
            <div className="cta-duo-panel">
              <h2>Une demande à formuler ?</h2>
              <p>
                Une question, une demande de partenariat ou un signalement ? Notre équipe vous
                répond dans les meilleurs délais.
              </p>
              <Link to="/contact" className="btn btn-mhdp-gold">
                <i className="bi bi-envelope me-2" aria-hidden="true" />
                Écrivez-nous
              </Link>
            </div>
            <div className="cta-duo-panel">
              <h2>Un partenaire de confiance</h2>
              <p>
                Votre message est enregistré et traité directement par l’équipe MHDP, dans le
                respect de la confidentialité des personnes accompagnées.
              </p>
              <Link to="/contact" className="link-arrow">
                Accéder au formulaire de contact
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
