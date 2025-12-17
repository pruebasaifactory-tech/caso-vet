const AnimalModel = require('../models/AnimalModel');
const FarmModel = require('../models/FarmModel');
const { validationResult } = require('express-validator');

/**
 * Animal Controller
 * Handles HTTP requests for animal operations
 */
class AnimalController {
  /**
   * Get all animals
   * GET /api/animals
   */
  async getAllAnimals(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const offset = parseInt(req.query.offset) || 0;
      
      const animals = await AnimalModel.findAll(limit, offset);
      
      res.status(200).json({
        success: true,
        data: animals,
        count: animals.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get animals with visit count
   * GET /api/animals/with-visits
   */
  async getAnimalsWithVisits(req, res, next) {
    try {
      const animals = await AnimalModel.getAnimalsWithVisitCount();
      
      res.status(200).json({
        success: true,
        data: animals,
        count: animals.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get animal by ID
   * GET /api/animals/:id
   */
  async getAnimalById(req, res, next) {
    try {
      const { id } = req.params;
      const animal = await AnimalModel.findById(id);
      
      if (!animal) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      res.status(200).json({
        success: true,
        data: animal
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get animals by farm
   * GET /api/animals/farm/:farmId
   */
  async getAnimalsByFarm(req, res, next) {
    try {
      const { farmId } = req.params;
      
      // Verificar que la finca existe
      const farmExists = await FarmModel.exists(farmId);
      if (!farmExists) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      const animals = await AnimalModel.findByFarmId(farmId);
      
      res.status(200).json({
        success: true,
        data: animals,
        count: animals.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new animal
   * POST /api/animals
   */
  async createAnimal(req, res, next) {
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

      const { earring_code, breed, birth_date, farm_id } = req.body;
      
      // Verificar que la finca existe
      const farmExists = await FarmModel.exists(farm_id);
      if (!farmExists) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      // Verificar que el código de arete no existe
      const codeExists = await AnimalModel.earringCodeExists(earring_code);
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: 'El código de arete ya existe'
        });
      }
      
      const newAnimal = await AnimalModel.create({
        earring_code,
        breed,
        birth_date,
        farm_id
      });
      
      res.status(201).json({
        success: true,
        message: 'Animal creado exitosamente',
        data: newAnimal
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update animal
   * PUT /api/animals/:id
   */
  async updateAnimal(req, res, next) {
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
      const { earring_code, breed, birth_date, farm_id } = req.body;
      
      // Verificar si existe
      const exists = await AnimalModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      // Verificar que la finca existe
      const farmExists = await FarmModel.exists(farm_id);
      if (!farmExists) {
        return res.status(404).json({
          success: false,
          message: 'Finca no encontrada'
        });
      }
      
      // Verificar que el código de arete no existe (excluyendo el actual)
      const codeExists = await AnimalModel.earringCodeExists(earring_code, id);
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: 'El código de arete ya existe'
        });
      }
      
      const updatedAnimal = await AnimalModel.update(id, {
        earring_code,
        breed,
        birth_date,
        farm_id
      });
      
      res.status(200).json({
        success: true,
        message: 'Animal actualizado exitosamente',
        data: updatedAnimal
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete animal
   * DELETE /api/animals/:id
   */
  async deleteAnimal(req, res, next) {
    try {
      const { id } = req.params;
      
      // Verificar si existe
      const exists = await AnimalModel.exists(id);
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: 'Animal no encontrado'
        });
      }
      
      await AnimalModel.delete(id);
      
      res.status(200).json({
        success: true,
        message: 'Animal eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search animals
   * GET /api/animals/search?q=term
   */
  async searchAnimals(req, res, next) {
    try {
      const { q } = req.query;
      
      if (!q || q.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Debe proporcionar un término de búsqueda'
        });
      }
      
      const animals = await AnimalModel.search(q);
      
      res.status(200).json({
        success: true,
        data: animals,
        count: animals.length
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get animal count by farm
   * GET /api/animals/stats/by-farm
   */
  async getCountByFarm(req, res, next) {
    try {
      const stats = await AnimalModel.getCountByFarm();
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AnimalController();


