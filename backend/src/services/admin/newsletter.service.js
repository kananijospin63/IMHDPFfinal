// Gestion des abonnés newsletter : liste, ajout, statut et suppression.
import { Op } from 'sequelize';
import { NewsletterSubscriber } from '../../models/index.js';
import { ApiError } from '../../utils/http.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATUTS = ['actif', 'desabonne'];

function normalizeEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > 190) {
    throw ApiError.unprocessable('Abonné invalide.', [
      { field: 'email', message: 'Saisissez une adresse email valide.' },
    ]);
  }
  return email;
}

function normalizeNom(value) {
  const nom = typeof value === 'string' ? value.trim() : '';
  if (nom.length > 120) {
    throw ApiError.unprocessable('Abonné invalide.', [
      { field: 'nom', message: 'Le nom ne peut pas dépasser 120 caractères.' },
    ]);
  }
  return nom || null;
}

export async function listSubscribers({ page, limit, offset, recherche, statut } = {}) {
  const where = {};
  if (statut && STATUTS.includes(statut)) where.statut = statut;
  if (recherche) {
    where[Op.or] = [
      { email: { [Op.iLike]: `%${recherche}%` } },
      { nom: { [Op.iLike]: `%${recherche}%` } },
    ];
  }

  const { rows, count } = await NewsletterSubscriber.findAndCountAll({
    where,
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return { rows, count };
}

export async function getNewsletterStats() {
  const [total, actifs, desabonnés, recent] = await Promise.all([
    NewsletterSubscriber.count(),
    NewsletterSubscriber.count({ where: { statut: 'actif' } }),
    NewsletterSubscriber.count({ where: { statut: 'desabonne' } }),
    NewsletterSubscriber.count({
      where: {
        createdAt: { [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  return { total, actifs, desabonnes: desabonnés, derniers30Jours: recent };
}

/** Inscription publique : un abonné désabonné est réactivé, sans doublon. */
export async function subscribe(body = {}, source = 'site') {
  const email = normalizeEmail(body.email);
  const nom = normalizeNom(body.nom);
  const [subscriber, created] = await NewsletterSubscriber.findOrCreate({
    where: { email },
    defaults: { email, nom, statut: 'actif', source },
  });

  if (!created) {
    await subscriber.update({ statut: 'actif', nom: nom || subscriber.nom, source });
  }

  return subscriber;
}

/** Ajout manuel depuis l'administration. */
export async function createSubscriber(body = {}) {
  const email = normalizeEmail(body.email);
  const exists = await NewsletterSubscriber.findOne({ where: { email } });
  if (exists) throw ApiError.conflict('Cette adresse est déjà inscrite.');

  return NewsletterSubscriber.create({
    email,
    nom: normalizeNom(body.nom),
    statut: 'actif',
    source: 'admin',
  });
}

export async function setSubscriberStatus(id, statut) {
  if (!STATUTS.includes(statut)) {
    throw ApiError.unprocessable('Statut invalide.', [
      { field: 'statut', message: 'Statut inconnu.' },
    ]);
  }
  const subscriber = await NewsletterSubscriber.findByPk(id);
  if (!subscriber) throw ApiError.notFound('Abonné introuvable.');
  await subscriber.update({ statut });
  return subscriber;
}

export async function deleteSubscriber(id) {
  const subscriber = await NewsletterSubscriber.findByPk(id);
  if (!subscriber) throw ApiError.notFound('Abonné introuvable.');
  const email = subscriber.email;
  await subscriber.destroy();
  return { id: Number(id), email };
}
