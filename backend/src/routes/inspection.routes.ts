import { Router } from 'express';
import * as inspectionController from '../controllers/inspection.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createInspectionValidator,
  updateInspectionValidator,
  completeInspectionValidator,
  failInspectionValidator,
  addInspectionImageValidator,
  deleteInspectionImageValidator,
  listInspectionsValidator,
  getInspectionValidator,
  deleteInspectionValidator,
  farmerEvaluationValidator,
} from '../validators/inspection.validator';

const router = Router();

// All inspection routes require authentication
router.use(authenticateToken);

// Statistics route (must be before /:id routes) - INSPECTOR only
router.get(
  '/stats',
  authorizeRoles('INSPECTOR'),
  inspectionController.getInspectorStats
);

// Create inspection - INSPECTOR only
router.post(
  '/',
  authorizeRoles('INSPECTOR'),
  validate(createInspectionValidator),
  inspectionController.createInspection
);

// List inspections - INSPECTOR, PRODUCER, ADMIN can view
router.get(
  '/',
  authorizeRoles('INSPECTOR', 'PRODUCER', 'ADMIN'),
  validate(listInspectionsValidator),
  inspectionController.listInspections
);

// Get single inspection - All authenticated users can view
router.get(
  '/:id',
  validate(getInspectionValidator),
  inspectionController.getInspection
);

// Update inspection - INSPECTOR only (owner)
router.put(
  '/:id',
  authorizeRoles('INSPECTOR'),
  validate(updateInspectionValidator),
  inspectionController.updateInspection
);

// Delete inspection (PENDING only) - INSPECTOR only (owner)
router.delete(
  '/:id',
  authorizeRoles('INSPECTOR'),
  validate(deleteInspectionValidator),
  inspectionController.deleteInspection
);

// Complete inspection - INSPECTOR only (owner)
router.post(
  '/:id/complete',
  authorizeRoles('INSPECTOR'),
  validate(completeInspectionValidator),
  inspectionController.completeInspection
);

// Fail inspection - INSPECTOR only (owner)
router.post(
  '/:id/fail',
  authorizeRoles('INSPECTOR'),
  validate(failInspectionValidator),
  inspectionController.failInspection
);

// Add inspection image - INSPECTOR only (owner)
router.post(
  '/:id/images',
  authorizeRoles('INSPECTOR'),
  validate(addInspectionImageValidator),
  inspectionController.addInspectionImage
);

// Delete inspection image - INSPECTOR only (owner)
router.delete(
  '/:id/images/:imageId',
  authorizeRoles('INSPECTOR'),
  validate(deleteInspectionImageValidator),
  inspectionController.deleteInspectionImage
);

// Add farmer evaluation (30% weight) - PRODUCER only
router.post(
  '/:id/farmer-evaluation',
  authorizeRoles('PRODUCER'),
  validate(farmerEvaluationValidator),
  inspectionController.addFarmerEvaluation
);

export default router;
