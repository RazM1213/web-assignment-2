import { Connection } from 'mongoose';

export default abstract class IDatabase {
  /**
   * Connect to the database
   * @returns {Promise<void>}
   */
  abstract connect(): Promise<void>;

  /**
   * Disconnect from the database
   * @returns {Promise<void>}
   */
  abstract disconnect(): Promise<void>;

  /**
   * Get the database connection instance
   * @returns {Connection | null}
   */
  abstract getConnection(): Connection | null;

  /**
   * Check if database is connected
   * @returns {boolean}
   */
  abstract isConnected(): boolean;
}

