// Génération et normalisation des slugs d'URL (publications).
import { Op } from 'sequelize';
import { Publication } from '../models/index.js';

const MAX_SLUG_LENGTH = 200;

/** Translittération simple des accents français puis nettoyage. */
export function slugify(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');
}

/**
 * Construit un slug unique pour une publication.
 * `excludeId` permet de conserver le slug courant lors d'une modification.
 */
export async function buildUniqueSlug(base, excludeId = null) {
  const root = slugify(base) || 'publication';
  let candidate = root;
  let suffix = 2;

  // Boucle bornée : au-delà, on ajoute un suffixe aléatoire pour garantir l'unicité.
  while (suffix < 100) {
    const where = { slug: candidate };
    if (excludeId) where.id = { [Op.ne]: excludeId };

    const existing = await Publication.findOne({ where, attributes: ['id'] });
    if (!existing) return candidate;

    candidate = `${root}-${suffix}`;
    suffix += 1;
  }

  return `${root}-${Date.now().toString(36)}`;
}
