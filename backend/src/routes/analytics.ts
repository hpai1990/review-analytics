import { Router, Request, Response } from 'express';
import { authenticateApiKey } from '../middleware/auth';
import { validateAnalyticsEvent } from '../middleware/validation';
import analyticsService from '../services/analyticsService';
import {
  EventCreatedResponse,
  ErrorResponse,
  AnalyticsEvent,
} from '../types/analytics.types';
import logger from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /api/v1/analytics:
 *   post:
 *     summary: Create a new analytics event
 *     description: Submit analytics data from Fixium code review, documentation analysis, impact analysis, or fix implementation
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AnalyticsEvent'
 *           examples:
 *             impactAnalysis:
 *               summary: Impact Analysis Event
 *               value:
 *                 eventType: analyzeimpact
 *                 github:
 *                   type: issue
 *                   number: 123
 *                   title: Add payment refund functionality
 *                   url: https://github.com/owner/backend-api/issues/123
 *                   repository: owner/backend-api
 *                   author: charlie.dev
 *                   labels: [enhancement, payment]
 *                 cost:
 *                   coinsUsed: 87.3
 *                   dollarsUsed: 0.0873
 *                   operation: impact analysis
 *                 impact:
 *                   riskScore: 0.65
 *                   riskLevel: medium-high
 *                   directDependencies: 5
 *                   downstreamImpact: 12
 *                   testCoverage:
 *                     status: partial
 *                     filesFound: 3
 *                     needsUpdate: 2
 *                   apiEndpoints:
 *                     total: 3
 *                     new: 1
 *                     modified: 2
 *                     breaking: 0
 *                   databaseChanges:
 *                     tablesAffected: 2
 *                     schemaChanges: 0
 *                   recommendationsCount: 6
 *                   highPriorityRecommendations: 2
 *                   affectedComponents:
 *                     - src/payment/processor.py
 *                     - src/api/payment_routes.py
 *                 metadata:
 *                   triggeredBy: alice.dev
 *                   duration: 180
 *                   status: success
 *                   workflowRun:
 *                     id: "1234567890"
 *                     url: https://github.com/owner/backend-api/actions/runs/1234567890
 *                   fixiumVersion: 1.0.0
 *     responses:
 *       201:
 *         description: Event created successfully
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
 *                     eventId:
 *                       type: string
 *                       example: 507f1f77bcf86cd799439011
 *                     eventType:
 *                       type: string
 *                       example: analyzeimpact
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - Invalid API key
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/',
  authenticateApiKey,
  validateAnalyticsEvent,
  async (
    req: Request<{}, EventCreatedResponse | ErrorResponse, AnalyticsEvent>,
    res: Response<EventCreatedResponse | ErrorResponse>
  ) => {
    try {
      const result = await analyticsService.createEvent(req.body);
      res.status(201).json(result);
    } catch (error) {
      logger.error('Error creating analytics event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to create analytics event',
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/analytics/{eventId}:
 *   get:
 *     summary: Get a specific analytics event
 *     description: Retrieve details of a single analytics event by its ID
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Event found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/AnalyticsEvent'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/:eventId',
  authenticateApiKey,
  async (req: Request, res: Response) => {
    try {
      const { eventId } = req.params;
      const event = await analyticsService.getEventById(eventId);

      if (!event) {
        res.status(404).json({
          success: false,
          error: 'Not found',
          message: `Event with ID ${eventId} not found`,
        });
        return;
      }

      res.json({
        success: true,
        data: event,
      });
    } catch (error) {
      logger.error('Error getting analytics event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to get analytics event',
      });
    }
  }
);

/**
 * @swagger
 * /api/v1/analytics:
 *   get:
 *     summary: List analytics events
 *     description: Get a paginated list of analytics events with optional filtering
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter events after this date
 *         example: 2026-05-01T00:00:00Z
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter events before this date
 *         example: 2026-05-14T23:59:59Z
 *       - in: query
 *         name: repository
 *         schema:
 *           type: string
 *         description: Filter by repository (owner/repo format)
 *         example: owner/backend-api
 *       - in: query
 *         name: eventType
 *         schema:
 *           type: string
 *           enum: [review, updatedocs, analyzeimpact, implementfix]
 *         description: Filter by event type
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           minimum: 1
 *           maximum: 100
 *         description: Number of events per page
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *           minimum: 0
 *         description: Number of events to skip
 *     responses:
 *       200:
 *         description: List of events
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
 *                     events:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AnalyticsEvent'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 150
 *                         limit:
 *                           type: integer
 *                           example: 50
 *                         offset:
 *                           type: integer
 *                           example: 0
 *                         hasMore:
 *                           type: boolean
 *                           example: true
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', authenticateApiKey, async (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      repository,
      eventType,
      limit,
      offset,
    } = req.query;

    const options = {
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      repository: repository as string | undefined,
      eventType: eventType as string | undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
    };

    const events = await analyticsService.getEvents(options);
    const total = await analyticsService.getEventCount(options);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          limit: options.limit || 50,
          offset: options.offset || 0,
          hasMore: (options.offset || 0) + events.length < total,
        },
      },
    });
  } catch (error) {
    logger.error('Error getting analytics events:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to get analytics events',
    });
  }
});

/**
 * @swagger
 * /api/v1/analytics/{eventId}:
 *   delete:
 *     summary: Delete an analytics event
 *     description: Remove an analytics event from the database (admin only)
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Event deleted successfully
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  '/:eventId',
  authenticateApiKey,
  async (req: Request, res: Response) => {
    try {
      const { eventId } = req.params;
      const deleted = await analyticsService.deleteEvent(eventId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Not found',
          message: `Event with ID ${eventId} not found`,
        });
        return;
      }

      res.json({
        success: true,
        message: 'Event deleted successfully',
      });
    } catch (error) {
      logger.error('Error deleting analytics event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to delete analytics event',
      });
    }
  }
);

export default router;

// Made with Bob
