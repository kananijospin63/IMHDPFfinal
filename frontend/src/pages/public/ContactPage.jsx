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
          <div className="row g-4">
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
            </div>

            <div className="col-lg-7">
              <ContactForm />

              <div className="contact-extras mt-4">
                <h2 className="h6 mb-3">Suivez-nous</h2>
                <SocialLinks variant="contact" />

                <h2 className="h6 mt-4 mb-3">Nous trouver</h2>
                <LocationMap />
                <p className="small text-mhdp-muted mt-2 mb-0">
                  <i className="bi bi-geo-alt me-2 text-primary" aria-hidden="true" />
                  {ORGANIZATION.address}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
