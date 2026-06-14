import { body, param, query } from 'express-validator';

export const createHarvestValidator = [
  body('cropType')
    .trim()
    .notEmpty()
    .withMessage('Crop type is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Crop type must be between 2 and 100 characters'),
  body('harvestDate')
    .notEmpty()
    .withMessage('Harvest date is required')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('quantity')
    .isFloat({ min: 0.01 })
    .withMessage('Quantity must be a positive number'),
  body('unit')
    .trim()
    .notEmpty()
    .withMessage('Unit is required')
    .isIn(['kg', 'ton', 'lb', 'bushel', 'quintal'])
    .withMessage('Invalid unit. Must be kg, ton, lb, bushel, or quintal'),
  body('fieldName')
    .trim()
    .notEmpty()
    .withMessage('Field name is required')
    .isLength({ max: 200 })
    .withMessage('Field name must not exceed 200 characters'),
  body('plotLocation')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Plot location must not exceed 500 characters'),
  body('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Invalid quality grade'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),
];

export const updateHarvestValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid harvest ID'),
  body('cropType')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Crop type must be between 2 and 100 characters'),
  body('harvestDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('quantity')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Quantity must be a positive number'),
  body('unit')
    .optional()
    .isIn(['kg', 'ton', 'lb', 'bushel', 'quintal'])
    .withMessage('Invalid unit'),
  body('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Invalid quality grade'),
  body('status')
    .optional()
    .isIn(['farming', 'harvested', 'storage', 'processing', 'converted', 'archived'])
    .withMessage('Invalid status'),
];

export const getHarvestValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid harvest ID'),
];

export const listHarvestsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('cropType')
    .optional()
    .trim(),
  query('status')
    .optional()
    .isIn(['farming', 'harvested', 'storage', 'processing', 'converted', 'archived'])
    .withMessage('Invalid status'),
  query('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Invalid quality grade'),
];

export const deleteHarvestValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid harvest ID'),
];
