const database = require('../config/database');

/**
 * Animal Model - Data access layer for animals
 * Handles all database operations related to animals
 */
class AnimalModel {
  /**
   * Get all animals with optional pagination
   * @param {number} limit - Maximum number of records to return
   * @param {number} offset - Number of records to skip
   * @returns {Promise<Array>} Array of animal objects
   */
  async findAll(limit = 100, offset = 0) {
    const query = `
      SELECT 
        a.id, 
        a.earring_code, 
        a.breed, 
        a.birth_date,
        a.farm_id,
        f.name as farm_name,
        f.location as farm_location,
        a.created_at
      FROM animals a
      LEFT JOIN farms f ON a.farm_id = f.id
      ORDER BY a.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await database.query(query, [limit, offset]);
    return result.rows;
  }

  /**
   * Get animal by ID
   * @param {number} id - Animal ID
   * @returns {Promise<Object|null>} Animal object or null if not found
   */
  async findById(id) {
    const query = `
      SELECT 
        a.id, 
        a.earring_code, 
        a.breed, 
        a.birth_date,
        a.farm_id,
        f.name as farm_name,
        f.location as farm_location,
        a.created_at
      FROM animals a
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE a.id = $1
    `;
    
    const result = await database.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Get animal by earring code
   * @param {string} earringCode - Earring code
   * @returns {Promise<Object|null>} Animal object or null if not found
   */
  async findByEarringCode(earringCode) {
    const query = `
      SELECT 
        a.id, 
        a.earring_code, 
        a.breed, 
        a.birth_date,
        a.farm_id,
        f.name as farm_name,
        a.created_at
      FROM animals a
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE a.earring_code = $1
    `;
    
    const result = await database.query(query, [earringCode]);
    return result.rows[0] || null;
  }

  /**
   * Get animals by farm ID
   * @param {number} farmId - Farm ID
   * @returns {Promise<Array>} Array of animals
   */
  async findByFarmId(farmId) {
    const query = `
      SELECT 
        id, 
        earring_code, 
        breed, 
        birth_date,
        farm_id,
        created_at
      FROM animals
      WHERE farm_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await database.query(query, [farmId]);
    return result.rows;
  }

  /**
   * Create a new animal
   * @param {Object} animalData - Animal data
   * @param {string} animalData.earring_code - Earring code
   * @param {string} animalData.breed - Breed
   * @param {string} animalData.birth_date - Birth date
   * @param {number} animalData.farm_id - Farm ID
   * @returns {Promise<Object>} Created animal object
   */
  async create(animalData) {
    const { earring_code, breed, birth_date, farm_id } = animalData;
    
    const query = `
      INSERT INTO animals (earring_code, breed, birth_date, farm_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, earring_code, breed, birth_date, farm_id, created_at
    `;
    
    const result = await database.query(query, [earring_code, breed, birth_date, farm_id]);
    return result.rows[0];
  }

  /**
   * Update an existing animal
   * @param {number} id - Animal ID
   * @param {Object} animalData - Updated animal data
   * @returns {Promise<Object|null>} Updated animal object or null if not found
   */
  async update(id, animalData) {
    const { earring_code, breed, birth_date, farm_id } = animalData;
    
    const query = `
      UPDATE animals
      SET earring_code = $1, breed = $2, birth_date = $3, farm_id = $4
      WHERE id = $5
      RETURNING id, earring_code, breed, birth_date, farm_id, created_at
    `;
    
    const result = await database.query(query, [earring_code, breed, birth_date, farm_id, id]);
    return result.rows[0] || null;
  }

  /**
   * Delete an animal
   * @param {number} id - Animal ID
   * @returns {Promise<boolean>} True if animal was deleted
   */
  async delete(id) {
    const query = 'DELETE FROM animals WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }

  /**
   * Get animals with visit count
   * @returns {Promise<Array>} Animals with visit counts
   */
  async getAnimalsWithVisitCount() {
    const query = `
      SELECT 
        a.id,
        a.earring_code,
        a.breed,
        a.birth_date,
        a.farm_id,
        f.name as farm_name,
        f.location as farm_location,
        COUNT(v.id) as visit_count,
        a.created_at
      FROM animals a
      LEFT JOIN farms f ON a.farm_id = f.id
      LEFT JOIN veterinary_visits v ON a.id = v.animal_id
      GROUP BY a.id, a.earring_code, a.breed, a.birth_date, a.farm_id, f.name, f.location, a.created_at
      ORDER BY a.created_at DESC
    `;
    
    const result = await database.query(query);
    return result.rows;
  }

  /**
   * Search animals by earring code or breed
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} Matching animals
   */
  async search(searchTerm) {
    const query = `
      SELECT 
        a.id,
        a.earring_code,
        a.breed,
        a.birth_date,
        a.farm_id,
        f.name as farm_name,
        a.created_at
      FROM animals a
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE a.earring_code ILIKE $1 OR a.breed ILIKE $1
      ORDER BY a.earring_code
    `;
    
    const result = await database.query(query, [`%${searchTerm}%`]);
    return result.rows;
  }

  /**
   * Check if animal exists
   * @param {number} id - Animal ID
   * @returns {Promise<boolean>} True if animal exists
   */
  async exists(id) {
    const query = 'SELECT 1 FROM animals WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }

  /**
   * Check if earring code exists
   * @param {string} earringCode - Earring code
   * @param {number} excludeId - ID to exclude from check (for updates)
   * @returns {Promise<boolean>} True if earring code exists
   */
  async earringCodeExists(earringCode, excludeId = null) {
    let query = 'SELECT 1 FROM animals WHERE earring_code = $1';
    const params = [earringCode];
    
    if (excludeId) {
      query += ' AND id != $2';
      params.push(excludeId);
    }
    
    const result = await database.query(query, params);
    return result.rowCount > 0;
  }

  /**
   * Get animal count by farm
   * @returns {Promise<Array>} Count of animals per farm
   */
  async getCountByFarm() {
    const query = `
      SELECT 
        f.id,
        f.name,
        COUNT(a.id) as animal_count
      FROM farms f
      LEFT JOIN animals a ON f.id = a.farm_id
      GROUP BY f.id, f.name
      ORDER BY animal_count DESC
    `;
    
    const result = await database.query(query);
    return result.rows;
  }
}

module.exports = new AnimalModel();


