// Contrôleur du tableau de bord d'administration.
import { asyncHandler, sendSuccess } from '../../utils/http.js';
import * as dashboardService from '../../services/admin/dashboard.service.js';

export const getStats = asyncHandler(async (_req, res) =>
  sendSuccess(res, await dashboardService.getDashboardStats())
);
