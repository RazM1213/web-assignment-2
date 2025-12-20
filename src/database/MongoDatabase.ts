import mongoose, { Connection } from 'mongoose';
import IDatabase from './IDatabase.js';

class MongoDatabase extends IDatabase {
  private connection: Connection | null = null;
  private mongooseInstance: typeof mongoose = mongoose;

  /**
   * Connect to MongoDB
   * @returns {Promise<void>}
   */
  async connect(): Promise<void> {
    try {
      const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/postsdb';
      
      await this.mongooseInstance.connect(MONGO_URI);
      this.connection = this.mongooseInstance.connection;

      console.log('MongoDB connected successfully');
      console.log(`Database: ${this.mongooseInstance.connection.name}`);
    } catch (error) {
      console.error('MongoDB connection error:', error);
      throw error;
    }
  }

  /**
   * Disconnect from MongoDB
   * @returns {Promise<void>}
   */
  async disconnect(): Promise<void> {
    try {
      await this.mongooseInstance.disconnect();
      this.connection = null;
      console.log('MongoDB disconnected successfully');
    } catch (error) {
      console.error('MongoDB disconnection error:', error);
      throw error;
    }
  }

  /**
   * Get the Mongoose connection instance
   * @returns {Connection | null}
   */
  getConnection(): Connection | null {
    return this.connection;
  }

  /**
   * Check if MongoDB is connected
   * @returns {boolean}
   */
  isConnected(): boolean {
    return this.mongooseInstance.connection.readyState === 1;
  }

  /**
   * Get Mongoose instance (for model creation)
   * @returns {typeof mongoose}
   */
  getMongoose(): typeof mongoose {
    return this.mongooseInstance;
  }
}

export default new MongoDatabase();

