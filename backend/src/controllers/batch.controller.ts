import { Request, Response, NextFunction } from 'express';
import * as batchService from '../services/batch.service';

/**
 * Create a new batch
 * POST /api/batches
 */
export const createBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { batchName, productIds, notes, destinationType, destinationDetails } = req.body;

    const batch = await batchService.createBatch(producerId, {
      batchName,
      productIds,
      notes,
      destinationType,
      destinationDetails,
    });

    res.status(201).json({
      success: true,
      message: 'Batch created successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all batches with filters
 * GET /api/batches
 */
export const listBatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { status, destinationType, page, limit, sortBy, sortOrder } = req.query;

    const result = await batchService.listBatches(producerId, {
      status: status as any,
      destinationType: destinationType as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });

    res.status(200).json({
      success: true,
      data: result.batches,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single batch details
 * GET /api/batches/:id
 */
export const getBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;

    const batch = await batchService.getBatch(producerId, id);

    res.status(200).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update batch details
 * PUT /api/batches/:id
 */
export const updateBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { batchName, notes, destinationType, destinationDetails } = req.body;

    const batch = await batchService.updateBatch(producerId, id, {
      batchName,
      notes,
      destinationType,
      destinationDetails,
    });

    res.status(200).json({
      success: true,
      message: 'Batch updated successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add products to batch
 * POST /api/batches/:id/products
 */
export const addProductsToBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { productIds } = req.body;

    const batch = await batchService.addProductsToBatch(producerId, id, productIds);

    res.status(200).json({
      success: true,
      message: 'Products added to batch successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove products from batch
 * DELETE /api/batches/:id/products
 */
export const removeProductsFromBatch = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { productIds } = req.body;

    const batch = await batchService.removeProductsFromBatch(producerId, id, productIds);

    res.status(200).json({
      success: true,
      message: 'Products removed from batch successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update batch status
 * PUT /api/batches/:id/status
 */
export const updateBatchStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { status, notes } = req.body;

    const batch = await batchService.updateBatchStatus(producerId, id, status, notes);

    res.status(200).json({
      success: true,
      message: `Batch status updated to ${status}`,
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark batch as ready for shipment with shipping details
 * PUT /api/batches/:id/ready-to-ship
 */
export const markBatchReadyForShipment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { destinationType, destination, shippingMethod, estimatedShipDate } = req.body;

    const batch = await batchService.markBatchReadyForShipment(producerId, id, {
      destinationType,
      destination,
      shippingMethod,
      estimatedShipDate,
    });

    res.status(200).json({
      success: true,
      message: 'Batch marked as ready for shipment',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark batch as shipped
 * POST /api/batches/:id/ship
 */
export const markBatchAsShipped = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;
    const { shippingDetails } = req.body;

    const batch = await batchService.markBatchAsShipped(producerId, id, shippingDetails);

    res.status(200).json({
      success: true,
      message: 'Batch marked as shipped successfully',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete batch
 * DELETE /api/batches/:id
 */
export const deleteBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;
    const { id } = req.params;

    const result = await batchService.deleteBatch(producerId, id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get batch statistics
 * GET /api/batches/stats
 */
export const getBatchStatistics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const producerId = req.user!.userId;

    const stats = await batchService.getBatchStatistics(producerId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
