// Page de contact.
import ContactForm from '../../components/public/ContactForm.jsx';
import PageHeader from '../../components/public/PageHeader.jsx';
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
              <ul className="list-unstyled d-grid gap-3 mb-4">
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

              <div className="card-mhdp p-4">
                <h3 className="h6 mb-2">
                  <i className="bi bi-clock me-2 text-primary" aria-hidden="true" />
                  Délai de réponse
                </h3>
                <p className="small text-mhdp-muted mb-0">
                  Les messages reçus via ce formulaire sont enregistrés dans notre espace
                  d’administration et traités par l’équipe MHDP.
                </p>
              </div>
            </div>

            <div className="col-lg-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
