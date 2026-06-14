import prisma from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { BatchStatus, Prisma } from '@prisma/client';
import logger from '../utils/logger';

interface CreateBatchInput {
  batchName: string;
  productIds: string[];
  notes?: string;
  destinationType?: string;
  destinationDetails?: {
    name?: string;
    address?: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
  };
}

interface UpdateBatchInput {
  batchName?: string;
  notes?: string;
  destinationType?: string;
  destinationDetails?: any;
}

interface ListBatchesFilters {
  status?: BatchStatus;
  destinationType?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Create a new batch from existing products
 * Note: Products don't store quantity/unit/price directly, so batches simply group products
 */
export const createBatch = async (producerId: string, input: CreateBatchInput) => {
  const { batchName, productIds, notes, destinationType, destinationDetails } = input;

  return await prisma.$transaction(async (tx) => {
    // 1. Verify all products exist and belong to the producer
    const products = await tx.product.findMany({
      where: {
        id: { in: productIds },
        producedBy: producerId,
      },
      select: {
        id: true,
        producedBy: true,
        name: true,
        productType: true,
        status: true,
        batches: {
          select: {
            batchId: true,
          },
        },
      },
    });

    if (products.length !== productIds.length) {
      throw new AppError('Some products not found or do not belong to you', 404);
    }

    // 2. Check if any products are already in a batch
    const productsInBatch = products.filter(p => p.batches.length > 0);
    if (productsInBatch.length > 0) {
      throw new AppError(
        `Some products are already in a batch. Product IDs: ${productsInBatch.map(p => p.id).join(', ')}`,
        400
      );
    }

    // 3. Generate unique batch code
    const batchCode = `BAT-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // 4. Get user's organization
    const user = await tx.user.findUnique({
      where: { id: producerId },
      select: { organizationId: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // 5. Create the batch
    // Note: Since products don't have quantity/unit/price fields,
    // we set totalQuantity to product count and use generic unit
    const batch = await tx.productBatch.create({
      data: {
        batchName,
        batchCode,
        createdBy: producerId,
        organizationId: user.organizationId || undefined,
        totalQuantity: new Prisma.Decimal(products.length),
        unit: 'units', // Generic unit since products don't store this
        averageUnitPrice: new Prisma.Decimal(0), // Not calculated since products don't store price
        status: BatchStatus.DRAFT,
        destinationType: destinationType || 'WAREHOUSE',
        destinationDetails: destinationDetails ? JSON.stringify(destinationDetails) : '{}',
        notes,
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // 6. Add products to batch
    await tx.batchProduct.createMany({
      data: productIds.map(productId => ({
        batchId: batch.id,
        productId,
        quantityInBatch: new Prisma.Decimal(1), // Each product counts as 1 unit
      })),
    });

    logger.info(`Batch created: ${batch.id} with ${products.length} products by user ${producerId}`);

    // 7. Return batch with products
    const batchWithProducts = await tx.productBatch.findUnique({
      where: { id: batch.id },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                batchNumber: true,
                status: true,
                qrCode: true,
              },
            },
          },
        },
      },
    });

    return batchWithProducts;
  });
};

/**
 * List all batches for a producer with filters and pagination
 */
export const listBatches = async (producerId: string, filters: ListBatchesFilters) => {
  const {
    status,
    destinationType,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    createdBy: producerId,
  };

  if (status) {
    where.status = status;
  }

  if (destinationType) {
    where.destinationType = destinationType;
  }

  // Execute queries in parallel
  const [batches, total] = await Promise.all([
    prisma.productBatch.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    }),
    prisma.productBatch.count({ where }),
  ]);

  return {
    batches,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single batch by ID
 */
export const getBatch = async (producerId: string, batchId: string) => {
  const batch = await prisma.productBatch.findUnique({
    where: { id: batchId },
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      products: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              description: true,
              productType: true,
              batchNumber: true,
              status: true,
              qrCode: true,
              farmName: true,
              farmerName: true,
              harvestDate: true,
              harvest: {
                select: {
                  id: true,
                  cropType: true,
                  quantity: true,
                  unit: true,
                  qualityGrade: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!batch) {
    throw new AppError('Batch not found', 404);
  }

  if (batch.createdBy !== producerId) {
    throw new AppError('You do not have permission to view this batch', 403);
  }

  return batch;
};

/**
 * Update batch details (name, notes, destination)
 */
export const updateBatch = async (
  producerId: string,
  batchId: string,
  input: UpdateBatchInput
) => {
  // Check ownership
  const existingBatch = await prisma.productBatch.findUnique({
    where: { id: batchId },
    select: { id: true, createdBy: true, status: true },
  });

  if (!existingBatch) {
    throw new AppError('Batch not found', 404);
  }

  if (existingBatch.createdBy !== producerId) {
    throw new AppError('You do not have permission to update this batch', 403);
  }

  if (existingBatch.status === BatchStatus.SHIPPED || existingBatch.status === BatchStatus.COMPLETED) {
    throw new AppError('Cannot update a shipped or completed batch', 400);
  }

  // Build update data
  const updateData: any = {};
  if (input.batchName !== undefined) updateData.batchName = input.batchName;
  if (input.notes !== undefined) updateData.notes = input.notes;
  if (input.destinationType !== undefined) updateData.destinationType = input.destinationType;
  if (input.destinationDetails !== undefined) updateData.destinationDetails = input.destinationDetails;

  updateData.updatedAt = new Date();

  const batch = await prisma.productBatch.update({
    where: { id: batchId },
    data: updateData,
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      products: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              productType: true,
              status: true,
            },
          },
        },
      },
    },
  });

  logger.info(`Batch updated: ${batchId} by user ${producerId}`);

  return batch;
};

/**
 * Add products to an existing batch
 */
export const addProductsToBatch = async (
  producerId: string,
  batchId: string,
  productIds: string[]
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership and status
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        totalQuantity: true,
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to modify this batch', 403);
    }

    if (batch.status !== BatchStatus.DRAFT && batch.status !== BatchStatus.REGISTERED) {
      throw new AppError('Can only add products to DRAFT or REGISTERED batches', 400);
    }

    // 2. Verify all products exist and belong to producer
    const products = await tx.product.findMany({
      where: {
        id: { in: productIds },
        producedBy: producerId,
      },
      select: {
        id: true,
        batches: {
          select: {
            batchId: true,
          },
        },
      },
    });

    if (products.length !== productIds.length) {
      throw new AppError('Some products not found or do not belong to you', 404);
    }

    // 3. Check if any products are already in a batch
    const productsInBatch = products.filter(p => p.batches.length > 0);
    if (productsInBatch.length > 0) {
      throw new AppError(
        `Some products are already in a batch. Product IDs: ${productsInBatch.map(p => p.id).join(', ')}`,
        400
      );
    }

    // 4. Add products to batch
    await tx.batchProduct.createMany({
      data: productIds.map(productId => ({
        batchId: batch.id,
        productId,
        quantityInBatch: new Prisma.Decimal(1),
      })),
    });

    // 5. Update batch total quantity
    const newTotalQuantity = parseFloat(batch.totalQuantity.toString()) + products.length;
    await tx.productBatch.update({
      where: { id: batchId },
      data: {
        totalQuantity: new Prisma.Decimal(newTotalQuantity),
        updatedAt: new Date(),
      },
    });

    logger.info(`Added ${products.length} products to batch ${batchId}`);

    // 6. Return updated batch
    const updatedBatch = await tx.productBatch.findUnique({
      where: { id: batchId },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    });

    return updatedBatch;
  });
};

/**
 * Remove products from a batch
 */
export const removeProductsFromBatch = async (
  producerId: string,
  batchId: string,
  productIds: string[]
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership and status
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        totalQuantity: true,
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to modify this batch', 403);
    }

    if (batch.status !== BatchStatus.DRAFT && batch.status !== BatchStatus.REGISTERED) {
      throw new AppError('Can only remove products from DRAFT or REGISTERED batches', 400);
    }

    // 2. Remove products from batch
    await tx.batchProduct.deleteMany({
      where: {
        batchId: batchId,
        productId: { in: productIds },
      },
    });

    // 3. Update batch total quantity
    const newTotalQuantity = parseFloat(batch.totalQuantity.toString()) - productIds.length;
    if (newTotalQuantity < 0) {
      throw new AppError('Cannot remove more products than are in the batch', 400);
    }

    await tx.productBatch.update({
      where: { id: batchId },
      data: {
        totalQuantity: new Prisma.Decimal(Math.max(0, newTotalQuantity)),
        updatedAt: new Date(),
      },
    });

    logger.info(`Removed ${productIds.length} products from batch ${batchId}`);

    // 4. Return updated batch
    const updatedBatch = await tx.productBatch.findUnique({
      where: { id: batchId },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    });

    return updatedBatch;
  });
};

/**
 * Update batch status with state transition validation
 */
export const updateBatchStatus = async (
  producerId: string,
  batchId: string,
  newStatus: BatchStatus,
  notes?: string
) => {
  // Define valid state transitions
  const validTransitions: Record<BatchStatus, BatchStatus[]> = {
    [BatchStatus.DRAFT]: [BatchStatus.REGISTERED],
    [BatchStatus.REGISTERED]: [BatchStatus.QUALITY_CHECKED, BatchStatus.DRAFT],
    [BatchStatus.QUALITY_CHECKED]: [BatchStatus.READY_FOR_SHIPMENT, BatchStatus.REGISTERED],
    [BatchStatus.READY_FOR_SHIPMENT]: [BatchStatus.SHIPPED, BatchStatus.QUALITY_CHECKED],
    [BatchStatus.SHIPPED]: [BatchStatus.COMPLETED],
    [BatchStatus.COMPLETED]: [],
  };

  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        products: {
          select: {
            productId: true,
          },
        },
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to update this batch', 403);
    }

    // 2. Validate state transition
    const currentStatus = batch.status;
    const allowedNextStates = validTransitions[currentStatus];

    if (!allowedNextStates.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition from ${currentStatus} to ${newStatus}. Allowed: ${allowedNextStates.join(', ')}`,
        400
      );
    }

    // 3. Validate batch has products
    if (batch.products.length === 0) {
      throw new AppError('Cannot update status of empty batch', 400);
    }

    // 4. Update batch status
    const updatedBatch = await tx.productBatch.update({
      where: { id: batchId },
      data: {
        status: newStatus,
        notes: notes || batch.status,
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    });

    logger.info(`Batch ${batchId} status updated from ${currentStatus} to ${newStatus}`);

    return updatedBatch;
  });
};

