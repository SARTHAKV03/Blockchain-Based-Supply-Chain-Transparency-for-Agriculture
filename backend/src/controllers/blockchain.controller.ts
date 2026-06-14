import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { blockchainService } from '../services/blockchain.service';
import { qrService } from '../services/qr.service';
import { blockchainMonitoringService } from '../services/blockchain-monitoring.service';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

/**
 * Register a product on the blockchain
 * POST /api/blockchain/register/product/:id
 */
export const registerProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    // Get product from database with related harvest data
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        harvest: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if already registered
    if (product.isBlockchainVerified) {
      return res.status(400).json({
        success: false,
        message: 'Product already registered on blockchain',
        data: {
          blockchainHash: product.blockchainHash,
          blockchainTxHash: product.blockchainTxHash,
        },
      });
    }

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
      category: product.productType, // Map productType to category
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
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        blockchainHash: result.hash,
        blockchainTxHash: result.txHash,
        isBlockchainVerified: true,
        blockchainTimestamp: new Date(),
        blockchainNetwork: process.env.BLOCKCHAIN_NETWORK || 'localhost',
      },
    });

    logger.info(`Product ${id} registered on blockchain: ${result.txHash}`);

    return res.status(200).json({
      success: true,
      message: 'Product registered on blockchain successfully',
      data: {
        product: updatedProduct,
        blockchain: result,
      },
    });
  } catch (error: any) {
    logger.error(`Error registering product on blockchain: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to register product on blockchain',
    });
  }
};

/**
 * Register a batch on the blockchain
 * POST /api/blockchain/register/batch/:id
 */
export const registerBatch = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    // Get batch from database with products
    const batch = await prisma.productBatch.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: true
          }
        },
      },
    });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found',
      });
    }

    // Check if already registered
    if (batch.isBlockchainVerified) {
      return res.status(400).json({
        success: false,
        message: 'Batch already registered on blockchain',
        data: {
          blockchainHash: batch.blockchainHash,
          blockchainTxHash: batch.blockchainTxHash,
        },
      });
    }

    // Get product IDs from BatchProduct relation
    const productIds = batch.products.map((bp) => bp.productId);

    // Register on blockchain
    const result = await blockchainService.registerBatch({
      batchId: batch.id,
      batchNumber: batch.batchCode, // Use batchCode as batchNumber
      totalQuantity: parseFloat(batch.totalQuantity.toString()),
      productIds,
      destinationType: batch.destinationType || 'WAREHOUSE',
      destination: batch.destinationDetails || '',
      status: batch.status,
      createdAt: Math.floor(new Date(batch.createdAt).getTime() / 1000),
    });

    // Update batch with blockchain data
    const updatedBatch = await prisma.productBatch.update({
      where: { id },
      data: {
        blockchainHash: result.hash,
        blockchainTxHash: result.txHash,
        isBlockchainVerified: true,
        blockchainTimestamp: new Date(),
      },
    });

    logger.info(`Batch ${id} registered on blockchain: ${result.txHash}`);

    return res.status(200).json({
      success: true,
      message: 'Batch registered on blockchain successfully',
      data: {
        batch: updatedBatch,
        blockchain: result,
      },
    });
  } catch (error: any) {
    logger.error(`Error registering batch on blockchain: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to register batch on blockchain',
    });
  }
};

/**
 * Record a supply chain event on blockchain
 * POST /api/blockchain/event/:eventId
 */
export const recordEvent = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { eventId } = req.params;

    // Get event from database with related data
    const event = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
      include: {
        product: true,
        performer: true,
        organization: true,
      },
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if already registered
    if (event.isBlockchainVerified) {
      return res.status(400).json({
        success: false,
        message: 'Event already registered on blockchain',
        data: {
          blockchainHash: event.blockchainHash,
          blockchainTxHash: event.blockchainTxHash,
        },
      });
    }

    // Get performer role from user
    const performerRole = event.performer.role || 'UNKNOWN';

    // Record event on blockchain with all 11 required fields
    const result = await blockchainService.recordEvent({
      eventId: event.id,
      entityType: 'PRODUCT',
      entityId: event.productId,
      eventType: event.eventType,
      description: event.description || '',
      location: event.location || '',
      latitude: event.latitude?.toString() || '0',
      longitude: event.longitude?.toString() || '0',
      performedBy: `${event.performer.firstName} ${event.performer.lastName}`,
      performedByRole: performerRole,
      eventDate: Math.floor(new Date(event.eventDate).getTime() / 1000),
    });

    // Update event with blockchain data
    await prisma.supplyChainEvent.update({
      where: { id: eventId },
      data: {
        blockchainHash: result.hash,
        blockchainTxHash: result.txHash,
        isBlockchainVerified: true,
      },
    });

    logger.info(`Event ${eventId} recorded on blockchain: ${result.txHash}`);

    return res.status(200).json({
      success: true,
      message: 'Event recorded on blockchain successfully',
      data: {
        blockchain: result,
      },
    });
  } catch (error: any) {
    logger.error(`Error recording event on blockchain: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to record event on blockchain',
    });
  }
};

/**
 * Verify a product on blockchain
 * GET /api/blockchain/verify/product/:id
 */
export const verifyProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Get product from database
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Verify on blockchain
    const isVerified = await blockchainService.verifyProduct(id);

    // Get blockchain data if verified
    let blockchainData = null;
    if (isVerified) {
      blockchainData = await blockchainService.getProductFromBlockchain(id);
      
      // Convert all BigInt values to strings for JSON serialization
      blockchainData = JSON.parse(JSON.stringify(blockchainData, (_key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      ));
    }

    return res.status(200).json({
      success: true,
      message: 'Product verification completed',
      data: {
        isVerified,
        database: {
          blockchainHash: product.blockchainHash,
          blockchainTxHash: product.blockchainTxHash,
          isBlockchainVerified: product.isBlockchainVerified,
        },
        blockchain: blockchainData,
      },
    });
  } catch (error: any) {
    logger.error(`Error verifying product: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to verify product',
    });
  }
};

