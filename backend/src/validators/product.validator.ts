import { body, param, query } from 'express-validator';

// Validation for creating product from harvest
export const createFromHarvestValidator = [
  body('harvestId')
    .notEmpty().withMessage('Harvest ID is required')
    .isUUID().withMessage('Invalid harvest ID format'),
  
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isFloat({ min: 0.01 }).withMessage('Quantity must be greater than 0'),
  
  body('name')
    .notEmpty().withMessage('Product name is required')
    .isLength({ min: 2, max: 200 }).withMessage('Name must be between 2 and 200 characters')
    .trim(),
  
  body('description')
    .optional()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters')
    .trim(),
  
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'FRUITS', 'VEGETABLES', 'GRAINS', 'DAIRY', 'MEAT', 
      'SEAFOOD', 'PROCESSED_FOOD', 'BEVERAGES'
    ]).withMessage('Invalid category'),
  
  body('pricePerUnit')
    .notEmpty().withMessage('Price per unit is required')
    .isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  
  body('certifications')
    .optional()
    .isArray().withMessage('Certifications must be an array'),
  
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array'),
  
  body('expiryDate')
    .optional()
    .isISO8601().withMessage('Invalid expiry date format')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Expiry date must be in the future');
      }
      return true;
    }),
];

// Validation for creating product directly (without harvest)
export const createProductValidator = [
  body('name')
    .notEmpty().withMessage('Product name is required')
    .isLength({ min: 2, max: 200 }).withMessage('Name must be between 2 and 200 characters')
    .trim(),
  
  body('description')
    .optional()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters')
    .trim(),
  
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'FRUITS', 'VEGETABLES', 'GRAINS', 'DAIRY', 'MEAT', 
      'SEAFOOD', 'PROCESSED_FOOD', 'BEVERAGES'
    ]).withMessage('Invalid category'),
  
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isFloat({ min: 0.01 }).withMessage('Quantity must be greater than 0'),
  
  body('unit')
    .notEmpty().withMessage('Unit is required')
    .isIn(['KG', 'GRAM', 'LITRE', 'ML', 'DOZEN', 'PIECE', 'BUNDLE', 'BAG', 'TON'])
    .withMessage('Invalid unit'),
  
  body('pricePerUnit')
    .notEmpty().withMessage('Price per unit is required')
    .isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  
  body('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C']).withMessage('Quality grade must be A, B, or C'),
  
  body('certifications')
    .optional()
    .isArray().withMessage('Certifications must be an array'),
  
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array'),
  
  body('expiryDate')
    .optional()
    .isISO8601().withMessage('Invalid expiry date format')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Expiry date must be in the future');
      }
      return true;
    }),
];

// Validation for updating product
export const updateProductValidator = [
  param('id')
    .notEmpty().withMessage('Product ID is required')
    .isUUID().withMessage('Invalid product ID format'),
  
  body('name')
    .optional()
    .isLength({ min: 2, max: 200 }).withMessage('Name must be between 2 and 200 characters')
    .trim(),
  
  body('description')
    .optional()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters')
    .trim(),
  
  body('quantity')
    .optional()
    .isFloat({ min: 0 }).withMessage('Quantity must be 0 or greater'),
  
  body('pricePerUnit')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Price must be greater than 0'),
  
  body('status')
    .optional()
    .isIn(['READY_PRODUCT', 'IN_BATCH', 'QUALITY_CHECKED', 'READY_FOR_SHIPMENT', 'SHIPPED', 'DELIVERED', 'SOLD'])
    .withMessage('Invalid status'),
  
  body('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C']).withMessage('Quality grade must be A, B, or C'),
  
  body('certifications')
    .optional()
    .isArray().withMessage('Certifications must be an array'),
  
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array'),
  
  body('expiryDate')
    .optional()
    .isISO8601().withMessage('Invalid expiry date format'),
];

// Validation for listing products
export const listProductsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  
  query('category')
    .optional()
    .isIn([
      'FRUITS', 'VEGETABLES', 'GRAINS', 'DAIRY', 'MEAT', 
      'SEAFOOD', 'PROCESSED_FOOD', 'BEVERAGES'
    ]).withMessage('Invalid category'),
  
  query('status')
    .optional()
    .isIn(['READY_PRODUCT', 'IN_BATCH', 'QUALITY_CHECKED', 'READY_FOR_SHIPMENT', 'SHIPPED', 'DELIVERED', 'SOLD'])
    .withMessage('Invalid status'),
  
  query('minPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum price must be 0 or greater'),
  
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Maximum price must be 0 or greater'),
  
  query('qualityGrade')
    .optional()
    .isIn(['A', 'B', 'C']).withMessage('Quality grade must be A, B, or C'),
];

// Validation for getting single product
export const getProductValidator = [
  param('id')
    .notEmpty().withMessage('Product ID is required')
    .isUUID().withMessage('Invalid product ID format'),
];

// Validation for deleting product
export const deleteProductValidator = [
  param('id')
    .notEmpty().withMessage('Product ID is required')
    .isUUID().withMessage('Invalid product ID format'),
];
