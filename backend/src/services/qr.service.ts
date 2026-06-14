import QRCode from 'qrcode';
import { PrismaClient } from '@prisma/client';
import { blockchainService } from './blockchain.service';
import logger from '../utils/logger';

const prisma = new PrismaClient();

// QR Code Data Structure
interface QRCodeData {
  type: 'agrichain-product';
  version: string;
  productId: string;
  batchNumber: string;
  blockchain?: {
    hash: string;
    txHash: string;
    network: string;
    timestamp: string;
    verified: boolean;
  };
}

// Verification Result
interface VerificationResult {
  verified: boolean;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  product: any;
  farmer: {
    name: string;
    farmName: string;
    location: string;
  };
  blockchain?: {
    registeredOn: Date | null;
    transactionHash: string | null;
    blockNumber: number | null;
    confirmations: number;
    verified: boolean;
  };
  journey: Array<{
    stage: string;
    date: Date;
    location: string;
    verifiedOnBlockchain: boolean;
    metadata?: any;
  }>;
  dataIntegrity: {
    databaseMatch: boolean;
    blockchainMatch: boolean;
    message: string;
  };
}

/**
 * QR Code Service - Enhanced with Blockchain Integration
 * 
 * Generates QR codes with embedded blockchain verification data
 * and provides verification services for consumers
 */
export class QRService {
  private readonly QR_VERSION = '2.0'; // Enhanced version with blockchain
  private readonly BASE_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

  /**
   * Generate QR code for a product with blockchain data
   */
  async generateProductQR(productId: string): Promise<string> {
    try {
      // Fetch product with blockchain data
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: {
          id: true,
          name: true,
          batchNumber: true,
          blockchainHash: true,
          blockchainTxHash: true,
          blockchainNetwork: true,
          blockchainTimestamp: true,
          isBlockchainVerified: true,
        },
      });

      if (!product) {
        throw new Error('Product not found');
      }

      // Build QR data structure
      const qrData: QRCodeData = {
        type: 'agrichain-product',
        version: this.QR_VERSION,
        productId: product.id,
        batchNumber: product.batchNumber,
      };

      // Add blockchain data if available
      if (product.isBlockchainVerified && product.blockchainHash) {
        qrData.blockchain = {
          hash: product.blockchainHash,
          txHash: product.blockchainTxHash || '',
          network: product.blockchainNetwork || 'localhost',
          timestamp: product.blockchainTimestamp?.toISOString() || '',
          verified: product.isBlockchainVerified,
        };
      }

      // Generate QR code as Data URL
      const qrCodeDataURL: string = await QRCode.toDataURL(JSON.stringify(qrData), {
        errorCorrectionLevel: 'H', // High error correction
        type: 'image/png',
        margin: 1,
        width: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      } as any);

      logger.info(`QR code generated for product ${productId}`);

