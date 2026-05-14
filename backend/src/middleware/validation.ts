import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { ErrorResponse } from '../types/analytics.types';

// Schema for GitHubContext
const githubContextSchema = Joi.object({
  type: Joi.string().valid('pr', 'issue').required(),
  number: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).required(),
  url: Joi.string().uri().required(),
  repository: Joi.string().pattern(/^[\w-]+\/[\w-]+$/).required(),
  author: Joi.string().min(1).required(),
  branch: Joi.string().optional(),
  labels: Joi.array().items(Joi.string()).optional(),
  baseBranch: Joi.string().optional(),
});

// Schema for CostInfo
const costInfoSchema = Joi.object({
  coinsUsed: Joi.number().min(0).required(),
  dollarsUsed: Joi.number().min(0).required(),
  operation: Joi.string().min(1).required(),
});

// Schema for ReviewDetails
const reviewDetailsSchema = Joi.object({
  totalFindings: Joi.number().integer().min(0).required(),
  critical: Joi.number().integer().min(0).required(),
  high: Joi.number().integer().min(0).required(),
  medium: Joi.number().integer().min(0).required(),
  low: Joi.number().integer().min(0).required(),
  filesReviewed: Joi.number().integer().min(0).required(),
  linesReviewed: Joi.number().integer().min(0).required(),
  findingsByType: Joi.object({
    bug: Joi.number().integer().min(0).required(),
    security: Joi.number().integer().min(0).required(),
    maintainability: Joi.number().integer().min(0).required(),
    performance: Joi.number().integer().min(0).required(),
  }).optional(),
  filters: Joi.object({
    severity: Joi.array().items(Joi.string()).optional(),
    type: Joi.array().items(Joi.string()).optional(),
    files: Joi.array().items(Joi.string()).optional(),
  }).optional(),
});

// Schema for DocumentationDetails
const documentationDetailsSchema = Joi.object({
  classification: Joi.object({
    type: Joi.string().valid('major', 'minor').required(),
    confidence: Joi.string().valid('high', 'medium', 'low').required(),
    reasoning: Joi.string().min(1).required(),
  }).required(),
  filesAnalyzed: Joi.number().integer().min(0).required(),
  suggestionsCount: Joi.number().integer().min(0).required(),
  highPriority: Joi.number().integer().min(0).required(),
  mediumPriority: Joi.number().integer().min(0).required(),
  lowPriority: Joi.number().integer().min(0).required(),
  affectedFiles: Joi.array().items(Joi.string()).optional(),
  forced: Joi.boolean().required(),
});

// Schema for ImpactDetails
const impactDetailsSchema = Joi.object({
  riskScore: Joi.number().min(0).max(1).required(),
  riskLevel: Joi.string().valid('low', 'medium', 'medium-high', 'high').required(),
  directDependencies: Joi.number().integer().min(0).required(),
  downstreamImpact: Joi.number().integer().min(0).required(),
  testCoverage: Joi.object({
    status: Joi.string().valid('good', 'partial', 'missing', 'none').required(),
    filesFound: Joi.number().integer().min(0).required(),
    needsUpdate: Joi.number().integer().min(0).required(),
  }).required(),
  apiEndpoints: Joi.object({
    total: Joi.number().integer().min(0).required(),
    new: Joi.number().integer().min(0).required(),
    modified: Joi.number().integer().min(0).required(),
    breaking: Joi.number().integer().min(0).required(),
  }).required(),
  databaseChanges: Joi.object({
    tablesAffected: Joi.number().integer().min(0).required(),
    schemaChanges: Joi.number().integer().min(0).required(),
  }).required(),
  recommendationsCount: Joi.number().integer().min(0).required(),
  highPriorityRecommendations: Joi.number().integer().min(0).required(),
  affectedComponents: Joi.array().items(Joi.string()).optional(),
});

// Schema for ImplementFixDetails
const implementFixDetailsSchema = Joi.object({
  issueNumber: Joi.number().integer().positive().required(),
  fixesApplied: Joi.number().integer().min(0).required(),
  filesModified: Joi.number().integer().min(0).required(),
  linesAdded: Joi.number().integer().min(0).required(),
  linesRemoved: Joi.number().integer().min(0).required(),
  pullRequest: Joi.object({
    number: Joi.number().integer().positive().required(),
    url: Joi.string().uri().required(),
    branch: Joi.string().required(),
  }).optional(),
  categories: Joi.object({
    bug: Joi.number().integer().min(0).required(),
    security: Joi.number().integer().min(0).required(),
    performance: Joi.number().integer().min(0).required(),
    maintainability: Joi.number().integer().min(0).required(),
  }).optional(),
});

// Schema for EventMetadata
const eventMetadataSchema = Joi.object({
  triggeredBy: Joi.string().min(1).required(),
  duration: Joi.number().integer().min(0).optional(),
  status: Joi.string().valid('success', 'failed', 'partial').required(),
  errorMessage: Joi.string().optional(),
  workflowRun: Joi.object({
    id: Joi.string().required(),
    url: Joi.string().uri().required(),
  }).optional(),
  fixiumVersion: Joi.string().optional(),
});

// Main AnalyticsEvent schema
const analyticsEventSchema = Joi.object({
  eventType: Joi.string().valid('review', 'updatedocs', 'analyzeimpact', 'implementfix').required(),
  timestamp: Joi.date().iso().optional(), // Optional, will be set by server if not provided
  github: githubContextSchema.required(),
  cost: costInfoSchema.required(),
  review: Joi.when('eventType', {
    is: 'review',
    then: reviewDetailsSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  documentation: Joi.when('eventType', {
    is: 'updatedocs',
    then: documentationDetailsSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  impact: Joi.when('eventType', {
    is: 'analyzeimpact',
    then: impactDetailsSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  implementfix: Joi.when('eventType', {
    is: 'implementfix',
    then: implementFixDetailsSchema.required(),
    otherwise: Joi.forbidden(),
  }),
  metadata: eventMetadataSchema.required(),
});

// Validation middleware
export const validateAnalyticsEvent = (
  req: Request,
  res: Response<ErrorResponse>,
  next: NextFunction
): void => {
  const { error, value } = analyticsEventSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));

    res.status(400).json({
      success: false,
      error: 'Validation error',
      details,
    });
    return;
  }

  // Replace request body with validated and sanitized value
  req.body = value;
  next();
};

export default {
  validateAnalyticsEvent,
};

// Made with Bob
