// Page de contact : coordonnées, formulaire, réseaux sociaux et localisation.
import ContactForm from '../../components/public/ContactForm.jsx';
import PageHeader from '../../components/public/PageHeader.jsx';
import SocialLinks from '../../components/public/SocialLinks.jsx';
import LocationMap from '../../components/public/LocationMap.jsx';
import { PAGE_INTROS } from '../../utils/content.js';
import { ORGANIZATION } from '../../utils/constants.js';

const CONTACT_CHANNELS = [
  { icon: 'bi-envelope', label: 'Email', value: ORGANIZATION.email, href: `mailto:${ORGANIZATION.email}` },
  {
    icon: 'bi-telephone',
    label: 'Téléphone',
    value: ORGANIZATION.phone,
    href: `tel:${ORGANIZATION.phone.replace(/\s/g, '')}`,
  },
  { icon: 'bi-geo-alt', label: 'Adresse', value: ORGANIZATION.address },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader {...PAGE_INTROS.contact} />

      <section className="section">
        <div className="container">
          <div className="row g-4 g-lg-5">
            <div className="col-lg-5">
              <h2 className="h5 mb-3">Nos coordonnées</h2>
              <ul className="list-unstyled d-grid gap-3 mb-0">
                {CONTACT_CHANNELS.map((channel) => (
                  <li key={channel.label} className="d-flex gap-3">
                    <span className="card-mhdp-icon flex-shrink-0" aria-hidden="true">
                      <i className={`bi ${channel.icon}`} />
                    </span>
                    <span>
                      <strong className="d-block small">{channel.label}</strong>
                      {channel.href ? (
                        <a href={channel.href} className="text-mhdp-muted">
                          {channel.value}
                        </a>
                      ) : (
                        <span className="text-mhdp-muted">{channel.value}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              {/* La carte est placee juste sous le bloc des coordonnees :
                  elle reste immediatement visible sous l'adresse. */}
              <div className="contact-map-zone mt-4">
                <h2 className="h6 mb-3">Nous trouver</h2>
                <LocationMap />
              </div>
            </div>

            <div className="col-lg-7">
              <ContactForm />

              {/* Reseaux sociaux remontes juste sous le formulaire. */}
              <div className="contact-social-zone mt-4">
                <h2 className="h6 mb-3">Suivez-nous</h2>
                <SocialLinks variant="contact" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
