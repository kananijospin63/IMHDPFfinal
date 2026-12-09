// Service de diffusion de messages (« broadcast »).
//
// L'administrateur compose un message et choisit les audiences concernees :
// abonnes de la newsletter, membres de l'organisation, agents. Le systeme
// resout la liste exacte des destinataires au moment de l'envoi, la fige dans
// `broadcast_recipients` (tracabilite) puis tente la distribution.
//
// Regle d'honnetete : aucun destinataire n'est marque « envoye » si l'envoi
// reel n'a pas eu lieu. En l'absence de serveur SMTP configure, le message est
// consigne et l'appelant est clairement informe du mode « journalisation ».
import { Op } from 'sequelize';
import { Agent, Membre, NewsletterSubscriber } from '../../models/index.js';
import BroadcastMessage, {
  BROADCAST_AUDIENCES,
  BROADCAST_STATUS,
} from '../../models/broadcastMessage.model.js';
import BroadcastRecipient from '../../models/broadcastRecipient.model.js';
import { PERSON_STATUS } from '../../constants/roles.js';
import { getMailStatus, sendMail } from '../mail.service.js';

const AUDIENCE_LABEL = Object.freeze({
  [BROADCAST_AUDIENCES.ABONNES]: 'Abonnés à la newsletter',
  [BROADCAST_AUDIENCES.MEMBRES]: 'Membres',
  [BROADCAST_AUDIENCES.AGENTS]: 'Agents',
});

/**
 * Resout les destinataires d'un ensemble d'audiences.
 * @param {string[]} audiences
 * @returns {Promise<Array<{type: string, referenceId: number, email: string|null, nom: string|null}>>}
 */
export async function resolveRecipients(audiences = []) {
  const wanted = new Set(audiences);
  const rows = [];

  if (wanted.has(BROADCAST_AUDIENCES.ABONNES)) {
    const abonnes = await NewsletterSubscriber.findAll({
      where: { statut: 'actif' },
      attributes: ['id', 'email', 'nom'],
      raw: true,
    });
    abonnes.forEach((row) => {
      rows.push({
        type: 'abonne',
        referenceId: row.id,
        email: row.email,
        nom: row.nom,
      });
    });
  }

  if (wanted.has(BROADCAST_AUDIENCES.MEMBRES)) {
    const membres = await Membre.findAll({
      where: { statut: PERSON_STATUS.ACTIF },
      attributes: ['id', 'email', 'nom', 'prenom'],
      raw: true,
    });
    membres.forEach((row) => {
      rows.push({
        type: 'membre',
        referenceId: row.id,
        email: row.email || null,
        nom: [row.nom, row.prenom].filter(Boolean).join(' ') || null,
      });
    });
  }

  if (wanted.has(BROADCAST_AUDIENCES.AGENTS)) {
    const agents = await Agent.findAll({
      where: { statut: PERSON_STATUS.ACTIF },
      attributes: ['id', 'email', 'nom', 'prenom'],
      raw: true,
    });
    agents.forEach((row) => {
      rows.push({
        type: 'agent',
        referenceId: row.id,
        email: row.email || null,
        nom: [row.nom, row.prenom].filter(Boolean).join(' ') || null,
      });
    });
  }

  return rows;
}

/** Compte des personnes disponibles par audience (pour l'ecran d'administration). */
export async function countAudiences() {
  const [abonnes, membres, agents] = await Promise.all([
    NewsletterSubscriber.count({ where: { statut: 'actif' } }),
    Membre.count({ where: { statut: PERSON_STATUS.ACTIF } }),
    Agent.count({ where: { statut: PERSON_STATUS.ACTIF } }),
  ]);

  return {
    [BROADCAST_AUDIENCES.ABONNES]: abonnes,
    [BROADCAST_AUDIENCES.MEMBRES]: membres,
    [BROADCAST_AUDIENCES.AGENTS]: agents,
  };
}

