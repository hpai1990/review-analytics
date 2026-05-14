import { Request, Response, NextFunction } from 'express';
import { ErrorResponse } from '../types/analytics.types';
import logger from '../utils/logger';

/**
 * API Key authentication middleware
 */
export const authenticateApiKey = (
  req: Request,
  res: Response<ErrorResponse>,
  next: NextFunction
): void => {
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    logger.error('API_KEY not configured in environment');
    res.status(500).json({
      success: false,
      error: 'Server configuration error',
      message: 'API authentication not configured',
    });
    return;
  }

  // Get API key from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Missing Authorization header',
    });
    return;
  }

  // Expected format: "Bearer <api_key>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid Authorization header format. Expected: Bearer <api_key>',
    });
    return;
  }

  const providedKey = parts[1];

  if (providedKey !== apiKey) {
    logger.warn('Invalid API key attempt', {
      ip: req.ip,
      path: req.path,
    });
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid API key',
    });
    return;
  }

  // Authentication successful
  next();
};

export default {
  authenticateApiKey,
};

// Made with Bob
