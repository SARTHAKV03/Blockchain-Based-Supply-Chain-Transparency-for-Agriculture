import { body, param, query } from 'express-validator';

/**
 * Validator for creating a new order
 * POST /api/orders
 */
export const createOrderValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  
  body('items.*.productId')
    .isUUID()
    .withMessage('Product ID must be a valid UUID'),
  
  body('items.*.batchId')
    .optional()
    .isUUID()
    .withMessage('Batch ID must be a valid UUID'),
  
  body('items.*.quantity')
    .isFloat({ min: 0.01 })
    .withMessage('Quantity must be greater than 0'),
  
  body('items.*.unit')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Unit is required'),
  
  body('deliveryAddressId')
    .isUUID()
    .withMessage('Delivery address ID must be a valid UUID'),
  
  body('paymentMethod')
    .isIn(['COD', 'CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'WALLET'])
    .withMessage('Invalid payment method'),
  
  body('estimatedDeliveryDays')
    .isInt({ min: 1, max: 30 })
    .withMessage('Estimated delivery must be between 1-30 days'),
  
  body('notes')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),
];

/**
 * Validator for listing orders
 * GET /api/orders
 */
export const listOrdersValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('status')
    .optional()
    .isIn(['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'])
    .withMessage('Invalid order status'),
  
  query('paymentStatus')
    .optional()
    .isIn(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED'])
    .withMessage('Invalid payment status'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'total', 'status'])
    .withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
];

/**
 * Validator for getting order by ID
 * GET /api/orders/:id
 */
export const getOrderValidator = [
  param('id')
    .isUUID()
    .withMessage('Order ID must be a valid UUID'),
];

/**
 * Validator for cancelling an order
 * PUT /api/orders/:id/cancel
 */
export const cancelOrderValidator = [
  param('id')
    .isUUID()
    .withMessage('Order ID must be a valid UUID'),
  
  body('reason')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Cancellation reason is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Reason must be between 10-500 characters'),
];

/**
 * Validator for getting order invoice
 * GET /api/orders/:id/invoice
 */
export const getOrderInvoiceValidator = [
  param('id')
    .isUUID()
    .withMessage('Order ID must be a valid UUID'),
];

/**
 * Validator for getting order tracking
 * GET /api/orders/:id/tracking
 */
export const getOrderTrackingValidator = [
  param('id')
    .isUUID()
    .withMessage('Order ID must be a valid UUID'),
];

/**
 * Validator for adding tracking event
 * POST /api/orders/:id/tracking
 */
export const addTrackingEventValidator = [
  param('id')
    .isUUID()
    .withMessage('Order ID must be a valid UUID'),
  
  body('status')
    .isIn(['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'])
    .withMessage('Invalid tracking status'),
  
  body('location')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location must not exceed 200 characters'),
  
  body('notes')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters'),
];

/**
 * Validator for getting order statistics
 * GET /api/orders/stats
 */
export const getOrderStatsValidator = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO8601 date'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO8601 date'),
];
