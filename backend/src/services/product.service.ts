import prisma from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { Prisma } from '@prisma/client';
import logger from '../utils/logger';
import { blockchainService } from './blockchain.service';

interface CreateFromHarvestInput {
  harvestId: string;
  quantity: number;
  name: string;
  description?: string;
  category: string;
  pricePerUnit: number;
  certifications?: string[];
  images?: string[];
  expiryDate?: Date;
}

interface CreateProductInput {
  name: string;
  description?: string;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  qualityGrade?: string;
  certifications?: string[];
  images?: string[];
  expiryDate?: Date;
}

interface UpdateProductInput {
  name?: string;
  description?: string;
  quantity?: number;
  pricePerUnit?: number;
  status?: string;
  qualityGrade?: string;
  certifications?: string[];
  images?: string[];
  expiryDate?: Date;
}

interface ListProductsFilters {
  category?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  qualityGrade?: string;
  page?: number;
  limit?: number;
}

/**
 * Helper function to register product on blockchain asynchronously
 * This runs in the background and doesn't block the API response
 */
const registerProductOnBlockchain = async (productId: string): Promise<void> => {
  try {
    // Get complete product data with harvest
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        harvest: true,
      },
    });

    if (!product) {
      logger.error(`Product ${productId} not found for blockchain registration`);
      return;
    }

    // Skip if already registered
    if (product.isBlockchainVerified) {
      logger.info(`Product ${productId} already registered on blockchain`);
      return;
    }

    logger.info(`Starting blockchain registration for product ${productId}...`);

    // Prepare location string from coordinates or use default
    const farmLocation = product.farmLatitude && product.farmLongitude
      ? `${product.farmLatitude},${product.farmLongitude}`
      : product.farmName;

    // Get quantity and unit from harvest if available
    const quantity = product.harvest ? parseFloat(product.harvest.quantity.toString()) : 1;
    const unit = product.harvest?.unit || 'unit';

    // Register on blockchain
    const result = await blockchainService.registerProduct({
      productId: product.id,
      name: product.name,
      category: product.productType.toString(),
      batchNumber: product.batchNumber,
      quantity: quantity,
      unit: unit,
      pricePerUnit: 0, // Not available in schema, using 0
      farmName: product.farmName,
      farmerName: product.farmerName,
      farmLocation: farmLocation,
      harvestDate: Math.floor(new Date(product.harvestDate).getTime() / 1000),
      farmingMethod: product.farmingMethod,
      qualityGrade: product.qualityGrade || 'A',
    });

    // Update product with blockchain data
    await prisma.product.update({
      where: { id: productId },
      data: {
        blockchainHash: result.hash,
        blockchainTxHash: result.txHash,
        isBlockchainVerified: true,
        blockchainTimestamp: new Date(),
        blockchainNetwork: process.env.BLOCKCHAIN_NETWORK || 'localhost',
      },
    });

    logger.info(`✅ Product ${productId} successfully registered on blockchain. TX: ${result.txHash}`);
  } catch (error: any) {
    logger.error(`❌ Failed to register product ${productId} on blockchain:`, error.message);
    // Don't throw - let product creation succeed even if blockchain fails
  }
};

