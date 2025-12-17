const FarmModel = require('../models/FarmModel');
const { validationResult } = require('express-validator');

/**
 * Farm Controller
 * Handles HTTP requests for farm operations
 */
class FarmController {
  /**
   * Get all farms
   * GET /api/farms
   */
  async getAllFarms(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const offset = parseInt(req.query.offset) || 0;
      
      const farms = await FarmModel.findAll(limit, offset);
      
      res.status(200).json({
        success: true,
        data: farms,
        count: farms.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get farms with animal count
   * GET /api/farms/with-animals
   */
  async getFarmsWithAnimals(req, res, next) {
    try {
      const farms = await FarmModel.getFarmsWithAnimalCount();
      
      res.status(200).json({
        success: true,
        data: farms,
        count: farms.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get farm by ID
   * GET /api/farms/:id
   */
  async getFarmById(req, res, next) {
    try {
      const { id } = req.params;
      const farm = await FarmModel.findById(id);
      
      if (!farm) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      res.status(200).json({
        success: true,
        data: farm
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new farm
   * POST /api/farms
   */
  async createFarm(req, res, next) {
    try {
      // Validar errores
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Errores de validación',
          errors: errors.array()
        });
      }

      const { name, location } = req.body;
      
      const newFarm = await FarmModel.create({ name, location });
      
      res.status(201).json({
        success: true,
        message: 'Finca creada exitosamente',
        data: newFarm
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update farm
   * PUT /api/farms/:id
   */
  async updateFarm(req, res, next) {
    try {
      // Validar errores
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Errores de validación',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { name, location } = req.body;
      
      // Verificar si existe
      const exists = await FarmModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      const updatedFarm = await FarmModel.update(id, { name, location });
      
      res.status(200).json({
        success: true,
        message: 'Finca actualizada exitosamente',
        data: updatedFarm
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete farm
   * DELETE /api/farms/:id
   */
  async deleteFarm(req, res, next) {
    try {
      const { id } = req.params;
      
      // Verificar si existe
      const exists = await FarmModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      await FarmModel.delete(id);
      
      res.status(200).json({
        success: true,
        message: 'Finca eliminada exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search farms
   * GET /api/farms/search?q=term
   */
  async searchFarms(req, res, next) {
    try {
      const { q } = req.query;
      
      if (!q || q.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Debe proporcionar un término de búsqueda'
        });
      }
      
      const farms = await FarmModel.search(q);
      
      res.status(200).json({
        success: true,
        data: farms,
        count: farms.length
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FarmController();


