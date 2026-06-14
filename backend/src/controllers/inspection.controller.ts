import { Request, Response, NextFunction } from 'express';
import * as inspectionService from '../services/inspection.service';
import { QualityInspectionType, UserRole } from '@prisma/client';

/**
 * Create a new inspection
 * POST /api/inspections
 */
export const createInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { inspectionType, harvestId, productId, batchId, inspectionDate, notes } = req.body;

    const inspection = await inspectionService.createInspection(inspectorId, {
      inspectionType,
      harvestId,
      productId,
      batchId,
      inspectionDate,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Inspection created successfully',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List inspections with filters
 * GET /api/inspections
 */
export const listInspections = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role as UserRole;
    const {
      inspectorId,
      inspectionType,
      status,
      harvestId,
      productId,
      batchId,
      startDate,
      endDate,
      overallGrade,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;

    const result = await inspectionService.listInspections(userId, userRole, {
      inspectorId: inspectorId as string,
      inspectionType: inspectionType as any,
      status: status as any,
      harvestId: harvestId as string,
      productId: productId as string,
      batchId: batchId as string,
      startDate: startDate as string,
      endDate: endDate as string,
      overallGrade: overallGrade as any,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });

    res.status(200).json({
      success: true,
      data: result.inspections,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get inspector statistics
 * GET /api/inspections/stats
 */
export const getInspectorStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;

    const stats = await inspectionService.getInspectorStatistics(inspectorId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single inspection details
 * GET /api/inspections/:id
 */
export const getInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const inspection = await inspectionService.getInspectionById(id);

    res.status(200).json({
      success: true,
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update inspection
 * PUT /api/inspections/:id
 */
export const updateInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id } = req.params;
    const {
      status,
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      defectPercentage,
      moistureContent,
      sugarContent,
      pesticideResidues,
      organicCertified,
      notes,
    } = req.body;

    const inspection = await inspectionService.updateInspection(inspectorId, id, {
      status,
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      defectPercentage,
      moistureContent,
      sugarContent,
      pesticideResidues,
      organicCertified,
      notes,
    });

    res.status(200).json({
      success: true,
      message: 'Inspection updated successfully',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete inspection with final scores
 * POST /api/inspections/:id/complete
 */
export const completeInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id } = req.params;
    const {
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      defectPercentage,
      moistureContent,
      sugarContent,
      pesticideResidues,
      organicCertified,
      notes,
    } = req.body;

    const inspection = await inspectionService.completeInspection(inspectorId, id, {
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      defectPercentage,
      moistureContent,
      sugarContent,
      pesticideResidues,
      organicCertified,
      notes,
    });

    res.status(200).json({
      success: true,
      message: 'Inspection completed successfully',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fail inspection
 * POST /api/inspections/:id/fail
 */
export const failInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id } = req.params;
    const { reason } = req.body;

    const inspection = await inspectionService.failInspection(inspectorId, id, reason);

    res.status(200).json({
      success: true,
      message: 'Inspection marked as failed',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete inspection (PENDING only)
 * DELETE /api/inspections/:id
 */
export const deleteInspection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id } = req.params;

    const result = await inspectionService.deleteInspection(inspectorId, id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add image to inspection
 * POST /api/inspections/:id/images
 */
export const addInspectionImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id } = req.params;
    const { imageUrl, imageType } = req.body;

    const image = await inspectionService.addInspectionImage(inspectorId, id, {
      imageUrl,
      imageType,
    });

    res.status(201).json({
      success: true,
      message: 'Image added successfully',
      data: image,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete inspection image
 * DELETE /api/inspections/:id/images/:imageId
 */
export const deleteInspectionImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inspectorId = req.user!.userId;
    const { id, imageId } = req.params;

    const result = await inspectionService.deleteInspectionImage(inspectorId, id, imageId);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get inspections for a specific target (harvest/product/batch)
 * GET /api/harvests/:id/inspections
 * GET /api/products/:id/inspections
 * GET /api/batches/:id/inspections
 */
export const getTargetInspections = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { targetType } = req.query;

    if (!targetType || !['HARVEST', 'PRODUCT', 'BATCH'].includes(targetType as string)) {
      res.status(400).json({
        success: false,
        message: 'Invalid or missing targetType. Must be HARVEST, PRODUCT, or BATCH',
      });
      return;
    }

    const inspections = await inspectionService.getInspectionsByTarget(
      targetType as QualityInspectionType,
      id
    );

    res.status(200).json({
      success: true,
      data: inspections,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add farmer evaluation to inspection (30% weight)
 * POST /api/inspections/:id/farmer-evaluation
 */
export const addFarmerEvaluation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const farmerId = req.user!.userId;
    const { id } = req.params;
    const {
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      notes,
    } = req.body;

    const inspection = await inspectionService.addFarmerEvaluation(farmerId, id, {
      appearanceScore,
      freshnessScore,
      sizeScore,
      colorScore,
      textureScore,
      aromaScore,
      notes,
    });

    res.status(200).json({
      success: true,
      message: 'Farmer evaluation added successfully. Final score calculated (70% inspector + 30% farmer)',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};
