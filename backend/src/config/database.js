const { Pool } = require('pg');
require('dotenv').config();

/**
 * Database configuration and connection pool for PostgreSQL
 * Uses connection pooling for better performance
 */
class Database {
  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'bovitrack',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 20, // Maximum number of clients in the pool
      idleTimeoutMillis: 30000, // How long a client is allowed to remain idle before being closed
      connectionTimeoutMillis: 2000, // How long to wait for a connection
    });

    // Test connection on initialization
    this.testConnection();
  }

  /**
   * Test database connection
   * @returns {Promise<boolean>} True if connection successful
   */
  async testConnection() {
    try {
      const client = await this.pool.connect();
      console.log('✅ Database connection established successfully');
      
      // Release client back to pool
      client.release();
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      console.error('Please check your database configuration in .env file');
      console.error('Expected configuration:');
      console.error('DB_HOST=', process.env.DB_HOST || 'localhost');
      console.error('DB_PORT=', process.env.DB_PORT || 5432);
      console.error('DB_NAME=', process.env.DB_NAME || 'bovitrack');
      console.error('DB_USER=', process.env.DB_USER || 'postgres');
      console.error('DB_PASSWORD=', process.env.DB_PASSWORD || 'postgres');
      
      // Don't crash the app, but log the error
      return false;
    }
  }

  /**
   * Execute a query with parameters
   * @param {string} text - SQL query text
   * @param {Array} params - Query parameters
   * @returns {Promise<Object>} Query result
   */
  async query(text, params = []) {
    const start = Date.now();
    
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      
      // Log slow queries (optional, for debugging)
      if (duration > 1000) {
        console.warn(`Slow query detected (${duration}ms):`, text);
      }
      
      return result;
    } catch (error) {
      console.error('Database query error:', error.message);
      console.error('Query:', text);
      console.error('Parameters:', params);
      
      // Re-throw with more context
      const dbError = new Error(`Database error: ${error.message}`);
      dbError.originalError = error;
      dbError.query = text;
      dbError.params = params;
      throw dbError;
    }
  }

  /**
   * Get a client from the pool for transactions
   * @returns {Promise<Object>} PostgreSQL client
   */
  async getClient() {
    return await this.pool.connect();
  }

  /**
   * Execute a transaction
   * @param {Function} callback - Async function that receives a client
   * @returns {Promise<*>} Result of the callback
   */
  async transaction(callback) {
    const client = await this.getClient();
    
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Close all connections in the pool
   */
  async close() {
    await this.pool.end();
    console.log('Database connections closed');
  }
}

// Create singleton instance
const database = new Database();

module.exports = database;