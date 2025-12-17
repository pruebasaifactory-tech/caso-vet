const express = require('express');
const router = express.Router();
const animalController = require('../controllers/animalController');
const { body, param } = require('express-validator');

/**
 * Animal Routes
 * Defines all endpoints for animal operations
 */

// Validation middleware
const validateAnimalId = [
  param('id').isInt({ min: 1 }).withMessage('ID debe ser un número entero positivo')
];

const validateFarmId = [
  param('farmId').isInt({ min: 1 }).withMessage('Farm ID debe ser un número entero positivo')
];

const validateAnimalData = [
  body('earring_code')
    .trim()
    .notEmpty().withMessage('El código de arete es requerido')
    .isLength({ min: 1, max: 50 }).withMessage('El código debe tener entre 1 y 50 caracteres'),
  body('breed')
    .trim()
    .notEmpty().withMessage('La raza es requerida')
    .isLength({ min: 2, max: 100 }).withMessage('La raza debe tener entre 2 y 100 caracteres'),
  body('birth_date')
    .notEmpty().withMessage('La fecha de nacimiento es requerida')
    .isDate().withMessage('Fecha de nacimiento inválida')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      if (birthDate > today) {
        throw new Error('La fecha de nacimiento no puede ser futura');
      }
      return true;
    }),
  body('farm_id')
    .notEmpty().withMessage('El ID de la finca es requerido')
    .isInt({ min: 1 }).withMessage('Farm ID debe ser un número entero positivo')
];

/**
 * @route   GET /api/animals
 * @desc    Get all animals
 * @access  Public
 */
router.get('/', animalController.getAllAnimals);

/**
 * @route   GET /api/animals/with-visits
 * @desc    Get all animals with visit count
 * @access  Public
 */
router.get('/with-visits', animalController.getAnimalsWithVisits);

/**
 * @route   GET /api/animals/search
 * @desc    Search animals by earring code or breed
 * @access  Public
 */
router.get('/search', animalController.searchAnimals);

/**
 * @route   GET /api/animals/stats/by-farm
 * @desc    Get animal count by farm
 * @access  Public
 */
router.get('/stats/by-farm', animalController.getCountByFarm);

/**
 * @route   GET /api/animals/farm/:farmId
 * @desc    Get animals by farm
 * @access  Public
 */
router.get('/farm/:farmId', validateFarmId, animalController.getAnimalsByFarm);

/**
 * @route   GET /api/animals/:id
 * @desc    Get animal by ID
 * @access  Public
 */
router.get('/:id', validateAnimalId, animalController.getAnimalById);

/**
 * @route   POST /api/animals
 * @desc    Create new animal
 * @access  Public
 */
router.post('/', validateAnimalData, animalController.createAnimal);

/**
 * @route   PUT /api/animals/:id
 * @desc    Update animal
 * @access  Public
 */
router.put('/:id', validateAnimalId, validateAnimalData, animalController.updateAnimal);

/**
 * @route   DELETE /api/animals/:id
 * @desc    Delete animal
 * @access  Public
 */
router.delete('/:id', validateAnimalId, animalController.deleteAnimal);

module.exports = router;


