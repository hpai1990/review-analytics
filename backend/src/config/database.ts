import { MongoClient, Db, Collection, Document } from 'mongodb';
import { AnalyticsEventDocument } from '../types/analytics.types';
import logger from '../utils/logger';

class Database {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  async connect(uri: string, dbName: string): Promise<void> {
    try {
      this.client = new MongoClient(uri);
      await this.client.connect();
      this.db = this.client.db(dbName);
      
      // Create indexes
      await this.createIndexes();
      
      logger.info(`Connected to MongoDB database: ${dbName}`);
    } catch (error) {
      logger.error('Failed to connect to MongoDB:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      logger.info('Disconnected from MongoDB');
    }
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db;
  }

  getCollection<T extends Document = Document>(name: string): Collection<T> {
    return this.getDb().collection<T>(name);
  }

  // Collection getters
  get analyticsEvents(): Collection<AnalyticsEventDocument> {
    return this.getCollection<AnalyticsEventDocument>('analytics_events');
  }

  get repositories(): Collection<any> {
    return this.getCollection('repositories');
  }

  get reviewers(): Collection<any> {
    return this.getCollection('reviewers');
  }

  private async createIndexes(): Promise<void> {
    try {
      const analyticsEvents = this.analyticsEvents;

      // Create indexes for analytics_events collection
      await analyticsEvents.createIndex({ timestamp: -1 });
      await analyticsEvents.createIndex({ 'github.repository': 1, timestamp: -1 });
      await analyticsEvents.createIndex({ eventType: 1, timestamp: -1 });
      await analyticsEvents.createIndex({ 'github.type': 1, 'github.number': 1 });
      await analyticsEvents.createIndex({ 'metadata.triggeredBy': 1 });
      await analyticsEvents.createIndex({ eventId: 1 }, { unique: true });

      logger.info('Database indexes created successfully');
    } catch (error) {
      logger.error('Failed to create indexes:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this.db) {
        return false;
      }
      await this.db.admin().ping();
      return true;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const database = new Database();
export default database;

// Made with Bob