function buildHtml({ objet, message, organization }) {
  const safe = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const paragraphs = safe(message)
    .split(/\n{2,}/)
    .map((block) => `<p style="margin:0 0 16px;line-height:1.6">${block.replace(/\n/g, '<br />')}</p>`)
    .join('');

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8" /><title>${safe(objet)}</title></head>
<body style="margin:0;padding:24px;background:#f5f7f4;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#262733">
  <div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #e3e8e4;border-radius:14px;overflow:hidden">
    <div style="background:#082484;padding:20px 24px">
      <div style="color:#fff;font-size:18px;font-weight:700">${safe(organization?.name || 'MHDP ASBL')}</div>
      <div style="color:#d5a84b;font-size:13px;margin-top:2px">${safe(organization?.fullName || '')}</div>
    </div>
    <div style="padding:24px">
      <h1 style="margin:0 0 16px;font-size:20px;color:#082484">${safe(objet)}</h1>
      ${paragraphs}
    </div>
    <div style="padding:16px 24px;background:#f5f7f4;font-size:12px;color:#68736e">
      ${safe(organization?.address || '')}
      ${organization?.email ? ` · ${safe(organization.email)}` : ''}
      ${organization?.phone ? ` · ${safe(organization.phone)}` : ''}
    </div>
  </div>
</body></html>`;
}

/**
 * Cree et diffuse un message.
 * @param {object} payload
 * @param {string} payload.objet
 * @param {string} payload.message
 * @param {string[]} payload.audiences
 */
export async function sendBroadcast({ objet, message, audiences, organization }) {
  const recipients = await resolveRecipients(audiences);
  const mailStatus = getMailStatus();

  const broadcast = await BroadcastMessage.create({
    objet,
    message,
    audiences,
    statut: BROADCAST_STATUS.EN_ATTENTE,
    destinatairesTotal: recipients.length,
  });

  let envoyes = 0;
  let echoues = 0;

  for (const recipient of recipients) {
    if (!recipient.email) {
      // Aucun email : la personne est listee, mais pas comptabilisee envoyee.
      // eslint-disable-next-line no-await-in-loop
      await BroadcastRecipient.create({
        broadcastId: broadcast.id,
        type: recipient.type,
        referenceId: recipient.referenceId,
        email: null,
        nom: recipient.nom,
        statut: 'ignore',
        erreur: 'Aucune adresse email enregistrée.',
      });
      // eslint-disable-next-line no-continue
      continue;
    }

    // eslint-disable-next-line no-await-in-loop
    const result = await sendMail({
      to: recipient.email,
      subject: objet,
      text: message,
      html: buildHtml({ objet, message, organization }),
    });

    if (result.ok) {
      envoyes += 1;
      // eslint-disable-next-line no-await-in-loop
      await BroadcastRecipient.create({
        broadcastId: broadcast.id,
        type: recipient.type,
        referenceId: recipient.referenceId,
        email: recipient.email,
        nom: recipient.nom,
        statut: 'envoye',
        erreur: null,
      });
    } else {
      // Distinguer « pas de serveur SMTP » (ignore : rien n'a ete tente) d'un
      // veritable echec d'envoi. Sans cette distinction, l'ecran d'admin
      // afficherait des echecs alors qu'aucune tentative n'a eu lieu.
      const skipped = Boolean(result.skipped);
      if (!skipped) echoues += 1;
      // eslint-disable-next-line no-await-in-loop
      await BroadcastRecipient.create({
        broadcastId: broadcast.id,
        type: recipient.type,
        referenceId: recipient.referenceId,
        email: recipient.email,
        nom: recipient.nom,
        statut: skipped ? 'ignore' : 'echec',
        erreur: result.error || 'Envoi impossible.',
      });
    }
  }

  // Statut honnete :
  // - au moins un envoi reussi  -> « envoye »
  // - des echecs reels          -> « echec »
  // - rien n'a ete tente (SMTP absent, adresses vides) -> « en_attente »,
  //   car le message reste consigne et pourra etre rediffuse.
  let statut;
  if (envoyes > 0) {
    statut = BROADCAST_STATUS.ENVOYE;
  } else if (echoues > 0) {
    statut = BROADCAST_STATUS.ECHEC;
  } else {
    statut = BROADCAST_STATUS.EN_ATTENTE;
  }

  broadcast.statut = statut;
  broadcast.destinatairesEnvoyes = envoyes;
  broadcast.destinatairesEchoues = echoues;
  broadcast.envoyeLe = envoyes > 0 ? new Date() : null;
  broadcast.erreur = envoyes > 0
    ? null
    : (echoues > 0
      ? 'Aucun envoi effectif : vérifiez la configuration SMTP.'
      : "Aucun envoi tenté : serveur SMTP non configuré, le message reste consigné.");
  await broadcast.save();

  return {
    broadcast,
    destinataires: recipients.length,
    envoyes,
    echoues,
    ignores: recipients.length - envoyes - echoues,
    mode: mailStatus.mode,
    configure: mailStatus.configure,
  };
}

/** Liste paginee des messages de diffusion. */
export async function listBroadcasts({ limit = 20, offset = 0 } = {}) {
  const { rows, count } = await BroadcastMessage.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  return { rows, count };
}

/** Detail d'un message de diffusion avec ses destinataires. */
export async function getBroadcast(id) {
  const broadcast = await BroadcastMessage.findByPk(id);
  if (!broadcast) return null;

  const recipients = await BroadcastRecipient.findAll({
    where: { broadcastId: id },
    order: [['type', 'ASC'], ['id', 'ASC']],
    raw: true,
  });

  return { broadcast, recipients };
}

export { AUDIENCE_LABEL };
export default {
  resolveRecipients,
  countAudiences,
  sendBroadcast,
  listBroadcasts,
  getBroadcast,
};
