// Routes d'authentification administrateur.
import { Router } from 'express';
import { login, me } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { loginRateLimit } from '../middlewares/login-rate-limit.middleware.js';

const router = Router();

router.post('/login', loginRateLimit, login);
router.get('/me', authenticate, me);

export default router;