/**
 * Mark batch as ready for shipment with detailed shipping information
 */
export const markBatchReadyForShipment = async (
  producerId: string,
  batchId: string,
  shippingInfo: {
    destinationType: string;
    destination: {
      name: string;
      address: string;
      contactPerson: string;
      phone: string;
      email?: string;
    };
    shippingMethod: string;
    estimatedShipDate: string;
  }
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership and status
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        products: {
          select: {
            productId: true,
          },
        },
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to update this batch', 403);
    }

    // Only allow REGISTERED or QUALITY_CHECKED batches to be marked ready for shipment
    if (batch.status !== BatchStatus.REGISTERED && batch.status !== BatchStatus.QUALITY_CHECKED) {
      throw new AppError(
        `Batch must be in REGISTERED or QUALITY_CHECKED status. Current status: ${batch.status}`,
        400
      );
    }

    // Validate batch has products
    if (batch.products.length === 0) {
      throw new AppError('Cannot mark empty batch as ready for shipment', 400);
    }

    // 2. Update batch with shipment information
    const updatedBatch = await tx.productBatch.update({
      where: { id: batchId },
      data: {
        status: BatchStatus.READY_FOR_SHIPMENT,
        destinationType: shippingInfo.destinationType,
        destinationName: shippingInfo.destination.name,
        destinationAddress: shippingInfo.destination.address,
        destinationContactPerson: shippingInfo.destination.contactPerson,
        destinationPhone: shippingInfo.destination.phone,
        destinationEmail: shippingInfo.destination.email || null,
        shippingMethod: shippingInfo.shippingMethod,
        estimatedShipDate: shippingInfo.estimatedShipDate ? new Date(shippingInfo.estimatedShipDate) : null,
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    });

    logger.info(`Batch ${batchId} marked as ready for shipment to ${shippingInfo.destination.name}`);

    return updatedBatch;
  });
};

