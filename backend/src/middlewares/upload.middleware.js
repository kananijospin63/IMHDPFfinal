// Téléversement d'images (Multer) : types contrôlés, taille limitée, noms régénérés.
// Aucun nom de fichier fourni par le client n'est réutilisé tel quel.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import env from '../config/env.js';
import { ApiError } from '../utils/http.js';

const MIME_TO_EXTENSION = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export const ALLOWED_IMAGE_MIME_TYPES = Object.keys(MIME_TO_EXTENSION);

// `resolve` accepte aussi un chemin absolu (disque persistant Render).
const uploadRoot = path.resolve(env.backendRoot, env.upload.dir);

function ensureUploadDirectory() {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const storage = multer.diskStorage({
  destination(_req, _file, callback) {
    try {
      ensureUploadDirectory();
      callback(null, uploadRoot);
    } catch (error) {
      callback(error);
    }
  },
  filename(_req, file, callback) {
    const extension = MIME_TO_EXTENSION[file.mimetype] || '.bin';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${extension}`;
    callback(null, uniqueName);
  },
});

function imageFileFilter(_req, file, callback) {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return callback(
      ApiError.unprocessable('Format d’image non pris en charge (JPEG, PNG, WebP ou GIF).', [
        { field: file.fieldname, message: 'Format d’image non pris en charge.' },
      ])
    );
  }
  return callback(null, true);
}

export const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.upload.maxSizeBytes,
    files: 1,
  },
}).single('image');

/** URL publique d'un fichier téléversé, ou null si aucun fichier n'a été fourni. */
export function publicUploadUrl(file) {
  if (!file) return null;
  return `/uploads/${file.filename}`;
}

/**
 * Supprime un fichier téléversé à partir de son URL publique (`/uploads/xxx`).
 * Ne fait rien si le chemin ne correspond pas au dossier d'upload : empêche
 * toute suppression hors du répertoire prévu.
 */
export function removeUploadedFile(publicPath) {
  if (typeof publicPath !== 'string' || !publicPath.startsWith('/uploads/')) return;
  const filename = path.basename(publicPath);
  const target = path.join(uploadRoot, filename);
  if (!target.startsWith(uploadRoot)) return;
  fs.promises.unlink(target).catch(() => {
    // Fichier déjà absent : rien à signaler.
  });
}
