// Service cartographique : rendu d'une carte statique conforme.
//
// Fournisseur : AMap (Gaode) — seul fournisseur autorise par la reglementation
// chinoise sur les donnees cartographiques. La cle N'EST JAMAIS exposee au
// front-end : elle reste cote backend, dans `backend/.env`
// (AMAP_KEY / AMAP_SECURITY_CODE), et le front-end ne recupere qu'une image.
//
// Si aucune cle n'est configuree, le service renvoie `null` et le front-end
// affiche son repli statique local.

const POINT_DEFAUT = { longitude: 29.2185, latitude: -1.6799 };

const LARGEUR = 800;
const HAUTEUR = 600;
const ZOOM_DEFAUT = 15;

/** Construit l'URL de la carte statique AMap pour un point donne. */
export function buildStaticMapUrl({
  longitude = POINT_DEFAUT.longitude,
  latitude = POINT_DEFAUT.latitude,
  zoom = ZOOM_DEFAUT,
  width = LARGEUR,
  height = HAUTEUR,
  key,
  securityCode,
}) {
  const params = new URLSearchParams({
    size: `${width}x${height}`,
    zoom: String(zoom),
    location: `${longitude},${latitude}`,
    markers: `mid,0x082484FF:${longitude},${latitude}`,
  });

  let url = `https://restapi.amap.com/v3/staticmap?${params.toString()}&key=${encodeURIComponent(key)}`;

  if (securityCode) {
    url += `&security_code=${encodeURIComponent(securityCode)}`;
  }

  return url;
}

/**
 * Telecharge la carte statique et la renvoie en image PNG.
 * Retourne null si la cle est absente ou si AMap refuse la requete.
 */
export async function fetchStaticMap({
  longitude,
  latitude,
  zoom,
  width,
  height,
  key,
  securityCode,
  fetchImpl = fetch,
  timeoutMs = 8000,
}) {
  if (!key) return null;

  const url = buildStaticMapUrl({
    longitude,
    latitude,
    zoom,
    width,
    height,
    key,
    securityCode,
  });

  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), timeoutMs);

  try {
    const reponse = await fetchImpl(url, {
      signal: controleur.signal,
      headers: { Accept: 'image/png,image/jpeg' },
    });

    if (!reponse.ok) return null;

    const type = reponse.headers.get('content-type') || '';
    if (!type.startsWith('image/')) return null;

    const tampon = Buffer.from(await reponse.arrayBuffer());
    if (tampon.length === 0) return null;

    return { buffer: tampon, contentType: type };
  } catch {
    return null;
  } finally {
    clearTimeout(minuteur);
  }
}

export { POINT_DEFAUT, LARGEUR, HAUTEUR, ZOOM_DEFAUT };
