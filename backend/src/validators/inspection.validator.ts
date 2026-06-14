import { body, param, query } from 'express-validator';

// Validation for creating an inspection
export const createInspectionValidator = [
  body('inspectionType')
    .notEmpty()
    .withMessage('Inspection type is required')
    .isIn(['HARVEST', 'PRODUCT', 'BATCH'])
    .withMessage('Inspection type must be HARVEST, PRODUCT, or BATCH'),

  body('harvestId')
    .if(body('inspectionType').equals('HARVEST'))
    .notEmpty()
    .withMessage('Harvest ID is required for harvest inspections')
    .isUUID()
    .withMessage('Harvest ID must be a valid UUID'),

  body('productId')
    .if(body('inspectionType').equals('PRODUCT'))
    .notEmpty()
    .withMessage('Product ID is required for product inspections')
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),

  body('batchId')
    .if(body('inspectionType').equals('BATCH'))
    .notEmpty()
    .withMessage('Batch ID is required for batch inspections')
    .isUUID()
    .withMessage('Batch ID must be a valid UUID'),

  body('inspectionDate')
    .notEmpty()
    .withMessage('Inspection date is required')
    .isISO8601()
    .withMessage('Inspection date must be a valid date'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes must not exceed 2000 characters'),
];

// Validation for updating an inspection
export const updateInspectionValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  body('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'APPROVED', 'REJECTED'])
    .withMessage('Invalid status value'),

  body('appearanceScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Appearance score must be between 1 and 5')
    .toInt(),

  body('freshnessScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Freshness score must be between 1 and 5')
    .toInt(),

  body('sizeScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Size score must be between 1 and 5')
    .toInt(),

  body('colorScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Color score must be between 1 and 5')
    .toInt(),

  body('textureScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Texture score must be between 1 and 5')
    .toInt(),

  body('aromaScore')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Aroma score must be between 1 and 5')
    .toInt(),

  body('defectPercentage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Defect percentage must be between 0 and 100')
    .toFloat(),

  body('moistureContent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Moisture content must be between 0 and 100')
    .toFloat(),

  body('sugarContent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Sugar content must be between 0 and 100')
    .toFloat(),

  body('pesticideResidues')
    .optional()
    .isBoolean()
    .withMessage('Pesticide residues must be true or false')
    .toBoolean(),

  body('organicCertified')
    .optional()
    .isBoolean()
    .withMessage('Organic certified must be true or false')
    .toBoolean(),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes must not exceed 2000 characters'),
];

// Validation for completing an inspection
export const completeInspectionValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  body('appearanceScore')
    .notEmpty()
    .withMessage('Appearance score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Appearance score must be between 1 and 5')
    .toInt(),

  body('freshnessScore')
    .notEmpty()
    .withMessage('Freshness score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Freshness score must be between 1 and 5')
    .toInt(),

  body('sizeScore')
    .notEmpty()
    .withMessage('Size score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Size score must be between 1 and 5')
    .toInt(),

  body('colorScore')
    .notEmpty()
    .withMessage('Color score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Color score must be between 1 and 5')
    .toInt(),

  body('textureScore')
    .notEmpty()
    .withMessage('Texture score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Texture score must be between 1 and 5')
    .toInt(),

  body('aromaScore')
    .notEmpty()
    .withMessage('Aroma score is required for completion')
    .isInt({ min: 1, max: 5 })
    .withMessage('Aroma score must be between 1 and 5')
    .toInt(),

  body('defectPercentage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Defect percentage must be between 0 and 100')
    .toFloat(),

  body('moistureContent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Moisture content must be between 0 and 100')
    .toFloat(),

  body('sugarContent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Sugar content must be between 0 and 100')
    .toFloat(),

  body('pesticideResidues')
    .optional()
    .isBoolean()
    .withMessage('Pesticide residues must be true or false')
    .toBoolean(),

  body('organicCertified')
    .optional()
    .isBoolean()
    .withMessage('Organic certified must be true or false')
    .toBoolean(),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes must not exceed 2000 characters'),
];

// Validation for failing an inspection
export const failInspectionValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  body('reason')
    .notEmpty()
    .withMessage('Reason for failure is required')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Reason must be between 10 and 1000 characters'),
];

// Validation for adding inspection image
export const addInspectionImageValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  body('imageUrl')
    .notEmpty()
    .withMessage('Image URL is required')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Image URL must be between 5 and 500 characters'),

  body('imageType')
    .optional()
    .isIn(['before', 'during', 'after', 'defect', 'certificate'])
    .withMessage('Image type must be before, during, after, defect, or certificate'),
];

// Validation for deleting inspection image
export const deleteInspectionImageValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  param('imageId')
    .isUUID()
    .withMessage('Invalid image ID format'),
];

// Validation for listing inspections
export const listInspectionsValidator = [
  query('inspectorId')
    .optional()
    .isUUID()
    .withMessage('Inspector ID must be a valid UUID'),

  query('inspectionType')
    .optional()
    .isIn(['HARVEST', 'PRODUCT', 'BATCH'])
    .withMessage('Inspection type must be HARVEST, PRODUCT, or BATCH'),

  query('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'APPROVED', 'REJECTED'])
    .withMessage('Invalid status filter'),

  query('harvestId')
    .optional()
    .isUUID()
    .withMessage('Harvest ID must be a valid UUID'),

  query('productId')
    .optional()
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),

  query('batchId')
    .optional()
    .isUUID()
    .withMessage('Batch ID must be a valid UUID'),

  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),

  query('overallGrade')
    .optional()
    .isIn(['PREMIUM', 'A', 'B', 'C'])
    .withMessage('Overall grade must be PREMIUM, A, B, or C'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'inspectionDate', 'overallGrade', 'status'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
];

// Validation for getting single inspection
export const getInspectionValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),
];

// Validation for deleting inspection
export const deleteInspectionValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),
];

// Validation for farmer evaluation (30% weight)
export const farmerEvaluationValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid inspection ID format'),

  body('appearanceScore')
    .notEmpty()
    .withMessage('Appearance score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Appearance score must be between 1 and 5')
    .toInt(),

  body('freshnessScore')
    .notEmpty()
    .withMessage('Freshness score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Freshness score must be between 1 and 5')
    .toInt(),

  body('sizeScore')
    .notEmpty()
    .withMessage('Size score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Size score must be between 1 and 5')
    .toInt(),

  body('colorScore')
    .notEmpty()
    .withMessage('Color score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Color score must be between 1 and 5')
    .toInt(),

  body('textureScore')
    .notEmpty()
    .withMessage('Texture score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Texture score must be between 1 and 5')
    .toInt(),

  body('aromaScore')
    .notEmpty()
    .withMessage('Aroma score is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Aroma score must be between 1 and 5')
    .toInt(),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes must not exceed 2000 characters'),
];