      return qrCodeDataURL;
    } catch (error: any) {
      logger.error(`Failed to generate QR code for product ${productId}:`, error);
      throw new Error(`QR code generation failed: ${error.message}`);
    }
  }

  /**
   * Generate QR code with verification URL
   */
  async generateProductQRWithURL(productId: string): Promise<string> {
    try {
      const verificationURL = `${this.BASE_URL}/verify/${productId}`;

      // Generate QR code with URL
      const qrCodeDataURL: string = await QRCode.toDataURL(verificationURL, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        margin: 2,
        width: 300,
      } as any);

      return qrCodeDataURL;
    } catch (error: any) {
      logger.error(`Failed to generate QR URL for product ${productId}:`, error);
      throw new Error(`QR URL generation failed: ${error.message}`);
    }
  }

  /**
   * Decode QR code data from JSON string
   */
  decodeQRData(qrDataString: string): QRCodeData {
    try {
      const data = JSON.parse(qrDataString);

      // Validate structure
      if (data.type !== 'agrichain-product') {
        throw new Error('Invalid QR code type');
      }

      return data as QRCodeData;
    } catch (error: any) {
      throw new Error(`Failed to decode QR data: ${error.message}`);
    }
  }

  /**
   * Verify product using QR code data
   */
  async verifyQRCode(qrDataString: string): Promise<VerificationResult> {
    try {
      // Decode QR data
      const qrData = this.decodeQRData(qrDataString);

      // Fetch product from database
      const product = await this.getProductDetails(qrData.productId);

      if (!product) {
        return this.createFailedVerification('Product not found in database');
      }

      // Construct location from coordinates or use farm name
      const farmLocation = product.farmLatitude && product.farmLongitude
        ? `${product.farmLatitude},${product.farmLongitude}`
        : product.farmName || 'Unknown';

      // Initialize verification result
      const result: VerificationResult = {
        verified: false,
        confidence: 'NONE',
        product: this.formatProductData(product),
        farmer: {
          name: product.farmerName || 'Unknown',
          farmName: product.farmName || 'Unknown',
          location: farmLocation,
        },
        journey: [],
        dataIntegrity: {
          databaseMatch: false,
          blockchainMatch: false,
          message: '',
        },
      };

      // Check if product has blockchain data
      if (!product.isBlockchainVerified || !product.blockchainHash) {
        result.confidence = 'LOW';
        result.dataIntegrity.message = 'Product not registered on blockchain';
        result.dataIntegrity.databaseMatch = true;
        
        // Still get journey from database
        result.journey = await this.getProductJourney(product.id);
        
        return result;
      }

      // Verify on blockchain
      try {
        const isVerifiedOnChain = await blockchainService.verifyProduct(qrData.productId);

        if (isVerifiedOnChain) {
          // Fetch blockchain data
          const blockchainData = await blockchainService.getProductFromBlockchain(qrData.productId);

          // Compare data integrity
          const integrityCheck = this.compareDataIntegrity(product, blockchainData);

          result.blockchain = {
            registeredOn: product.blockchainTimestamp,
            transactionHash: product.blockchainTxHash,
            blockNumber: null, // Could query from blockchain
            confirmations: 1000, // Placeholder
            verified: true,
          };

          result.dataIntegrity = integrityCheck;
          result.verified = integrityCheck.blockchainMatch;
          result.confidence = integrityCheck.blockchainMatch ? 'HIGH' : 'MEDIUM';
        } else {
          result.confidence = 'LOW';
          result.dataIntegrity.message = 'Product not found on blockchain';
        }
      } catch (blockchainError: any) {
        logger.error('Blockchain verification failed:', blockchainError);
        result.confidence = 'MEDIUM';
        result.dataIntegrity.message = 'Blockchain unavailable, database verification only';
        result.dataIntegrity.databaseMatch = true;
      }

      // Get product journey (supply chain events)
      result.journey = await this.getProductJourney(product.id);

      return result;
    } catch (error: any) {
      logger.error('QR verification failed:', error);
      throw new Error(`Verification failed: ${error.message}`);
    }
  }

  /**
   * Get complete product details from database
   */
  private async getProductDetails(productId: string) {
    return await prisma.product.findUnique({
      where: { id: productId },
      include: {
        harvest: {
          select: {
            cropType: true,
            harvestDate: true,
            qualityGrade: true,
          },
        },
        currentOwner: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Format product data for response
   */
  private formatProductData(product: any) {
    return {
      id: product.id,
      name: product.name,
      batchNumber: product.batchNumber,
      category: product.productType,
      harvestDate: product.harvestDate,
      farmingMethod: product.farmingMethod,
      qualityGrade: product.harvest?.qualityGrade || 'N/A',
      status: product.status,
    };
  }

  /**
   * Compare database data with blockchain data
   */
  private compareDataIntegrity(dbProduct: any, blockchainProduct: any): {
    databaseMatch: boolean;
    blockchainMatch: boolean;
    message: string;
  } {
    try {
      // Check critical fields match
      const nameMatch = dbProduct.name === blockchainProduct.name;
      const batchMatch = dbProduct.batchNumber === blockchainProduct.batchNumber;
      const farmerMatch = dbProduct.farmerName === blockchainProduct.farmerName;

      const blockchainMatch = nameMatch && batchMatch && farmerMatch;

      return {
        databaseMatch: true,
        blockchainMatch,
        message: blockchainMatch
          ? 'Data integrity verified - database matches blockchain'
          : 'Warning: Data mismatch between database and blockchain',
      };
    } catch (error) {
      return {
        databaseMatch: true,
        blockchainMatch: false,
        message: 'Unable to verify data integrity',
      };
    }
  }

  /**
   * Get product journey (supply chain events)
   */
  private async getProductJourney(productId: string) {
    try {
      const events = await prisma.supplyChainEvent.findMany({
        where: { productId },
        orderBy: { createdAt: 'asc' },
        select: {
          eventType: true,
          location: true,
          createdAt: true,
          isBlockchainVerified: true,
          metadata: true,
        },
      });

      return events.map((event) => ({
        stage: event.eventType,
        date: event.createdAt,
        location: event.location || 'Unknown',
        verifiedOnBlockchain: event.isBlockchainVerified,
        metadata: event.metadata,
      }));
    } catch (error) {
      logger.error('Failed to fetch product journey:', error);
      return [];
    }
  }

  /**
   * Create a failed verification result
   */
  private createFailedVerification(message: string): VerificationResult {
    return {
      verified: false,
      confidence: 'NONE',
      product: null as any,
      farmer: {
        name: 'Unknown',
        farmName: 'Unknown',
        location: 'Unknown',
      },
      journey: [],
      dataIntegrity: {
        databaseMatch: false,
        blockchainMatch: false,
        message,
      },
    };
  }

  /**
   * Generate QR codes for all products missing them
   */
  async regenerateAllQRCodes(): Promise<{ success: number; failed: number }> {
    try {
      const products = await prisma.product.findMany({
        select: { id: true },
      });

      let success = 0;
      let failed = 0;

      for (const product of products) {
        try {
          await this.generateProductQR(product.id);
          success++;
        } catch (error) {
          failed++;
          logger.error(`Failed to regenerate QR for product ${product.id}`);
        }
      }

      logger.info(`QR regeneration complete: ${success} success, ${failed} failed`);

      return { success, failed };
    } catch (error: any) {
      throw new Error(`QR regeneration failed: ${error.message}`);
    }
  }

  /**
   * Get QR code information for a product
   */
  async getQRInfo(productId: string): Promise<{
    hasQR: boolean;
    hasBlockchain: boolean;
    qrData: QRCodeData | null;
  }> {
    try {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: {
          id: true,
          batchNumber: true,
          blockchainHash: true,
          blockchainTxHash: true,
          blockchainNetwork: true,
          blockchainTimestamp: true,
          isBlockchainVerified: true,
        },
      });

      if (!product) {
        return {
          hasQR: false,
          hasBlockchain: false,
          qrData: null,
        };
      }

      const qrData: QRCodeData = {
        type: 'agrichain-product',
        version: this.QR_VERSION,
        productId: product.id,
        batchNumber: product.batchNumber,
      };

      if (product.isBlockchainVerified && product.blockchainHash) {
        qrData.blockchain = {
          hash: product.blockchainHash,
          txHash: product.blockchainTxHash || '',
          network: product.blockchainNetwork || 'localhost',
          timestamp: product.blockchainTimestamp?.toISOString() || '',
          verified: product.isBlockchainVerified,
        };
      }

      return {
        hasQR: true,
        hasBlockchain: product.isBlockchainVerified,
        qrData,
      };
    } catch (error: any) {
      throw new Error(`Failed to get QR info: ${error.message}`);
    }
  }
}

// Export singleton instance
export const qrService = new QRService();
