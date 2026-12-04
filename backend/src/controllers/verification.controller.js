// Contrôleur de vérification publique des cartes.
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { verifyCardToken } from '../services/verification.service.js';

export const verifyCard = asyncHandler(async (req, res) =>
  sendSuccess(res, await verifyCardToken(req.params.token))
);
