// Carte de localisation de l'organisation — Google Maps embed.
// Aucune clé API requise : l'URL `output=embed` est l'intégration publique de
// Google Maps. La requête vient de `ORGANIZATION` (constants.js) : changer
// l'adresse du siège met à jour la carte partout sur le site.

import { ORGANIZATION } from '../../utils/constants.js';

const { mapQuery, mapCoordinates } = ORGANIZATION;

// `q` accepte une adresse ou un couple « latitude,longitude ».
const query = mapQuery || `${mapCoordinates.latitude},${mapCoordinates.longitude}`;

const EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=fr&output=embed`;
const DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export default function LocationMap() {
  return (
    <div className="contact-map">
      <iframe
        title={`Localisation MHDP — ${ORGANIZATION.address}`}
        src={EMBED_URL}
        className="contact-map-canvas"
        width="100%"
        height="320"
        style={{ border: 0, borderRadius: '12px', display: 'block' }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        className="contact-map-link"
        href={DIRECTIONS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i className="bi bi-geo-alt me-2" aria-hidden="true" />
        Ouvrir dans Google Maps
      </a>
    </div>
  );
}
