// Contrôleurs HTTP du module d'authentification.
import { asyncHandler, sendSuccess } from '../utils/http.js';
import { validateLoginPayload } from '../validators/auth.validator.js';
import * as authService from '../services/auth.service.js';
import {
  clearLoginFailures,
  registerLoginFailure,
} from '../middlewares/login-rate-limit.middleware.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLoginPayload(req.body);

  try {
    const result = await authService.login(email, password);
    clearLoginFailures(req);
    return sendSuccess(res, result, { message: 'Connexion réussie.' });
  } catch (error) {
    if (error.statusCode === 401) registerLoginFailure(req);
    throw error;
  }
});

export const me = asyncHandler(async (req, res) =>
  sendSuccess(res, await authService.getProfile(req.admin.id))
);
