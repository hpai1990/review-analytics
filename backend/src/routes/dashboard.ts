import { Router, Request, Response } from 'express';
import aggregationService from '../services/aggregationService';
import logger from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /api/v1/dashboard/summary:
 *   get:
 *     summary: Get dashboard summary statistics
 *     description: Retrieve aggregated metrics for the dashboard including total events, costs, and breakdowns by type
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for metrics (defaults to 30 days ago)
 *         example: 2026-04-14T00:00:00Z
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for metrics (defaults to now)
 *         example: 2026-05-14T23:59:59Z
 *       - in: query
 *         name: repository
 *         schema:
 *           type: string
 *         description: Filter by repository (owner/repo format)
 *         example: owner/backend-api
 *     responses:
 *       200:
 *         description: Dashboard summary metrics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     period:
 *                       type: object
 *                       properties:
 *                         start:
 *                           type: string
 *                           format: date-time
 *                         end:
 *                           type: string
 *                           format: date-time
 *                     metrics:
 *                       type: object
 *                       properties:
 *                         totalEvents:
 *                           type: integer
 *                           example: 150
 *                         totalCost:
 *                           type: object
 *                           properties:
 *                             coins:
 *                               type: number
 *                               example: 12450.5
 *                             dollars:
 *                               type: number
 *                               example: 124.51
 *                         eventsByType:
 *                           type: object
 *                           properties:
 *                             review:
 *                               type: integer
 *                             updatedocs:
 *                               type: integer
 *                             analyzeimpact:
 *                               type: integer
 *                             implementfix:
 *                               type: integer
 *                         averageDuration:
 *                           type: number
 *                           example: 145.5
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, repository } = req.query;

    // Default to last 30 days if not provided
    const end = endDate ? new Date(endDate as string) : new Date();
    const start = startDate
      ? new Date(startDate as string)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    const metrics = await aggregationService.getDashboardSummary({
      startDate: start,
      endDate: end,
      repository: repository as string | undefined,
    });

    res.json({
      success: true,
      data: {
        period: {
          start: start.toISOString(),
          end: end.toISOString(),
        },
        metrics,
      },
    });
  } catch (error) {
    logger.error('Error getting dashboard summary:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to get dashboard summary',
    });
  }
});

/**
 * @swagger
 * /api/v1/dashboard/timeline:
 *   get:
 *     summary: Get timeline data for charts
 *     description: Retrieve time-series data showing events and costs over time
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date (defaults to 30 days ago)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date (defaults to now)
 *       - in: query
 *         name: repository
 *         schema:
 *           type: string
 *         description: Filter by repository
 *       - in: query
 *         name: granularity
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly]
 *           default: daily
 *         description: Time granularity for aggregation
 *     responses:
 *       200:
 *         description: Timeline data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     timeline:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           events:
 *                             type: integer
 *                           cost:
 *                             type: number
 *                           eventsByType:
 *                             type: object
 *                     granularity:
 *                       type: string
 *                       example: daily
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/timeline', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, repository, granularity = 'daily' } = req.query;

    // Default to last 30 days if not provided
    const end = endDate ? new Date(endDate as string) : new Date();
    const start = startDate
      ? new Date(startDate as string)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Validate granularity
    const validGranularities = ['daily', 'weekly', 'monthly'];
    const gran = validGranularities.includes(granularity as string)
      ? (granularity as 'daily' | 'weekly' | 'monthly')
      : 'daily';

    const timeline = await aggregationService.getTimeline({
      startDate: start,
      endDate: end,
      repository: repository as string | undefined,
      granularity: gran,
    });

    res.json({
      success: true,
      data: {
        timeline,
        granularity: gran,
      },
    });
  } catch (error) {
    logger.error('Error getting timeline:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to get timeline data',
    });
  }
});

/**
 * @swagger
 * /api/v1/dashboard/repositories:
 *   get:
 *     summary: Get repository breakdown
 *     description: Retrieve metrics grouped by repository
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date (defaults to 30 days ago)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date (defaults to now)
 *     responses:
 *       200:
 *         description: Repository breakdown
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     repositories:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           repository:
 *                             type: string
 *                             example: owner/backend-api
 *                           events:
 *                             type: integer
 *                             example: 45
 *                           cost:
 *                             type: number
 *                             example: 3250.5
 *                           eventsByType:
 *                             type: object
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/repositories', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to last 30 days if not provided
    const end = endDate ? new Date(endDate as string) : new Date();
    const start = startDate
      ? new Date(startDate as string)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    const repositories = await aggregationService.getRepositoryBreakdown({
      startDate: start,
      endDate: end,
    });

    res.json({
      success: true,
      data: {
        repositories,
      },
    });
  } catch (error) {
    logger.error('Error getting repository breakdown:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to get repository breakdown',
    });
  }
});

/**
 * @swagger
 * /api/v1/dashboard/pull-requests:
 *   get:
 *     summary: Get recent pull requests
 *     description: Retrieve a list of recent pull requests with their analytics
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 50
 *         description: Number of PRs to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *           minimum: 0
 *         description: Number of PRs to skip
 *       - in: query
 *         name: repository
 *         schema:
 *           type: string
 *         description: Filter by repository
 *     responses:
 *       200:
 *         description: List of recent pull requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     pullRequests:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           number:
 *                             type: integer
 *                           title:
 *                             type: string
 *                           repository:
 *                             type: string
 *                           author:
 *                             type: string
 *                           events:
 *                             type: integer
 *                           totalCost:
 *                             type: number
 *                           lastActivity:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         offset:
 *                           type: integer
 *                         hasMore:
 *                           type: boolean
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/pull-requests', async (req: Request, res: Response) => {
  try {
    const { limit, offset, repository } = req.query;

    const result = await aggregationService.getRecentPullRequests({
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
      repository: repository as string | undefined,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Error getting recent pull requests:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to get recent pull requests',
    });
  }
});

export default router;

// Made with Bob
