const database = require('../config/database');

/**
 * Farm Model - Data access layer for farms
 * Handles all database operations related to farms
 */
class FarmModel {
  /**
   * Get all farms with optional pagination
   * @param {number} limit - Maximum number of records to return
   * @param {number} offset - Number of records to skip
   * @returns {Promise<Array>} Array of farm objects
   */
  async findAll(limit = 100, offset = 0) {
    const query = `
      SELECT id, name, location, created_at
      FROM farms
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await database.query(query, [limit, offset]);
    return result.rows;
  }

  /**
   * Get farm by ID
   * @param {number} id - Farm ID
   * @returns {Promise<Object|null>} Farm object or null if not found
   */
  async findById(id) {
    const query = `
      SELECT id, name, location, created_at
      FROM farms
      WHERE id = $1
    `;
    
    const result = await database.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Create a new farm
   * @param {Object} farmData - Farm data
   * @param {string} farmData.name - Farm name
   * @param {string} farmData.location - Farm location
   * @returns {Promise<Object>} Created farm object
   */
  async create(farmData) {
    const { name, location } = farmData;
    
    const query = `
      INSERT INTO farms (name, location)
      VALUES ($1, $2)
      RETURNING id, name, location, created_at
    `;
    
    const result = await database.query(query, [name, location]);
    return result.rows[0];
  }

  /**
   * Update an existing farm
   * @param {number} id - Farm ID
   * @param {Object} farmData - Updated farm data
   * @returns {Promise<Object|null>} Updated farm object or null if not found
   */
  async update(id, farmData) {
    const { name, location } = farmData;
    
    const query = `
      UPDATE farms
      SET name = $1, location = $2
      WHERE id = $3
      RETURNING id, name, location, created_at
    `;
    
    const result = await database.query(query, [name, location, id]);
    return result.rows[0] || null;
  }

  /**
   * Delete a farm
   * @param {number} id - Farm ID
   * @returns {Promise<boolean>} True if farm was deleted
   */
  async delete(id) {
    const query = 'DELETE FROM farms WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }

  /**
   * Get farms with animal count
   * @returns {Promise<Array>} Farms with animal counts
   */
  async getFarmsWithAnimalCount() {
    const query = `
      SELECT 
        f.id,
        f.name,
        f.location,
        f.created_at,
        COUNT(a.id) as animal_count
      FROM farms f
      LEFT JOIN animals a ON f.id = a.farm_id
      GROUP BY f.id, f.name, f.location, f.created_at
      ORDER BY f.created_at DESC
    `;
    
    const result = await database.query(query);
    return result.rows;
  }

  /**
   * Search farms by name or location
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} Matching farms
   */
  async search(searchTerm) {
    const query = `
      SELECT id, name, location, created_at
      FROM farms
      WHERE name ILIKE $1 OR location ILIKE $1
      ORDER BY name
    `;
    
    const result = await database.query(query, [`%${searchTerm}%`]);
    return result.rows;
  }

  /**
   * Check if farm exists
   * @param {number} id - Farm ID
   * @returns {Promise<boolean>} True if farm exists
   */
  async exists(id) {
    const query = 'SELECT 1 FROM farms WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }
}

module.exports = new FarmModel();