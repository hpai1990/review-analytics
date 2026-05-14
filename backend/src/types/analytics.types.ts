/**
 * Type definitions for Analytics Events
 */

export type EventType = 'review' | 'updatedocs' | 'analyzeimpact' | 'implementfix';
export type GitHubType = 'pr' | 'issue';
export type EventStatus = 'success' | 'failed' | 'partial';
export type RiskLevel = 'low' | 'medium' | 'medium-high' | 'high';
export type TestCoverageStatus = 'good' | 'partial' | 'missing' | 'none';
export type ClassificationType = 'major' | 'minor';
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface GitHubContext {
  type: GitHubType;
  number: number;
  title: string;
  url: string;
  repository: string;
  author: string;
  branch?: string;
  labels?: string[];
  baseBranch?: string;
}

export interface CostInfo {
  coinsUsed: number;
  dollarsUsed: number;
  operation: string;
}

export interface FindingsByType {
  bug: number;
  security: number;
  maintainability: number;
  performance: number;
}

export interface ReviewFilters {
  severity?: string[];
  type?: string[];
  files?: string[];
}

export interface ReviewDetails {
  totalFindings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  filesReviewed: number;
  linesReviewed: number;
  findingsByType?: FindingsByType;
  filters?: ReviewFilters;
}

export interface Classification {
  type: ClassificationType;
  confidence: ConfidenceLevel;
  reasoning: string;
}

export interface DocumentationDetails {
  classification: Classification;
  filesAnalyzed: number;
  suggestionsCount: number;
  highPriority: number;
  mediumPriority: number;
  lowPriority: number;
  affectedFiles?: string[];
  forced: boolean;
}

export interface TestCoverage {
  status: TestCoverageStatus;
  filesFound: number;
  needsUpdate: number;
}

export interface APIEndpoints {
  total: number;
  new: number;
  modified: number;
  breaking: number;
}

export interface DatabaseChanges {
  tablesAffected: number;
  schemaChanges: number;
}

export interface ImpactDetails {
  riskScore: number;
  riskLevel: RiskLevel;
  directDependencies: number;
  downstreamImpact: number;
  testCoverage: TestCoverage;
  apiEndpoints: APIEndpoints;
  databaseChanges: DatabaseChanges;
  recommendationsCount: number;
  highPriorityRecommendations: number;
  affectedComponents?: string[];
}

export interface PullRequest {
  number: number;
  url: string;
  branch: string;
}

export interface FixCategories {
  bug: number;
  security: number;
  performance: number;
  maintainability: number;
}

export interface ImplementFixDetails {
  issueNumber: number;
  fixesApplied: number;
  filesModified: number;
  linesAdded: number;
  linesRemoved: number;
  pullRequest?: PullRequest;
  categories?: FixCategories;
}

export interface WorkflowRun {
  id: string;
  url: string;
}

export interface EventMetadata {
  triggeredBy: string;
  duration?: number;
  status: EventStatus;
  errorMessage?: string;
  workflowRun?: WorkflowRun;
  fixiumVersion?: string;
}

export interface AnalyticsEvent {
  eventId: string;
  eventType: EventType;
  timestamp: Date;
  github: GitHubContext;
  cost: CostInfo;
  review?: ReviewDetails;
  documentation?: DocumentationDetails;
  impact?: ImpactDetails;
  implementfix?: ImplementFixDetails;
  metadata: EventMetadata;
}

// Database document interface (includes MongoDB fields)
export interface AnalyticsEventDocument extends AnalyticsEvent {
  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface EventCreatedResponse {
  success: true;
  eventId: string;
  message: string;
  timestamp: Date;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  details?: ValidationError[];
  message?: string;
}

// Made with Bob
