const database = require('../config/database');

/**
 * Visit Model - Data access layer for veterinary visits
 * Handles all database operations related to veterinary visits
 */
class VisitModel {
  /**
   * Get all visits with optional pagination
   * @param {number} limit - Maximum number of records to return
   * @param {number} offset - Number of records to skip
   * @returns {Promise<Array>} Array of visit objects
   */
  async findAll(limit = 100, offset = 0) {
    const query = `
      SELECT 
        v.id,
        v.animal_id,
        v.visit_date,
        v.observations,
        v.weight_kg,
        v.health_status,
        a.earring_code,
        a.breed,
        f.name as farm_name,
        v.created_at
      FROM veterinary_visits v
      INNER JOIN animals a ON v.animal_id = a.id
      LEFT JOIN farms f ON a.farm_id = f.id
      ORDER BY v.visit_date DESC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await database.query(query, [limit, offset]);
    return result.rows;
  }

  /**
   * Get visit by ID
   * @param {number} id - Visit ID
   * @returns {Promise<Object|null>} Visit object or null if not found
   */
  async findById(id) {
    const query = `
      SELECT 
        v.id,
        v.animal_id,
        v.visit_date,
        v.observations,
        v.weight_kg,
        v.health_status,
        a.earring_code,
        a.breed,
        f.name as farm_name,
        f.location as farm_location,
        v.created_at
      FROM veterinary_visits v
      INNER JOIN animals a ON v.animal_id = a.id
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE v.id = $1
    `;
    
    const result = await database.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Get visits by animal ID
   * @param {number} animalId - Animal ID
   * @returns {Promise<Array>} Array of visits
   */
  async findByAnimalId(animalId) {
    const query = `
      SELECT 
        id,
        animal_id,
        visit_date,
        observations,
        weight_kg,
        health_status,
        created_at
      FROM veterinary_visits
      WHERE animal_id = $1
      ORDER BY visit_date DESC
    `;
    
    const result = await database.query(query, [animalId]);
    return result.rows;
  }

  /**
   * Get visits by date range
   * @param {string} startDate - Start date
   * @param {string} endDate - End date
   * @returns {Promise<Array>} Array of visits
   */
  async findByDateRange(startDate, endDate) {
    const query = `
      SELECT 
        v.id,
        v.animal_id,
        v.visit_date,
        v.observations,
        v.weight_kg,
        v.health_status,
        a.earring_code,
        a.breed,
        f.name as farm_name,
        v.created_at
      FROM veterinary_visits v
      INNER JOIN animals a ON v.animal_id = a.id
      LEFT JOIN farms f ON a.farm_id = f.id
      WHERE v.visit_date BETWEEN $1 AND $2
      ORDER BY v.visit_date DESC
    `;
    
    const result = await database.query(query, [startDate, endDate]);
    return result.rows;
  }

  /**
   * Create a new veterinary visit
   * @param {Object} visitData - Visit data
   * @param {number} visitData.animal_id - Animal ID
   * @param {string} visitData.visit_date - Visit date
   * @param {string} visitData.observations - Observations
   * @param {number} visitData.weight_kg - Weight in kg
   * @param {string} visitData.health_status - Health status
   * @returns {Promise<Object>} Created visit object
   */
  async create(visitData) {
    const { animal_id, visit_date, observations, weight_kg, health_status } = visitData;
    
    const query = `
      INSERT INTO veterinary_visits (animal_id, visit_date, observations, weight_kg, health_status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, animal_id, visit_date, observations, weight_kg, health_status, created_at
    `;
    
    const result = await database.query(query, [
      animal_id,
      visit_date,
      observations,
      weight_kg,
      health_status
    ]);
    return result.rows[0];
  }

  /**
   * Update an existing visit
   * @param {number} id - Visit ID
   * @param {Object} visitData - Updated visit data
   * @returns {Promise<Object|null>} Updated visit object or null if not found
   */
  async update(id, visitData) {
    const { animal_id, visit_date, observations, weight_kg, health_status } = visitData;
    
    const query = `
      UPDATE veterinary_visits
      SET animal_id = $1, visit_date = $2, observations = $3, weight_kg = $4, health_status = $5
      WHERE id = $6
      RETURNING id, animal_id, visit_date, observations, weight_kg, health_status, created_at
    `;
    
    const result = await database.query(query, [
      animal_id,
      visit_date,
      observations,
      weight_kg,
      health_status,
      id
    ]);
    return result.rows[0] || null;
  }

  /**
   * Delete a visit
   * @param {number} id - Visit ID
   * @returns {Promise<boolean>} True if visit was deleted
   */
  async delete(id) {
    const query = 'DELETE FROM veterinary_visits WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }

  /**
   * Get visit statistics by health status
   * @returns {Promise<Array>} Statistics by health status
   */
  async getStatsByHealthStatus() {
    const query = `
      SELECT 
        health_status,
        COUNT(*) as count,
        AVG(weight_kg) as avg_weight
      FROM veterinary_visits
      WHERE health_status IS NOT NULL
      GROUP BY health_status
      ORDER BY count DESC
    `;
    
    const result = await database.query(query);
    return result.rows;
  }

  /**
   * Get recent visits
   * @param {number} limit - Number of recent visits
   * @returns {Promise<Array>} Recent visits
   */
  async getRecent(limit = 10) {
    const query = `
      SELECT 
        v.id,
        v.animal_id,
        v.visit_date,
        v.observations,
        v.weight_kg,
        v.health_status,
        a.earring_code,
        a.breed,
        f.name as farm_name,
        v.created_at
      FROM veterinary_visits v
      INNER JOIN animals a ON v.animal_id = a.id
      LEFT JOIN farms f ON a.farm_id = f.id
      ORDER BY v.visit_date DESC
      LIMIT $1
    `;
    
    const result = await database.query(query, [limit]);
    return result.rows;
  }

  /**
   * Get weight history for an animal
   * @param {number} animalId - Animal ID
   * @returns {Promise<Array>} Weight history
   */
  async getWeightHistory(animalId) {
    const query = `
      SELECT 
        visit_date,
        weight_kg
      FROM veterinary_visits
      WHERE animal_id = $1 AND weight_kg IS NOT NULL
      ORDER BY visit_date ASC
    `;
    
    const result = await database.query(query, [animalId]);
    return result.rows;
  }

  /**
   * Get visit count by animal
   * @returns {Promise<Array>} Visit count per animal
   */
  async getCountByAnimal() {
    const query = `
      SELECT 
        a.id,
        a.earring_code,
        a.breed,
        COUNT(v.id) as visit_count
      FROM animals a
      LEFT JOIN veterinary_visits v ON a.id = v.animal_id
      GROUP BY a.id, a.earring_code, a.breed
      ORDER BY visit_count DESC
    `;
    
    const result = await database.query(query);
    return result.rows;
  }

  /**
   * Check if visit exists
   * @param {number} id - Visit ID
   * @returns {Promise<boolean>} True if visit exists
   */
  async exists(id) {
    const query = 'SELECT 1 FROM veterinary_visits WHERE id = $1';
    const result = await database.query(query, [id]);
    return result.rowCount > 0;
  }
}

module.exports = new VisitModel();


