const VisitModel = require('../models/VisitModel');
const AnimalModel = require('../models/AnimalModel');
const { validationResult } = require('express-validator');

/**
 * Visit Controller
 * Handles HTTP requests for veterinary visit operations
 */
class VisitController {
  /**
   * Get all visits
   * GET /api/visits
   */
  async getAllVisits(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const offset = parseInt(req.query.offset) || 0;
      
      const visits = await VisitModel.findAll(limit, offset);
      
      res.status(200).json({
        success: true,
        data: visits,
        count: visits.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get recent visits
   * GET /api/visits/recent
   */
  async getRecentVisits(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const visits = await VisitModel.getRecent(limit);
      
      res.status(200).json({
        success: true,
        data: visits,
        count: visits.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get visit by ID
   * GET /api/visits/:id
   */
  async getVisitById(req, res, next) {
    try {
      const { id } = req.params;
      const visit = await VisitModel.findById(id);
      
      if (!visit) {
        return res.status(404).json({
          success: false,
          message: 'Visita no encontrada'
        });
      }
      
      res.status(200).json({
        success: true,
        data: visit
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get visits by animal
   * GET /api/visits/animal/:animalId
   */
  async getVisitsByAnimal(req, res, next) {
    try {
      const { animalId } = req.params;
      
      // Verificar que el animal existe
      const animalExists = await AnimalModel.exists(animalId);
      if (!animalExists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      const visits = await VisitModel.findByAnimalId(animalId);
      
      res.status(200).json({
        success: true,
        data: visits,
        count: visits.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get visits by date range
   * GET /api/visits/range?start=YYYY-MM-DD&end=YYYY-MM-DD
   */
  async getVisitsByDateRange(req, res, next) {
    try {
      const { start, end } = req.query;
      
      if (!start || !end) {
        return res.status(400).json({
          success: false,
          message: 'Debe proporcionar fechas de inicio y fin'
        });
      }
      
      const visits = await VisitModel.findByDateRange(start, end);
      
      res.status(200).json({
        success: true,
        data: visits,
        count: visits.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new visit
   * POST /api/visits
   */
  async createVisit(req, res, next) {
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

      const { animal_id, visit_date, observations, weight_kg, health_status } = req.body;
      
      // Verificar que el animal existe
      const animalExists = await AnimalModel.exists(animal_id);
      if (!animalExists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      const newVisit = await VisitModel.create({
        animal_id,
        visit_date,
        observations,
        weight_kg,
        health_status
      });
      
      res.status(201).json({
        success: true,
        message: 'Visita creada exitosamente',
        data: newVisit
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update visit
   * PUT /api/visits/:id
   */
  async updateVisit(req, res, next) {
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
      const { animal_id, visit_date, observations, weight_kg, health_status } = req.body;
      
      // Verificar si existe
      const exists = await VisitModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Visita no encontrada'
        });
      }
      
      // Verificar que el animal existe
      const animalExists = await AnimalModel.exists(animal_id);
      if (!animalExists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      const updatedVisit = await VisitModel.update(id, {
        animal_id,
        visit_date,
        observations,
        weight_kg,
        health_status
      });
      
      res.status(200).json({
        success: true,
        message: 'Visita actualizada exitosamente',
        data: updatedVisit
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete visit
   * DELETE /api/visits/:id
   */
  async deleteVisit(req, res, next) {
    try {
      const { id } = req.params;
      
      // Verificar si existe
      const exists = await VisitModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Visita no encontrada'
        });
      }
      
      await VisitModel.delete(id);
      
      res.status(200).json({
        success: true,
        message: 'Visita eliminada exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get visit statistics by health status
   * GET /api/visits/stats/health-status
   */
  async getStatsByHealthStatus(req, res, next) {
    try {
      const stats = await VisitModel.getStatsByHealthStatus();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get weight history for animal
   * GET /api/visits/animal/:animalId/weight-history
   */
  async getWeightHistory(req, res, next) {
    try {
      const { animalId } = req.params;
      
      // Verificar que el animal existe
      const animalExists = await AnimalModel.exists(animalId);
      if (!animalExists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      const history = await VisitModel.getWeightHistory(animalId);
      
      res.status(200).json({
        success: true,
        data: history,
        count: history.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get visit count by animal
   * GET /api/visits/stats/by-animal
   */
  async getCountByAnimal(req, res, next) {
    try {
      const stats = await VisitModel.getCountByAnimal();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new VisitController();


