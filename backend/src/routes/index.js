// Agregation des routeurs de l'API (prefixe /api).
import { Router } from 'express';
import { sequelize } from '../config/database.js';
import { asyncHandler, sendSuccess } from '../utils/http.js';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

// Sonde de santé : utilisée par le frontend et par la vérification de phase.
router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    let database = 'up';
    try {
      await sequelize.authenticate();
    } catch {
      database = 'down';
    }

    return sendSuccess(res, {
      status: database === 'up' ? 'ok' : 'degraded',
      database,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  })
);

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/', publicRoutes);

export default router;
