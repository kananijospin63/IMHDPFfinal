// Génération des numéros de carte à partir du dernier numéro attribué.
import { Op } from 'sequelize';

const DEFAULT_PREFIX = 'CS';
const DEFAULT_SEQUENCE_LENGTH = 4;

/**
 * Construit le prochain numéro de carte, au format `PREFIXE-ANNEE-0001`.
 * Le numéro est calculé côté serveur : il n'est jamais saisi par l'utilisateur.
 *
 * @param {object} options
 * @param {import('sequelize').ModelStatic<any>} options.model Modèle carte (service ou membre)
 * @param {string} [options.prefix] Préfixe (CS pour service, CM pour membre)
 * @param {Date} [options.now] Date de référence (test)
 */
export async function buildNextCardNumber({ model, prefix = DEFAULT_PREFIX, now = new Date() }) {
  const year = now.getFullYear();
  const pattern = `${prefix}-${year}-`;

  const lastCard = await model.findOne({
    where: { numeroCarte: { [Op.like]: `${pattern}%` } },
    order: [['numeroCarte', 'DESC']],
    attributes: ['numeroCarte'],
  });

  const lastSequence = lastCard
    ? Number.parseInt(String(lastCard.numeroCarte).split('-').pop(), 10) || 0
    : 0;

  const nextSequence = String(lastSequence + 1).padStart(DEFAULT_SEQUENCE_LENGTH, '0');
  return `${pattern}${nextSequence}`;
}
