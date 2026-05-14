import { v4 as uuidv4 } from 'uuid';
import database from '../config/database';
import {
  AnalyticsEvent,
  AnalyticsEventDocument,
  EventCreatedResponse,
} from '../types/analytics.types';
import logger from '../utils/logger';

export class AnalyticsService {
  /**
   * Create a new analytics event
   */
  async createEvent(eventData: Partial<AnalyticsEvent>): Promise<EventCreatedResponse> {
    try {
      // Generate event ID if not provided
      const eventId = eventData.eventId || uuidv4();
      
      // Set timestamp if not provided
      const timestamp = eventData.timestamp || new Date();

      // Create complete event document
      const event: AnalyticsEventDocument = {
        ...eventData,
        eventId,
        timestamp,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as AnalyticsEventDocument;

      // Insert into database
      await database.analyticsEvents.insertOne(event);

      logger.info('Analytics event created', {
        eventId,
        eventType: event.eventType,
        repository: event.github.repository,
      });

      return {
        success: true,
        eventId,
        message: 'Analytics event recorded successfully',
        timestamp: event.createdAt!,
      };
    } catch (error) {
      logger.error('Failed to create analytics event:', error);
      throw error;
    }
  }

  /**
   * Get events with filtering and pagination
   */
  async getEvents(options: {
    startDate?: Date;
    endDate?: Date;
    repository?: string;
    eventType?: string;
    limit?: number;
    offset?: number;
  }): Promise<AnalyticsEventDocument[]> {
    try {
      const {
        startDate,
        endDate,
        repository,
        eventType,
        limit = 50,
        offset = 0,
      } = options;

      // Build query
      const query: any = {};

      if (startDate || endDate) {
        query.timestamp = {};
        if (startDate) query.timestamp.$gte = startDate;
        if (endDate) query.timestamp.$lte = endDate;
      }

      if (repository) {
        query['github.repository'] = repository;
      }

      if (eventType) {
        query.eventType = eventType;
      }

      // Execute query
      const events = await database.analyticsEvents
        .find(query)
        .sort({ timestamp: -1 })
        .skip(offset)
        .limit(limit)
        .toArray();

      return events;
    } catch (error) {
      logger.error('Failed to get events:', error);
      throw error;
    }
  }

  /**
   * Get event by ID
   */
  async getEventById(eventId: string): Promise<AnalyticsEventDocument | null> {
    try {
      const event = await database.analyticsEvents.findOne({ eventId });
      return event;
    } catch (error) {
      logger.error('Failed to get event by ID:', error);
      throw error;
    }
  }

  /**
   * Get total count of events
   */
  async getEventCount(options: {
    startDate?: Date;
    endDate?: Date;
    repository?: string;
    eventType?: string;
  }): Promise<number> {
    try {
      const { startDate, endDate, repository, eventType } = options;

      // Build query
      const query: any = {};

      if (startDate || endDate) {
        query.timestamp = {};
        if (startDate) query.timestamp.$gte = startDate;
        if (endDate) query.timestamp.$lte = endDate;
      }

      if (repository) {
        query['github.repository'] = repository;
      }

      if (eventType) {
        query.eventType = eventType;
      }

      const count = await database.analyticsEvents.countDocuments(query);
      return count;
    } catch (error) {
      logger.error('Failed to get event count:', error);
      throw error;
    }
  }

  /**
   * Delete event by ID (for testing/admin purposes)
   */
  async deleteEvent(eventId: string): Promise<boolean> {
    try {
      const result = await database.analyticsEvents.deleteOne({ eventId });
      return result.deletedCount === 1;
    } catch (error) {
      logger.error('Failed to delete event:', error);
      throw error;
    }
  }
}

export default new AnalyticsService();

// Made with Bob
