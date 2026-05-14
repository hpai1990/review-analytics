import database from '../config/database';
import logger from '../utils/logger';

export class AggregationService {
  /**
   * Get dashboard summary statistics
   */
  async getDashboardSummary(options: {
    startDate: Date;
    endDate: Date;
    repository?: string;
  }) {
    try {
      const { startDate, endDate, repository } = options;

      // Build match stage
      const matchStage: any = {
        timestamp: { $gte: startDate, $lte: endDate },
      };

      if (repository) {
        matchStage['github.repository'] = repository;
      }

      // Aggregate metrics
      const [metrics] = await database.analyticsEvents
        .aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: null,
              totalPRsReviewed: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$github.type', 'pr'] },
                        { $eq: ['$eventType', 'review'] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
              totalCoinsUsed: { $sum: '$cost.coinsUsed' },
              activeReviewers: { $addToSet: '$metadata.triggeredBy' },
            },
          },
          {
            $project: {
              _id: 0,
              totalPRsReviewed: 1,
              totalCoinsUsed: { $round: ['$totalCoinsUsed', 2] },
              avgCoinsPerPR: {
                $cond: [
                  { $gt: ['$totalPRsReviewed', 0] },
                  {
                    $round: [
                      { $divide: ['$totalCoinsUsed', '$totalPRsReviewed'] },
                      2,
                    ],
                  },
                  0,
                ],
              },
              activeReviewers: { $size: '$activeReviewers' },
            },
          },
        ])
        .toArray();

      return (
        metrics || {
          totalPRsReviewed: 0,
          totalCoinsUsed: 0,
          avgCoinsPerPR: 0,
          activeReviewers: 0,
        }
      );
    } catch (error) {
      logger.error('Failed to get dashboard summary:', error);
      throw error;
    }
  }

  /**
   * Get timeline data for charts
   */
  async getTimeline(options: {
    startDate: Date;
    endDate: Date;
    repository?: string;
    granularity: 'daily' | 'weekly' | 'monthly';
  }) {
    try {
      const { startDate, endDate, repository, granularity } = options;

      // Build match stage
      const matchStage: any = {
        timestamp: { $gte: startDate, $lte: endDate },
      };

      if (repository) {
        matchStage['github.repository'] = repository;
      }

      // Determine date format based on granularity
      let dateFormat: string;
      switch (granularity) {
        case 'daily':
          dateFormat = '%Y-%m-%d';
          break;
        case 'weekly':
          dateFormat = '%Y-W%V';
          break;
        case 'monthly':
          dateFormat = '%Y-%m';
          break;
        default:
          dateFormat = '%Y-%m-%d';
      }

      const timeline = await database.analyticsEvents
        .aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: {
                $dateToString: { format: dateFormat, date: '$timestamp' },
              },
              coinsUsed: { $sum: '$cost.coinsUsed' },
              prsReviewed: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$github.type', 'pr'] },
                        { $eq: ['$eventType', 'review'] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              date: '$_id',
              coinsUsed: { $round: ['$coinsUsed', 2] },
              prsReviewed: 1,
              avgCoinsPerPR: {
                $cond: [
                  { $gt: ['$prsReviewed', 0] },
                  { $round: [{ $divide: ['$coinsUsed', '$prsReviewed'] }, 2] },
                  0,
                ],
              },
            },
          },
          { $sort: { date: 1 } },
        ])
        .toArray();

      return timeline;
    } catch (error) {
      logger.error('Failed to get timeline:', error);
      throw error;
    }
  }

  /**
   * Get repository breakdown
   */
  async getRepositoryBreakdown(options: {
    startDate: Date;
    endDate: Date;
  }) {
    try {
      const { startDate, endDate } = options;

      const repositories = await database.analyticsEvents
        .aggregate([
          {
            $match: {
              timestamp: { $gte: startDate, $lte: endDate },
            },
          },
          {
            $group: {
              _id: '$github.repository',
              coinsUsed: { $sum: '$cost.coinsUsed' },
              prsReviewed: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$github.type', 'pr'] },
                        { $eq: ['$eventType', 'review'] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              name: '$_id',
              coinsUsed: { $round: ['$coinsUsed', 2] },
              prsReviewed: 1,
            },
          },
          { $sort: { coinsUsed: -1 } },
        ])
        .toArray();

      // Calculate percentages
      const totalCoins = repositories.reduce(
        (sum, repo) => sum + repo.coinsUsed,
        0
      );

      return repositories.map((repo) => ({
        ...repo,
        percentage:
          totalCoins > 0
            ? parseFloat(((repo.coinsUsed / totalCoins) * 100).toFixed(1))
            : 0,
      }));
    } catch (error) {
      logger.error('Failed to get repository breakdown:', error);
      throw error;
    }
  }

  /**
   * Get recent pull requests
   */
  async getRecentPullRequests(options: {
    limit?: number;
    offset?: number;
    repository?: string;
  }) {
    try {
      const { limit = 10, offset = 0, repository } = options;

      // Build match stage
      const matchStage: any = {
        'github.type': 'pr',
        eventType: 'review',
      };

      if (repository) {
        matchStage['github.repository'] = repository;
      }

      const pullRequests = await database.analyticsEvents
        .aggregate([
          { $match: matchStage },
          { $sort: { timestamp: -1 } },
          { $skip: offset },
          { $limit: limit },
          {
            $project: {
              _id: 0,
              id: { $concat: ['#', { $toString: '$github.number' }] },
              title: '$github.title',
              repository: {
                $arrayElemAt: [{ $split: ['$github.repository', '/'] }, 1],
              },
              author: '$github.author',
              reviewers: ['$metadata.triggeredBy'],
              coinsUsed: { $round: ['$cost.coinsUsed', 2] },
              reviewedAt: '$timestamp',
              url: '$github.url',
              findings: {
                critical: { $ifNull: ['$review.critical', 0] },
                high: { $ifNull: ['$review.high', 0] },
                medium: { $ifNull: ['$review.medium', 0] },
                low: { $ifNull: ['$review.low', 0] },
              },
            },
          },
        ])
        .toArray();

      // Get total count
      const total = await database.analyticsEvents.countDocuments(matchStage);

      return {
        pullRequests,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      };
    } catch (error) {
      logger.error('Failed to get recent pull requests:', error);
      throw error;
    }
  }
}

export default new AggregationService();

// Made with Bob
