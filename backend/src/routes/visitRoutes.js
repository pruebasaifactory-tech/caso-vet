const express = require('express');
const router = express.Router();
const visitController = require('../controllers/visitController');
const { body, param } = require('express-validator');

/**
 * Visit Routes
 * Defines all endpoints for veterinary visit operations
 */

// Validation middleware
const validateVisitId = [
  param('id').isInt({ min: 1 }).withMessage('ID debe ser un número entero positivo')
];

const validateAnimalId = [
  param('animalId').isInt({ min: 1 }).withMessage('Animal ID debe ser un número entero positivo')
];

const validateVisitData = [
  body('animal_id')
    .notEmpty().withMessage('El ID del animal es requerido')
    .isInt({ min: 1 }).withMessage('Animal ID debe ser un número entero positivo'),
  body('visit_date')
    .notEmpty().withMessage('La fecha de visita es requerida')
    .isDate().withMessage('Fecha de visita inválida'),
  body('observations')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Las observaciones no pueden exceder 5000 caracteres'),
  body('weight_kg')
    .optional()
    .isFloat({ min: 0, max: 9999.99 }).withMessage('El peso debe ser un número válido entre 0 y 9999.99'),
  body('health_status')
    .optional()
    .isIn(['excelente', 'bueno', 'regular', 'enfermo', 'critico'])
    .withMessage('Estado de salud inválido. Debe ser: excelente, bueno, regular, enfermo, o critico')
];

/**
 * @route   GET /api/visits
 * @desc    Get all visits
 * @access  Public
 */
router.get('/', visitController.getAllVisits);

/**
 * @route   GET /api/visits/recent
 * @desc    Get recent visits
 * @access  Public
 */
router.get('/recent', visitController.getRecentVisits);

/**
 * @route   GET /api/visits/stats/health-status
 * @desc    Get visit statistics by health status
 * @access  Public
 */
router.get('/stats/health-status', visitController.getStatsByHealthStatus);

/**
 * @route   GET /api/visits/stats/by-animal
 * @desc    Get visit count by animal
 * @access  Public
 */
router.get('/stats/by-animal', visitController.getCountByAnimal);

/**
 * @route   GET /api/visits/range
 * @desc    Get visits by date range
 * @access  Public
 * @query   start, end (YYYY-MM-DD)
 */
router.get('/range', visitController.getVisitsByDateRange);

/**
 * @route   GET /api/visits/animal/:animalId
 * @desc    Get visits by animal
 * @access  Public
 */
router.get('/animal/:animalId', validateAnimalId, visitController.getVisitsByAnimal);

/**
 * @route   GET /api/visits/animal/:animalId/weight-history
 * @desc    Get weight history for animal
 * @access  Public
 */
router.get('/animal/:animalId/weight-history', validateAnimalId, visitController.getWeightHistory);

/**
 * @route   GET /api/visits/:id
 * @desc    Get visit by ID
 * @access  Public
 */
router.get('/:id', validateVisitId, visitController.getVisitById);

/**
 * @route   POST /api/visits
 * @desc    Create new visit
 * @access  Public
 */
router.post('/', validateVisitData, visitController.createVisit);

/**
 * @route   PUT /api/visits/:id
 * @desc    Update visit
 * @access  Public
 */
router.put('/:id', validateVisitId, validateVisitData, visitController.updateVisit);

/**
 * @route   DELETE /api/visits/:id
 * @desc    Delete visit
 * @access  Public
 */
router.delete('/:id', validateVisitId, visitController.deleteVisit);

module.exports = router;


