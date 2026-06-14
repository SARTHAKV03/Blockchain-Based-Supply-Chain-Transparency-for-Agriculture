import { body, param, query } from 'express-validator';

/**
 * Validator for creating a new supply chain event
 */
export const createEventValidator = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),

  body('eventType')
    .notEmpty()
    .withMessage('Event type is required')
    .isIn(['HARVEST', 'PRE_PROCESSING', 'POST_PROCESSING', 'PACKAGING', 'STORAGE', 'SHIPPING'])
    .withMessage('Event type must be one of: HARVEST, PRE_PROCESSING, POST_PROCESSING, PACKAGING, STORAGE, SHIPPING'),

  body('eventDate')
    .notEmpty()
    .withMessage('Event date is required')
    .isISO8601()
    .withMessage('Event date must be a valid ISO8601 date'),

  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .isLength({ max: 200 })
    .withMessage('Location must not exceed 200 characters'),

  body('latitude')
    .optional()
    .isDecimal()
    .withMessage('Latitude must be a decimal number')
    .custom((value) => {
      const lat = parseFloat(value);
      if (lat < -90 || lat > 90) {
        throw new Error('Latitude must be between -90 and 90');
      }
      return true;
    }),

  body('longitude')
    .optional()
    .isDecimal()
    .withMessage('Longitude must be a decimal number')
    .custom((value) => {
      const lon = parseFloat(value);
      if (lon < -180 || lon > 180) {
        throw new Error('Longitude must be between -180 and 180');
      }
      return true;
    }),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),

  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be a valid JSON object'),
];

/**
 * Validator for updating an existing supply chain event
 */
export const updateEventValidator = [
  param('id')
    .notEmpty()
    .withMessage('Event ID is required')
    .isUUID()
    .withMessage('Event ID must be a valid UUID'),

  body('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED'])
    .withMessage('Status must be one of: PENDING, IN_PROGRESS, COMPLETED, FAILED'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),

  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .isLength({ max: 200 })
    .withMessage('Location must not exceed 200 characters'),

  body('latitude')
    .optional()
    .isDecimal()
    .withMessage('Latitude must be a decimal number')
    .custom((value) => {
      const lat = parseFloat(value);
      if (lat < -90 || lat > 90) {
        throw new Error('Latitude must be between -90 and 90');
      }
      return true;
    }),

  body('longitude')
    .optional()
    .isDecimal()
    .withMessage('Longitude must be a decimal number')
    .custom((value) => {
      const lon = parseFloat(value);
      if (lon < -180 || lon > 180) {
        throw new Error('Longitude must be between -180 and 180');
      }
      return true;
    }),

  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be a valid JSON object'),
];

/**
 * Validator for completing a supply chain event
 */
export const completeEventValidator = [
  param('id')
    .notEmpty()
    .withMessage('Event ID is required')
    .isUUID()
    .withMessage('Event ID must be a valid UUID'),

  body('blockchainTxHash')
    .optional()
    .isString()
    .withMessage('Blockchain transaction hash must be a string')
    .isLength({ max: 100 })
    .withMessage('Blockchain transaction hash must not exceed 100 characters'),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),
];

/**
 * Validator for failing a supply chain event
 */
export const failEventValidator = [
  param('id')
    .notEmpty()
    .withMessage('Event ID is required')
    .isUUID()
    .withMessage('Event ID must be a valid UUID'),

  body('reason')
    .notEmpty()
    .withMessage('Failure reason is required')
    .isString()
    .withMessage('Reason must be a string')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Reason must be between 10 and 1000 characters'),
];

/**
 * Validator for listing supply chain events with filters
 */
export const listEventsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('productId')
    .optional()
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),

  query('eventType')
    .optional()
    .isIn(['HARVEST', 'PRE_PROCESSING', 'POST_PROCESSING', 'PACKAGING', 'STORAGE', 'SHIPPING'])
    .withMessage('Event type must be one of: HARVEST, PRE_PROCESSING, POST_PROCESSING, PACKAGING, STORAGE, SHIPPING'),

  query('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED'])
    .withMessage('Status must be one of: PENDING, IN_PROGRESS, COMPLETED, FAILED'),

  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO8601 date'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO8601 date'),

  query('performedBy')
    .optional()
    .isUUID()
    .withMessage('Performed by must be a valid UUID'),

  query('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .isLength({ max: 200 })
    .withMessage('Location search must not exceed 200 characters'),
];

/**
 * Validator for getting a single event by ID
 */
export const getEventValidator = [
  param('id')
    .notEmpty()
    .withMessage('Event ID is required')
    .isUUID()
    .withMessage('Event ID must be a valid UUID'),
];

/**
 * Validator for deleting an event
 */
export const deleteEventValidator = [
  param('id')
    .notEmpty()
    .withMessage('Event ID is required')
    .isUUID()
    .withMessage('Event ID must be a valid UUID'),
];

/**
 * Validator for getting product timeline
 */
export const getProductTimelineValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),
];

/**
 * Validator for getting traceability report
 */
export const getTraceabilityReportValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),
];

/**
 * Validator for getting event statistics
 */
export const getEventStatsValidator = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO8601 date'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO8601 date'),

  query('productId')
    .optional()
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),
];
