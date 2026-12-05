// Carte statique du siege de l'organisation.
//
// La cle cartographique reste cote backend : le front-end recupere une
// simple image PNG. Sans cle configuree, on renvoie 404 et le front-end
// affiche son repli local.
import { asyncHandler } from '../utils/http.js';
import env from '../config/env.js';
import {
  fetchStaticMap,
  POINT_DEFAUT,
  ZOOM_DEFAUT,
  LARGEUR,
  HAUTEUR,
} from '../services/static-map.service.js';

export const getStaticMap = asyncHandler(async (req, res) => {
  const key = process.env.AMAP_KEY || '';
  const securityCode = process.env.AMAP_SECURITY_CODE || '';

  const longitude = Number.parseFloat(req.query.lng) || POINT_DEFAUT.longitude;
  const latitude = Number.parseFloat(req.query.lat) || POINT_DEFAUT.latitude;
  const zoom = Number.parseInt(req.query.zoom, 10) || ZOOM_DEFAUT;
  const width = Math.min(Number.parseInt(req.query.w, 10) || LARGEUR, 1024);
  const height = Math.min(Number.parseInt(req.query.h, 10) || HAUTEUR, 1024);

  const image = await fetchStaticMap({
    longitude,
    latitude,
    zoom,
    width,
    height,
    key,
    securityCode,
  });

  if (!image) {
    return res.status(404).json({
      success: false,
      message: 'Carte indisponible.',
    });
  }

  res.set({
    'Content-Type': image.contentType,
    'Cache-Control': 'public, max-age=86400',
  });

  return res.send(image.buffer);
});
