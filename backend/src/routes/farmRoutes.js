const express = require('express');
const router = express.Router();
const farmController = require('../controllers/farmController');
const { body, param } = require('express-validator');

/**
 * Farm Routes
 * Defines all endpoints for farm operations
 */

// Validation middleware
const validateFarmId = [
  param('id').isInt({ min: 1 }).withMessage('ID debe ser un número entero positivo')
];

const validateFarmData = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 255 }).withMessage('El nombre debe tener entre 2 y 255 caracteres'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('La ubicación no puede exceder 500 caracteres')
];

/**
 * @route   GET /api/farms
 * @desc    Get all farms
 * @access  Public
 */
router.get('/', farmController.getAllFarms);

/**
 * @route   GET /api/farms/with-animals
 * @desc    Get all farms with animal count
 * @access  Public
 */
router.get('/with-animals', farmController.getFarmsWithAnimals);

/**
 * @route   GET /api/farms/search
 * @desc    Search farms by name or location
 * @access  Public
 */
router.get('/search', farmController.searchFarms);

/**
 * @route   GET /api/farms/:id
 * @desc    Get farm by ID
 * @access  Public
 */
router.get('/:id', validateFarmId, farmController.getFarmById);

/**
 * @route   POST /api/farms
 * @desc    Create new farm
 * @access  Public
 */
router.post('/', validateFarmData, farmController.createFarm);

/**
 * @route   PUT /api/farms/:id
 * @desc    Update farm
 * @access  Public
 */
router.put('/:id', validateFarmId, validateFarmData, farmController.updateFarm);

/**
 * @route   DELETE /api/farms/:id
 * @desc    Delete farm
 * @access  Public
 */
router.delete('/:id', validateFarmId, farmController.deleteFarm);

module.exports = router;


