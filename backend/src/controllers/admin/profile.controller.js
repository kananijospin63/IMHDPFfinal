// Contrôleurs du profil administrateur (consultation, modification, mot de passe).
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import {
  validatePasswordPayload,
  validateProfilePayload,
} from '../../validators/profile.validator.js';
import { publicUploadUrl, removeUploadedFile } from '../../middlewares/upload.middleware.js';
import * as authService from '../../services/auth.service.js';

export const getProfile = asyncHandler(async (req, res) =>
  sendSuccess(res, await authService.getProfile(req.admin.id))
);

export const updateProfile = asyncHandler(async (req, res) => {
  const payload = validateProfilePayload(req.body);
  const uploaded = publicUploadUrl(req.file);

  if (uploaded) {
    payload.photo = uploaded;
  } else if (req.body.supprimerPhoto === 'true') {
    payload.photo = null;
  }

  const avant = await authService.getProfile(req.admin.id);
  const admin = await authService.updateProfile(req.admin.id, payload);

  // L'ancienne photo est supprimee du disque une fois la nouvelle enregistree.
  if (uploaded && avant.photo && avant.photo !== uploaded) {
    removeUploadedFile(avant.photo);
  }

  return sendSuccess(res, admin, { message: 'Profil mis à jour.' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const payload = validatePasswordPayload(req.body);
  const result = await authService.changePassword(req.admin.id, payload);
  return sendSuccess(res, result, { message: result.message });
});
