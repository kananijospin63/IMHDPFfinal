// Carte de localisation de l'organisation.
//
// Service cartographique : AMap (Gaode), fournisseur conforme a la
// reglementation chinoise sur les donnees cartographiques. La cle se declare
// via la variable d'environnement `VITE_AMAP_KEY` :>
//   1. Demander une cle « Web (JS API) » sur https://console.amap.com/dev/key/app
//   2. Activer le service « Secure Javascript API » pour le domaine du site
//   3. Renseigner la cle dans frontend/.env : VITE_AMAP_KEY=xxxxxxxx
// Sans cle, la carte affiche un repli statique cliquable (lien vers AMap).
//
// Position du siege : Universite de Lubumbashi (ULPGL), Goma, Nord-Kivu, RDC.
import { useEffect, useRef, useState } from 'react';

const AMAP_KEY = import.meta.env.VITE_AMAP_KEY || '';
const AMAP_SECURITY = import.meta.env.VITE_AMAP_SECURITY_CODE || '';

// Siege de la mission : ULPGL, Goma (Nord-Kivu).
const SIEGE = { longitude: 29.2185, latitude: -1.6799 };
const LIBELLES = {
  zoom: 15,
  center: [SIEGE.longitude, SIEGE.latitude],
};

export default function LocationMap({ longitude = SIEGE.longitude, latitude = SIEGE.latitude }) {
  const containerRef = useRef(null);
  const carteRef = useRef(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    let annule = false;

    const afficher = () => {
      if (annule || !containerRef.current || carteRef.current) return;

      const AMap = window.AMap;
      if (!AMap) return;

      const carte = new AMap.Map(containerRef.current, {
        zoom: LIBELLES.zoom,
        center: [longitude, latitude],
        viewMode: '2D',
      });

      new AMap.Marker({
        position: [longitude, latitude],
        title: 'Siège MHDP — ULPGL, Goma',
      }).setMap(carte);

      carteRef.current = carte;
    };

    if (!AMAP_KEY) {
      // Sans cle : on affiche le repli statique.
      setPret(false);
      return undefined;
    }

    if (window.AMap) {
      afficher();
    } else {
      const script = document.createElement('script');
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(AMAP_KEY)}`;
      script.async = true;
      script.onload = afficher;
      document.head.appendChild(script);
    }

    setPret(true);

    return () => {
      annule = true;
      if (carteRef.current) {
        carteRef.current.destroy();
        carteRef.current = null;
      }
    };
  }, [longitude, latitude]);

  if (!AMAP_KEY) {
    return (
      <div className="contact-map">
        <div className="contact-map-fallback">
          <div className="contact-map-fallback-pins" aria-hidden="true">
            <i className="bi bi-geo-alt-fill" />
          </div>
          <strong>RDC, Nord-Kivu, Goma, ULPGL</strong>
          <span className="small">
            Carte interactive : renseignez <code>VITE_AMAP_KEY</code> dans{' '}
            <code>frontend/.env</code> pour l’afficher.
          </span>
          <a
            className="btn btn-sm btn-mhdp-gold mt-2"
            href={`https://uri.amap.com/search?keyword=${encodeURIComponent('ULPGL Goma Nord-Kivu RDC')}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="bi bi-box-arrow-up-right me-1" aria-hidden="true" />
            Ouvrir dans AMap
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-map">
      <div
        ref={containerRef}
        className="contact-map-canvas"
        role="application"
        aria-label="Carte de localisation de MHDP à Goma"
      />
      {!pret && <p className="contact-map-erreur">Chargement de la carte…</p>}
    </div>
  );
}
