import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Review Analytics API',
      version: '1.0.0',
      description: 'API for ingesting and retrieving code review analytics data from Fixium',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.review-analytics.example.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'API Key',
          description: 'Enter your API key',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'string',
              example: 'Error message',
            },
            message: {
              type: 'string',
              example: 'Detailed error description',
            },
          },
        },
        GitHubContext: {
          type: 'object',
          required: ['type', 'number', 'title', 'url', 'repository', 'author'],
          properties: {
            type: {
              type: 'string',
              enum: ['pr', 'issue'],
              description: 'Type of GitHub entity',
            },
            number: {
              type: 'integer',
              description: 'PR or issue number',
              example: 123,
            },
            title: {
              type: 'string',
              description: 'PR or issue title',
              example: 'Add payment refund functionality',
            },
            url: {
              type: 'string',
              format: 'uri',
              description: 'GitHub URL',
              example: 'https://github.com/owner/repo/issues/123',
            },
            repository: {
              type: 'string',
              description: 'Repository in owner/repo format',
              example: 'owner/backend-api',
            },
            author: {
              type: 'string',
              description: 'GitHub username of author',
              example: 'john.doe',
            },
            branch: {
              type: 'string',
              description: 'Branch name (for PRs)',
              example: 'feature/payment-refund',
            },
            baseBranch: {
              type: 'string',
              description: 'Base branch (for PRs)',
              example: 'main',
            },
            labels: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'GitHub labels',
              example: ['enhancement', 'payment'],
            },
          },
        },
        CostInfo: {
          type: 'object',
          required: ['coinsUsed', 'dollarsUsed', 'operation'],
          properties: {
            coinsUsed: {
              type: 'number',
              description: 'Bob coins consumed',
              example: 87.3,
            },
            dollarsUsed: {
              type: 'number',
              description: 'Dollar equivalent',
              example: 0.0873,
            },
            operation: {
              type: 'string',
              description: 'Operation type',
              example: 'impact analysis',
            },
          },
        },
        ImpactDetails: {
          type: 'object',
          required: ['riskScore', 'riskLevel'],
          properties: {
            riskScore: {
              type: 'number',
              minimum: 0,
              maximum: 1,
              description: 'Risk score (0-1)',
              example: 0.65,
            },
            riskLevel: {
              type: 'string',
              enum: ['low', 'medium', 'medium-high', 'high', 'critical'],
              example: 'medium-high',
            },
            directDependencies: {
              type: 'integer',
              example: 5,
            },
            downstreamImpact: {
              type: 'integer',
              example: 12,
            },
            testCoverage: {
              type: 'object',
              properties: {
                status: {
                  type: 'string',
                  enum: ['none', 'partial', 'good', 'excellent'],
                },
                filesFound: {
                  type: 'integer',
                },
                needsUpdate: {
                  type: 'integer',
                },
              },
            },
            apiEndpoints: {
              type: 'object',
              properties: {
                total: { type: 'integer' },
                new: { type: 'integer' },
                modified: { type: 'integer' },
                breaking: { type: 'integer' },
              },
            },
            databaseChanges: {
              type: 'object',
              properties: {
                tablesAffected: { type: 'integer' },
                schemaChanges: { type: 'integer' },
              },
            },
            recommendationsCount: {
              type: 'integer',
              example: 6,
            },
            highPriorityRecommendations: {
              type: 'integer',
              example: 2,
            },
            affectedComponents: {
              type: 'array',
              items: {
                type: 'string',
              },
              example: ['src/payment/processor.py', 'src/api/payment_routes.py'],
            },
          },
        },
        AnalyticsEvent: {
          type: 'object',
          required: ['eventType', 'github', 'cost', 'metadata'],
          properties: {
            eventType: {
              type: 'string',
              enum: ['review', 'updatedocs', 'analyzeimpact', 'implementfix'],
              description: 'Type of analytics event',
            },
            github: {
              $ref: '#/components/schemas/GitHubContext',
            },
            cost: {
              $ref: '#/components/schemas/CostInfo',
            },
            impact: {
              $ref: '#/components/schemas/ImpactDetails',
              description: 'Required for analyzeimpact events',
            },
            metadata: {
              type: 'object',
              required: ['triggeredBy', 'duration', 'status'],
              properties: {
                triggeredBy: {
                  type: 'string',
                  example: 'alice.dev',
                },
                duration: {
                  type: 'integer',
                  description: 'Duration in seconds',
                  example: 180,
                },
                status: {
                  type: 'string',
                  enum: ['success', 'failure', 'partial'],
                  example: 'success',
                },
                workflowRun: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    url: { type: 'string', format: 'uri' },
                  },
                },
                fixiumVersion: {
                  type: 'string',
                  example: '1.0.0',
                },
              },
            },
          },
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
  apis: [
    path.join(__dirname, '../routes/*.ts'),  // Development
    path.join(__dirname, '../routes/*.js'),  // Production (compiled from src)
  ],
};

export const swaggerSpec = swaggerJsdoc(options);

// Made with Bob
