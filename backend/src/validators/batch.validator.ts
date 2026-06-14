import { body, param, query } from 'express-validator';

// Validation for creating a batch
export const createBatchValidator = [
  body('batchName')
    .trim()
    .notEmpty()
    .withMessage('Batch name is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Batch name must be between 3 and 200 characters'),

  body('productIds')
    .isArray({ min: 1 })
    .withMessage('At least one product must be included in the batch'),

  body('productIds.*')
    .isUUID()
    .withMessage('Each product ID must be a valid UUID'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),

  body('destinationType')
    .optional()
    .isIn(['retail', 'distributor', 'direct_consumer', 'wholesale'])
    .withMessage('Invalid destination type'),

  body('destinationDetails')
    .optional()
    .isObject()
    .withMessage('Destination details must be an object'),

  body('destinationDetails.name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Destination name must be between 2 and 200 characters'),

  body('destinationDetails.address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters'),

  body('destinationDetails.contactPerson')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Contact person must be between 2 and 100 characters'),

  body('destinationDetails.phone')
    .optional()
    .trim()
    .matches(/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/)
    .withMessage('Invalid phone number format'),

  body('destinationDetails.email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
];

// Validation for updating a batch
export const updateBatchValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),

  body('batchName')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Batch name must be between 3 and 200 characters'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),

  body('destinationType')
    .optional()
    .isIn(['retail', 'distributor', 'direct_consumer', 'wholesale'])
    .withMessage('Invalid destination type'),

  body('destinationDetails')
    .optional()
    .isObject()
    .withMessage('Destination details must be an object'),
];

// Validation for adding products to batch
export const addProductsToBatchValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),

  body('productIds')
    .isArray({ min: 1 })
    .withMessage('At least one product ID must be provided'),

  body('productIds.*')
    .isUUID()
    .withMessage('Each product ID must be a valid UUID'),
];

// Validation for updating batch status
export const updateBatchStatusValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),

  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['DRAFT', 'REGISTERED', 'QUALITY_CHECKED', 'READY_FOR_SHIPMENT', 'SHIPPED', 'COMPLETED'])
    .withMessage('Invalid batch status'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Status notes must not exceed 500 characters'),
];

// Validation for marking batch as shipped
export const markBatchAsShippedValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),

  body('shippingDetails')
    .notEmpty()
    .withMessage('Shipping details are required')
    .isObject()
    .withMessage('Shipping details must be an object'),

  body('shippingDetails.carrier')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Carrier name must be between 2 and 100 characters'),

  body('shippingDetails.trackingNumber')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Tracking number must be between 5 and 100 characters'),

  body('shippingDetails.estimatedDelivery')
    .optional()
    .isISO8601()
    .withMessage('Estimated delivery must be a valid date'),

  body('shippingDetails.notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Shipping notes must not exceed 500 characters'),
];

// Validation for listing batches
export const listBatchesValidator = [
  query('status')
    .optional()
    .isIn(['DRAFT', 'REGISTERED', 'QUALITY_CHECKED', 'READY_FOR_SHIPMENT', 'SHIPPED', 'COMPLETED'])
    .withMessage('Invalid status filter'),

  query('destinationType')
    .optional()
    .isIn(['retail', 'distributor', 'direct_consumer', 'wholesale'])
    .withMessage('Invalid destination type filter'),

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
    .isIn(['createdAt', 'updatedAt', 'batchName', 'totalQuantity', 'status'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
];

// Validation for getting single batch
export const getBatchValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),
];

// Validation for deleting batch
export const deleteBatchValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),
];

// Validation for removing products from batch
export const removeProductsFromBatchValidator = [
  param('id')
    .isUUID()
    .withMessage('Invalid batch ID format'),

  body('productIds')
    .isArray({ min: 1 })
    .withMessage('At least one product ID must be provided'),

  body('productIds.*')
    .isUUID()
    .withMessage('Each product ID must be a valid UUID'),
];
