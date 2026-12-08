// Applique les métadonnées SEO de la route courante au <head> du document.
// Le HTML pré-rendu contient déjà ces balises pour les crawlers ; ce composant
// garantit qu'elles restent exactes lors de la navigation côté client.
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPublicMetadata } from '../../services/seoService.js';

function setMeta(attribute, key, content) {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', String(content));
}

function setCanonical(url) {
  if (!url) return;
  let link = document.head.querySelector('link#mhdp-canonical');
  if (!link) {
    link = document.createElement('link');
    link.id = 'mhdp-canonical';
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = String(url);
}

function setJsonLd(data) {
  let script = document.head.querySelector('script#mhdp-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'mhdp-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export default function SeoHead() {
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const path = `${location.pathname}${location.search}`;

    getPublicMetadata(path)
      .then((metadata) => {
        if (!active || !metadata) return;
        document.title = metadata.title || document.title;
        setMeta('name', 'description', metadata.description);
        setMeta('name', 'keywords', metadata.keywords);
        setMeta('name', 'robots', metadata.robots);
        setMeta('property', 'og:title', metadata.og?.title);
        setMeta('property', 'og:description', metadata.og?.description);
        setMeta('property', 'og:image', metadata.og?.image);
        setMeta('property', 'og:type', metadata.og?.type);
        setMeta('property', 'og:url', metadata.og?.url);
        setMeta('property', 'og:locale', metadata.og?.locale);
        setMeta('property', 'og:site_name', metadata.siteName);
        setMeta('name', 'twitter:card', metadata.twitter?.card);
        setMeta('name', 'twitter:title', metadata.twitter?.title);
        setMeta('name', 'twitter:description', metadata.twitter?.description);
        setMeta('name', 'twitter:image', metadata.twitter?.image);
        setMeta('name', 'twitter:site', metadata.twitter?.site);
        setCanonical(metadata.canonical);
        if (metadata.jsonLd) setJsonLd(metadata.jsonLd);
      })
      .catch(() => {
        // Le HTML pré-rendu reste utilisable si l'API est momentanément absente.
      });

    return () => {
      active = false;
    };
  }, [location.pathname, location.search]);

  return null;
}
