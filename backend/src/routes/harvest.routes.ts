import { Router } from 'express';
import harvestController from '../controllers/harvest.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import {
  createHarvestValidator,
  updateHarvestValidator,
  getHarvestValidator,
  listHarvestsValidator,
  deleteHarvestValidator,
} from '../validators/harvest.validator';

const router = Router();

// All harvest routes require authentication
router.use(authenticateToken);

// Create harvest (PRODUCER only)
router.post(
  '/',
  authorizeRoles('PRODUCER'),
  validate(createHarvestValidator),
  harvestController.createHarvest
);

// List harvests (PRODUCER only)
router.get(
  '/',
  authorizeRoles('PRODUCER'),
  validate(listHarvestsValidator),
  harvestController.listHarvests
);

// Get single harvest (PRODUCER only)
router.get(
  '/:id',
  authorizeRoles('PRODUCER'),
  validate(getHarvestValidator),
  harvestController.getHarvest
);

// Update harvest (PRODUCER only)
router.patch(
  '/:id',
  authorizeRoles('PRODUCER'),
  validate(updateHarvestValidator),
  harvestController.updateHarvest
);

// Delete harvest (PRODUCER only)
router.delete(
  '/:id',
  authorizeRoles('PRODUCER'),
  validate(deleteHarvestValidator),
  harvestController.deleteHarvest
);

export default router;
