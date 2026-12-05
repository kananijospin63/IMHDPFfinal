// Carte de localisation de l'organisation — Google Maps embed.
// Aucune clé API requise : utilise l'URL d'intégration publique de Google Maps.

const GOOGLE_MAPS_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3987.5!2d29.2185!3d-1.6799!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19dd0319999999%3A0x1!2sGoma%2C+Nord-Kivu%2C+RDC!5e0!3m2!1sfr!2scd!4v1700000000000!5m2!1sfr!2scd';

export default function LocationMap() {
  return (
    <div className="contact-map">
      <iframe
        title="Localisation MHDP — Goma, Nord-Kivu, RDC"
        src={GOOGLE_MAPS_EMBED}
        className="contact-map-canvas"
        width="100%"
        height="320"
        style={{ border: 0, borderRadius: '12px', display: 'block' }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
