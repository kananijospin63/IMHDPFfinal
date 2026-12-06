// Génération des QR Codes de vérification des cartes (bibliothèque `qrcode`).
// Le QR Code encode uniquement une URL contenant un jeton opaque, jamais un identifiant.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import env from '../config/env.js';
import { ApiError } from '../utils/http.js';

const QR_SIZE = 512;
const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

// Options communes a l'ecriture sur disque et au rendu a la volee : le QR Code
// doit etre identique dans les deux cas.
const QR_OPTIONS = {
  errorCorrectionLevel: 'M',
  width: QR_SIZE,
  margin: 2,
  color: { dark: '#262733', light: '#ffffff' },
};

const qrcodeRoot = path.resolve(env.backendRoot, env.qrcode.dir);

/** Jeton opaque de 64 caractères hexadécimaux (256 bits d'entropie). */
export function generateCardToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function isValidCardToken(token) {
  return typeof token === 'string' && TOKEN_PATTERN.test(token);
}

/** URL publique encodée dans le QR Code (page de vérification du frontend). */
export function buildVerificationUrl(token) {
  const base = env.publicUrl.replace(/\/+$/, '');
  return `${base}/verification/${token}`;
}

/**
 * Écrit le QR Code PNG sur disque et retourne son chemin public (`/qrcodes/xxx.png`).
 * Le nom de fichier est dérivé du jeton : unique et non devinable depuis un numéro de carte.
 */
export async function generateCardQrCode(token) {
  if (!isValidCardToken(token)) {
    throw ApiError.badRequest('Jeton de carte invalide pour la génération du QR Code.');
  }

  fs.mkdirSync(qrcodeRoot, { recursive: true });

  const filename = `${token}.png`;
  const absolutePath = path.join(qrcodeRoot, filename);

  await QRCode.toFile(absolutePath, buildVerificationUrl(token), QR_OPTIONS);

  return `/qrcodes/${filename}`;
}

/**
 * Rend le QR Code en mémoire, sans passer par le disque.
 *
 * Le contenu ne dépend que du jeton : si le fichier écrit lors de l'émission a
 * été perdu (disque éphémère, redéploiement), l'image peut être régénérée à
 * l'identique au moment de la requête.
 */
export function renderCardQrCodeBuffer(token) {
  if (!isValidCardToken(token)) {
    throw ApiError.badRequest('Jeton de carte invalide pour la génération du QR Code.');
  }
  return QRCode.toBuffer(buildVerificationUrl(token), QR_OPTIONS);
}

/** Supprime le QR Code associé à un jeton (lors de la suppression d'une carte). */
export async function removeCardQrCode(qrCodePath) {
  if (typeof qrCodePath !== 'string' || !qrCodePath.startsWith('/qrcodes/')) return;
  const target = path.join(qrcodeRoot, path.basename(qrCodePath));
  if (!target.startsWith(qrcodeRoot)) return;
  await fs.promises.unlink(target).catch(() => {
    // Fichier déjà absent.
  });
}
