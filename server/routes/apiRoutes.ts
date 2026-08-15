import { Router, Request, Response } from 'express';
import { cacheService } from '../services/cacheService.js';
import { transfermarktService } from '../services/transfermarktService.js';

const router = Router();

/**
 * GET /api/squad
 * Main endpoint for squad roster, fixture, injuries, and cache info via Transfermarkt
 */
router.get('/squad', async (_req: Request, res: Response) => {
  const result = await transfermarktService.fetchAndRefreshData(false);
  const data = cacheService.getSquadData(result.message);
  res.json(data);
});

/**
 * GET /api/cache/status
 */
router.get('/cache/status', (_req: Request, res: Response) => {
  const data = cacheService.getSquadData();
  res.json(data.metadata);
});

/**
 * POST /api/cache/refresh
 * Forces a refresh by bypassing cache and calling Transfermarkt live HTTP engine
 */
router.post('/cache/refresh', async (_req: Request, res: Response) => {
  console.log('🔄 Forced manual cache refresh requested from Transfermarkt...');
  const result = await transfermarktService.fetchAndRefreshData(true);
  const data = cacheService.getSquadData(result.message);

  res.json({
    success: result.success,
    message: result.message || (result.success ? 'Veriler Transfermarkt ile başarıyla yenilendi.' : 'Transfermarkt verisi alınamadı.'),
    data
  });
});

export default router;
