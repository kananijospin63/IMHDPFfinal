// Contrôleur du formulaire de contact public.
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { validateContactPayload } from '../validators/contact.validator.js';
import { Message } from '../models/index.js';
import { MESSAGE_STATUS } from '../constants/roles.js';

export const createContactMessage = asyncHandler(async (req, res) => {
  const payload = validateContactPayload(req.body);

  const message = await Message.create({
    ...payload,
    statut: MESSAGE_STATUS.NOUVEAU,
    ipAdresse: req.ip,
  });

  // Seul l'identifiant est renvoyé : aucune donnée personnelle en écho.
  return sendSuccess(
    res,
    { id: message.id },
    { status: 201, message: 'Votre message a bien été envoyé. Nous vous répondrons rapidement.' }
  );
});