/**
 * Get product data from blockchain
 * GET /api/blockchain/product/:id
 */
export const getProductFromBlockchain = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const productData = await blockchainService.getProductFromBlockchain(id);

    return res.status(200).json({
      success: true,
      message: 'Product data retrieved from blockchain',
      data: productData,
    });
  } catch (error: any) {
    logger.error(`Error getting product from blockchain: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get product from blockchain',
    });
  }
};

/**
 * Get product timeline from blockchain
 * GET /api/blockchain/product/:id/history
 */
export const getProductHistory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const timeline = await blockchainService.getProductTimeline(id);

    return res.status(200).json({
      success: true,
      message: 'Product timeline retrieved from blockchain',
      data: timeline,
    });
  } catch (error: any) {
    logger.error(`Error getting product timeline: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get product timeline',
    });
  }
};

/**
 * Get batch data from blockchain
 * GET /api/blockchain/batch/:id
 */
export const getBatchFromBlockchain = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const batchData = await blockchainService.getBatchFromBlockchain(id);
    const products = await blockchainService.getBatchProducts(id);

    return res.status(200).json({
      success: true,
      message: 'Batch data retrieved from blockchain',
      data: {
        ...batchData,
        products,
      },
    });
  } catch (error: any) {
    logger.error(`Error getting batch from blockchain: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get batch from blockchain',
    });
  }
};

/**
 * Get transaction details
 * GET /api/blockchain/transaction/:txHash
 */
export const getTransaction = async (req: Request, res: Response) => {
  try {
    const { txHash } = req.params;

    // Get from database
    const dbTransaction = await prisma.blockchainTransaction.findFirst({
      where: { transactionHash: txHash },
    });

    // Get status from blockchain
    const blockchainStatus = await blockchainService.getTransactionStatus(txHash);

    return res.status(200).json({
      success: true,
      message: 'Transaction details retrieved',
      data: {
        database: dbTransaction,
        blockchainStatus,
      },
    });
  } catch (error: any) {
    logger.error(`Error getting transaction: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get transaction details',
    });
  }
};

/**
 * Get all transactions for an entity
 * GET /api/blockchain/transactions/:entityId
 */
export const getEntityTransactions = async (req: Request, res: Response) => {
  try {
    const { entityId } = req.params;
    const { entityType } = req.query;

    const transactions = await prisma.blockchainTransaction.findMany({
      where: {
        entityId,
        ...(entityType && { entityType: entityType as string }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Entity transactions retrieved',
      data: transactions,
    });
  } catch (error: any) {
    logger.error(`Error getting entity transactions: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get entity transactions',
    });
  }
};

/**
 * Get blockchain network information
 * GET /api/blockchain/network
 */
export const getNetworkInfo = async (_req: Request, res: Response) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();

    return res.status(200).json({
      success: true,
      message: 'Network information retrieved',
      data: networkInfo,
    });
  } catch (error: any) {
    logger.error(`Error getting network info: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get network information',
    });
  }
};

/**
 * Blockchain health check
 * GET /api/blockchain/health
 */
export const healthCheck = async (_req: Request, res: Response) => {
  try {
    const isHealthy = await blockchainService.healthCheck();

    return res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      message: isHealthy ? 'Blockchain service is healthy' : 'Blockchain service is unavailable',
    });
  } catch (error: any) {
    logger.error(`Blockchain health check failed: ${error.message}`);
    return res.status(503).json({
      success: false,
      message: 'Blockchain service is unavailable',
    });
  }
};

// ============================================
// QR CODE OPERATIONS
// ============================================

/**
 * Generate QR code for a product
 * GET /api/blockchain/qr/product/:id
 */