/**
 * Mark batch as shipped with tracking details
 */
export const markBatchAsShipped = async (
  producerId: string,
  batchId: string,
  shippingDetails: any
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership and status
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        products: {
          select: {
            productId: true,
          },
        },
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to ship this batch', 403);
    }

    if (batch.status !== BatchStatus.READY_FOR_SHIPMENT) {
      throw new AppError('Batch must be in READY_FOR_SHIPMENT status to ship', 400);
    }

    // 2. Get existing destination details and merge with shipping info
    let existingDetails = {};
    try {
      const batchWithDetails = await tx.productBatch.findUnique({
        where: { id: batchId },
        select: { destinationDetails: true },
      });
      if (batchWithDetails?.destinationDetails) {
        existingDetails = JSON.parse(batchWithDetails.destinationDetails);
      }
    } catch (e) {
      // If parsing fails, start with empty object
      existingDetails = {};
    }

    const updatedDetails = {
      ...existingDetails,
      shippingDetails,
      shippedAt: new Date().toISOString(),
    };

    // 3. Update batch status and add shipping details
    const updatedBatch = await tx.productBatch.update({
      where: { id: batchId },
      data: {
        status: BatchStatus.SHIPPED,
        destinationDetails: JSON.stringify(updatedDetails),
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                productType: true,
                status: true,
              },
            },
          },
        },
      },
    });

    // 4. Optionally update all products in batch to SHIPPED status
    await tx.product.updateMany({
      where: {
        id: { in: batch.products.map(p => p.productId) },
      },
      data: {
        status: 'SHIPPED',
        updatedAt: new Date(),
      },
    });

    logger.info(`Batch ${batchId} marked as shipped`);

    return updatedBatch;
  });
};