export const createProductFromHarvest = async (
  producerId: string,
  input: CreateFromHarvestInput
) => {
  const { harvestId, quantity, name, description, category } = input;

  // Start transaction
  return await prisma.$transaction(async (tx) => {
    // 1. Fetch and validate harvest
    const harvest = await tx.harvest.findUnique({
      where: { id: harvestId },
      select: {
        id: true,
        farmerId: true,
        quantity: true,
        unit: true,
        qualityGrade: true,
        status: true,
        totalConverted: true,
        cropType: true,
        harvestDate: true,
        fieldName: true,
        farmer: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!harvest) {
      throw new AppError('Harvest not found', 404);
    }

    if (harvest.farmerId !== producerId) {
      throw new AppError('You do not have permission to convert this harvest', 403);
    }

    if (harvest.status === 'ARCHIVED') {
      throw new AppError('Cannot convert archived harvest', 400);
    }

    // Calculate available quantity
    const availableQuantity = parseFloat(harvest.quantity.toString()) - parseFloat(harvest.totalConverted.toString());

    if (quantity > availableQuantity) {
      throw new AppError(
        `Insufficient harvest quantity. Available: ${availableQuantity} ${harvest.unit}, Requested: ${quantity}`,
        400
      );
    }

    // Generate unique batch number
    const batchNumber = `BAT-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // 2. Create product
    const product = await tx.product.create({
      data: {
        name,
        description,
        productType: category as any,
        batchNumber,
        currentOwnerId: producerId,
        status: 'READY_PRODUCT',
        qrCode: `QR-${batchNumber}`,
        farmName: harvest.fieldName,
        farmerName: `${harvest.farmer.firstName} ${harvest.farmer.lastName}`,
        harvestDate: harvest.harvestDate,
        farmingMethod: 'CONVENTIONAL',
        harvestId,
        producedBy: producerId,
      },
      include: {
        currentOwner: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        harvest: {
          select: {
            id: true,
            cropType: true,
            harvestDate: true,
            qualityGrade: true,
          },
        },
      },
    });

    // 3. Update harvest
    const newTotalConverted = parseFloat(harvest.totalConverted.toString()) + quantity;
    const newAvailableQuantity = parseFloat(harvest.quantity.toString()) - newTotalConverted;

    await tx.harvest.update({
      where: { id: harvestId },
      data: {
        totalConverted: new Prisma.Decimal(newTotalConverted),
        status: newAvailableQuantity <= 0 ? 'CONVERTED' : harvest.status,
      },
    });

    logger.info(`Product created from harvest: ${product.id} by ${producerId}`);

    // Register on blockchain asynchronously (don't wait for completion)
    setImmediate(() => {
      registerProductOnBlockchain(product.id).catch(err => {
        logger.error(`Blockchain registration background task failed for product ${product.id}:`, err);
      });
    });

    return product;
  });
};

export const createProduct = async (
  producerId: string,
  input: CreateProductInput
) => {
  const { name, description, category } = input;

  // Generate unique batch number
  const batchNumber = `BAT-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

  const product = await prisma.product.create({
    data: {
      name,
      description,
      productType: category as any,
      batchNumber,
      currentOwnerId: producerId,
      status: 'READY_PRODUCT',
      qrCode: `QR-${batchNumber}`,
      farmName: 'Direct Product',
      farmerName: 'Producer',
      harvestDate: new Date(),
      farmingMethod: 'CONVENTIONAL',
      producedBy: producerId,
    },
    include: {
      currentOwner: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  logger.info(`Product created directly: ${product.id} by ${producerId}`);

  // Register on blockchain asynchronously (don't wait for completion)
  setImmediate(() => {
    registerProductOnBlockchain(product.id).catch(err => {
      logger.error(`Blockchain registration background task failed for product ${product.id}:`, err);
    });
  });

  return product;
};

export const listProducts = async (
  producerId: string,
  filters: ListProductsFilters
) => {
  const {
    category,
    status,
    page = 1,
    limit = 10,
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    producedBy: producerId,
  };

  if (category) {
    where.productType = category;
  }

  if (status) {
    where.status = status;
  }

  // Execute queries in parallel
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        harvest: {
          select: {
            id: true,
            cropType: true,
            harvestDate: true,
          },
        },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProduct = async (
  producerId: string,
  productId: string
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      currentOwner: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      producer: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      harvest: {
        select: {
          id: true,
          cropType: true,
          harvestDate: true,
          qualityGrade: true,
          fieldName: true,
        },
      },
      batches: {
        select: {
          id: true,
          batchId: true,
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.producedBy !== producerId) {
    throw new AppError('You do not have permission to view this product', 403);
  }

  return product;
};

export const updateProduct = async (
  producerId: string,
  productId: string,
  input: UpdateProductInput
) => {
  // Check if product exists and belongs to producer
  const existingProduct = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, producedBy: true },
  });

  if (!existingProduct) {
    throw new AppError('Product not found', 404);
  }

  if (existingProduct.producedBy !== producerId) {
    throw new AppError('You do not have permission to update this product', 403);
  }

  // Build update data
  const updateData: any = {};

  if (input.name !== undefined) updateData.name = input.name;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.status !== undefined) updateData.status = input.status;

  // Update product
  const product = await prisma.product.update({
    where: { id: productId },
    data: updateData,
    include: {
      currentOwner: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      harvest: {
        select: {
          id: true,
          cropType: true,
          harvestDate: true,
        },
      },
    },
  });

  logger.info(`Product updated: ${productId} by ${producerId}`);

  return product;
};

export const deleteProduct = async (
  producerId: string,
  productId: string
) => {
  // Check if product exists and belongs to producer
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      producedBy: true,
      batches: {
        select: { id: true },
      },
      orderItems: {
        select: { id: true },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.producedBy !== producerId) {
    throw new AppError('You do not have permission to delete this product', 403);
  }

  // Check if product is in any batch
  if (product.batches.length > 0) {
    throw new AppError('Cannot delete product that is part of a batch', 400);
  }

  // Check if product has any orders
  if (product.orderItems.length > 0) {
    throw new AppError('Cannot delete product with existing orders', 400);
  }

  // Delete product
  await prisma.product.delete({
    where: { id: productId },
  });

  logger.info(`Product deleted: ${productId} by ${producerId}`);

  return { message: 'Product deleted successfully' };
};

/**
 * Get product for public view (traceability) - no ownership check
 */
export const getProductPublic = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      currentOwner: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      producer: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      harvest: {
        select: {
          id: true,
          cropType: true,
          harvestDate: true,
          qualityGrade: true,
          fieldName: true,
        },
      },
      batches: {
        select: {
          id: true,
          batchId: true,
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // No ownership check - this is for public access via QR code
  return product;
};