export const generateProductQR = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { format } = req.query;

    // Generate QR code
    const qrCode = format === 'url'
      ? await qrService.generateProductQRWithURL(id)
      : await qrService.generateProductQR(id);

    return res.status(200).json({
      success: true,
      message: 'QR code generated successfully',
      data: {
        qrCode, // Data URL format
        productId: id,
      },
    });
  } catch (error: any) {
    logger.error(`Error generating QR code: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate QR code',
    });
  }
};

/**
 * Verify product using QR code data
 * POST /api/blockchain/verify/qr
 */
export const verifyQRCode = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR data is required',
      });
    }

    // Verify QR code
    const verificationResult = await qrService.verifyQRCode(qrData);

    return res.status(200).json({
      success: true,
      message: 'QR code verified',
      data: verificationResult,
    });
  } catch (error: any) {
    logger.error(`Error verifying QR code: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to verify QR code',
    });
  }
};

/**
 * Get QR code information for a product
 * GET /api/blockchain/qr/info/:id
 */
export const getQRInfo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const qrInfo = await qrService.getQRInfo(id);

    return res.status(200).json({
      success: true,
      message: 'QR information retrieved',
      data: qrInfo,
    });
  } catch (error: any) {
    logger.error(`Error getting QR info: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get QR information',
    });
  }
};

/**
 * Regenerate QR codes for all products
 * POST /api/blockchain/qr/regenerate-all
 */
export const regenerateAllQRCodes = async (_req: Request, res: Response) => {
  try {
    const result = await qrService.regenerateAllQRCodes();

    return res.status(200).json({
      success: true,
      message: 'QR codes regenerated',
      data: result,
    });
  } catch (error: any) {
    logger.error(`Error regenerating QR codes: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to regenerate QR codes',
    });
  }
};

// ============================================================================
// MONITORING & DASHBOARD ENDPOINTS
// ============================================================================

/**
 * Get blockchain statistics
 * GET /api/blockchain/statistics
 */
export const getStatistics = async (_req: Request, res: Response) => {
  try {
    const statistics = await blockchainMonitoringService.getStatistics();

    return res.status(200).json({
      success: true,
      message: 'Statistics retrieved successfully',
      data: statistics,
    });
  } catch (error: any) {
    logger.error(`Error getting blockchain statistics: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get blockchain statistics',
    });
  }
};

/**
 * Get recent transactions
 * GET /api/blockchain/transactions/recent
 */
export const getRecentTransactions = async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

    const transactions = await blockchainMonitoringService.getRecentTransactions(limit);

    return res.status(200).json({
      success: true,
      message: 'Recent transactions retrieved successfully',
      data: transactions,
    });
  } catch (error: any) {
    logger.error(`Error getting recent transactions: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get recent transactions',
    });
  }
};

/**
 * Get complete dashboard data
 * GET /api/blockchain/dashboard
 */
export const getDashboard = async (_req: Request, res: Response) => {
  try {
    const dashboardData = await blockchainMonitoringService.getDashboard();

    return res.status(200).json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: dashboardData,
    });
  } catch (error: any) {
    logger.error(`Error getting dashboard data: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get dashboard data',
    });
  }
};

/**
 * Get transaction details by hash
 * GET /api/blockchain/transactions/:txHash
 */
export const getTransactionDetailsByHash = async (req: Request, res: Response) => {
  try {
    const { txHash } = req.params;

    const transaction = await blockchainMonitoringService.getTransactionDetails(txHash);

    return res.status(200).json({
      success: true,
      message: 'Transaction details retrieved successfully',
      data: transaction,
    });
  } catch (error: any) {
    logger.error(`Error getting transaction details: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get transaction details',
    });
  }
};

/**
 * Get blockchain alerts
 * GET /api/blockchain/alerts
 */
export const getAlerts = async (_req: Request, res: Response) => {
  try {
    const alerts = await blockchainMonitoringService.getAlerts();

    return res.status(200).json({
      success: true,
      message: 'Alerts retrieved successfully',
      data: alerts,
    });
  } catch (error: any) {
    logger.error(`Error getting alerts: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get alerts',
    });
  }
};

/**
 * Get statistics by date range
 * GET /api/blockchain/statistics/range?start=YYYY-MM-DD&end=YYYY-MM-DD
 */
export const getStatisticsByDateRange = async (req: Request, res: Response) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: 'Start and end dates are required',
      });
    }

    const startDate = new Date(start as string);
    const endDate = new Date(end as string);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format',
      });
    }

    const statistics = await blockchainMonitoringService.getStatisticsByDateRange(
      startDate,
      endDate
    );

    return res.status(200).json({
      success: true,
      message: 'Statistics retrieved successfully',
      data: statistics,
    });
  } catch (error: any) {
    logger.error(`Error getting statistics by date range: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to get statistics by date range',
    });
  }
};