/**
 * Delete a batch (only if in DRAFT status)
 */
export const deleteBatch = async (producerId: string, batchId: string) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check batch ownership and status
    const batch = await tx.productBatch.findUnique({
      where: { id: batchId },
      select: {
        id: true,
        createdBy: true,
        status: true,
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.createdBy !== producerId) {
      throw new AppError('You do not have permission to delete this batch', 403);
    }

    if (batch.status !== BatchStatus.DRAFT) {
      throw new AppError('Can only delete batches in DRAFT status', 400);
    }

    // 2. Delete batch products first (due to foreign key)
    await tx.batchProduct.deleteMany({
      where: { batchId: batchId },
    });

    // 3. Delete batch
    await tx.productBatch.delete({
      where: { id: batchId },
    });

    logger.info(`Batch deleted: ${batchId} by user ${producerId}`);

    return { message: 'Batch deleted successfully' };
  });
};

/**
 * Get batch statistics for producer
 */
export const getBatchStatistics = async (producerId: string) => {
  const [totalBatches, statusCounts, recentBatches] = await Promise.all([
    // Total batches
    prisma.productBatch.count({
      where: { createdBy: producerId },
    }),

    // Count by status
    prisma.productBatch.groupBy({
      by: ['status'],
      where: { createdBy: producerId },
      _count: {
        status: true,
      },
    }),

    // Recent batches
    prisma.productBatch.findMany({
      where: { createdBy: producerId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        batchName: true,
        batchCode: true,
        status: true,
        totalQuantity: true,
        createdAt: true,
      },
    }),
  ]);

  const byStatus = statusCounts.reduce((acc, item) => {
    acc[item.status] = item._count.status;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalBatches,
    byStatus,
    recentBatches,
  };
};
