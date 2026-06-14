import { body, param, query } from 'express-validator';

/**
 * Validator for creating a delivery address
 * POST /api/delivery-addresses
 */
export const createAddressValidator = [
  body('fullName')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2-100 characters'),
  
  body('phone')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail(),
  
  body('addressLine1')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Address line 1 is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Address line 1 must be between 5-200 characters'),
  
  body('addressLine2')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address line 2 must not exceed 200 characters'),
  
  body('city')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2-100 characters'),
  
  body('state')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('State is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2-100 characters'),
  
  body('zipCode')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('ZIP code is required')
    .matches(/^[0-9]{6}$/)
    .withMessage('ZIP code must be 6 digits'),
  
  body('landmark')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Landmark must not exceed 200 characters'),
  
  body('addressType')
    .optional()
    .isIn(['HOME', 'WORK', 'OTHER'])
    .withMessage('Address type must be HOME, WORK, or OTHER'),
  
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean'),
  
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
];

/**
 * Validator for listing delivery addresses
 * GET /api/delivery-addresses
 */
export const listAddressesValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
];

/**
 * Validator for getting address by ID
 * GET /api/delivery-addresses/:id
 */
export const getAddressValidator = [
  param('id')
    .isUUID()
    .withMessage('Address ID must be a valid UUID'),
];

/**
 * Validator for updating a delivery address
 * PUT /api/delivery-addresses/:id
 */
export const updateAddressValidator = [
  param('id')
    .isUUID()
    .withMessage('Address ID must be a valid UUID'),
  
  body('fullName')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2-100 characters'),
  
  body('phone')
    .optional()
    .isString()
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail(),
  
  body('addressLine1')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Address line 1 must be between 5-200 characters'),
  
  body('addressLine2')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address line 2 must not exceed 200 characters'),
  
  body('city')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2-100 characters'),
  
  body('state')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2-100 characters'),
  
  body('zipCode')
    .optional()
    .isString()
    .trim()
    .matches(/^[0-9]{6}$/)
    .withMessage('ZIP code must be 6 digits'),
  
  body('landmark')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Landmark must not exceed 200 characters'),
  
  body('addressType')
    .optional()
    .isIn(['HOME', 'WORK', 'OTHER'])
    .withMessage('Address type must be HOME, WORK, or OTHER'),
  
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean'),
  
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
];

/**
 * Validator for deleting a delivery address
 * DELETE /api/delivery-addresses/:id
 */
export const deleteAddressValidator = [
  param('id')
    .isUUID()
    .withMessage('Address ID must be a valid UUID'),
];
