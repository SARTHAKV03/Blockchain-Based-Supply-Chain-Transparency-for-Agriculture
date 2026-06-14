import { Router } from 'express';
import * as batchController from '../controllers/batch.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createBatchValidator,
  updateBatchValidator,
  addProductsToBatchValidator,
  updateBatchStatusValidator,
  markBatchAsShippedValidator,
  listBatchesValidator,
  getBatchValidator,
  deleteBatchValidator,
  removeProductsFromBatchValidator,
} from '../validators/batch.validator';

const router = Router();

// All batch routes require authentication
router.use(authenticateToken);

// Statistics route (must be before /:id routes) - All authenticated users
router.get('/stats', batchController.getBatchStatistics);

// Create batch - PRODUCER only
router.post('/', authorizeRoles('PRODUCER'), validate(createBatchValidator), batchController.createBatch);

// List batches with filters
router.get('/', validate(listBatchesValidator), batchController.listBatches);

// Get single batch
router.get('/:id', validate(getBatchValidator), batchController.getBatch);

// Update batch - PRODUCER only
router.put('/:id', authorizeRoles('PRODUCER'), validate(updateBatchValidator), batchController.updateBatch);

// Delete batch (only DRAFT batches) - PRODUCER only
router.delete('/:id', authorizeRoles('PRODUCER'), validate(deleteBatchValidator), batchController.deleteBatch);

// Add products to batch - PRODUCER only
router.post(
  '/:id/products',
  authorizeRoles('PRODUCER'),
  validate(addProductsToBatchValidator),
  batchController.addProductsToBatch
);

// Remove products from batch - PRODUCER only
router.delete(
  '/:id/products',
  authorizeRoles('PRODUCER'),
  validate(removeProductsFromBatchValidator),
  batchController.removeProductsFromBatch
);

// Update batch status - PRODUCER only
router.put(
  '/:id/status',
  authorizeRoles('PRODUCER'),
  validate(updateBatchStatusValidator),
  batchController.updateBatchStatus
);

// Mark batch as ready for shipment - PRODUCER only
router.put(
  '/:id/ready-to-ship',
  authorizeRoles('PRODUCER'),
  batchController.markBatchReadyForShipment
);

// Mark batch as shipped - PRODUCER only
router.post(
  '/:id/ship',
  authorizeRoles('PRODUCER'),
  validate(markBatchAsShippedValidator),
  batchController.markBatchAsShipped
);

export default router;
