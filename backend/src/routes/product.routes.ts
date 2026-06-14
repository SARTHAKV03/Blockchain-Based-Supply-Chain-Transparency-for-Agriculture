import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createFromHarvestValidator,
  createProductValidator,
  updateProductValidator,
  listProductsValidator,
  getProductValidator,
  deleteProductValidator,
} from '../validators/product.validator';

const router = Router();

// ============================================
// PUBLIC ROUTE - For consumer QR scanning
// ============================================

// Get product for traceability (public - no auth required)
router.get(
  '/:id/public',
  validate(getProductValidator),
  productController.getProductPublic
);

// ============================================
// PROTECTED ROUTES - Require PRODUCER role
// ============================================

// All product routes below require PRODUCER role
router.use(authenticateToken);
router.use(authorizeRoles('PRODUCER'));

// Create product from harvest
router.post(
  '/from-harvest',
  validate(createFromHarvestValidator),
  productController.createFromHarvest
);

// Create product directly
router.post(
  '/',
  validate(createProductValidator),
  productController.createProduct
);

// List products
router.get(
  '/',
  validate(listProductsValidator),
  productController.listProducts
);

// Get single product
router.get(
  '/:id',
  validate(getProductValidator),
  productController.getProduct
);

// Update product
router.patch(
  '/:id',
  validate(updateProductValidator),
  productController.updateProduct
);

// Delete product
router.delete(
  '/:id',
  validate(deleteProductValidator),
  productController.deleteProduct
);

export default router;
