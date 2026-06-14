import { PrismaClient } from '@prisma/client';
import { blockchainService } from './blockchain.service';
import logger from '../utils/logger';

const prisma = new PrismaClient();

interface BlockchainStatistics {
  products: {
    total: number;
    onChain: number;
    pending: number;
    failed: number;
    percentageOnChain: number;
  };
  batches: {
    total: number;
    onChain: number;
    percentageOnChain: number;
  };
  events: {
    total: number;
    onChain: number;
    byType: Record<string, number>;
  };
  transactions: {
    total: number;
    pending: number;
    confirmed: number;
    failed: number;
    totalGasUsed: string;
    averageGasUsed: string;
  };
  network: {
    name: string;
    chainId: string;
    blockNumber: number;
    gasPrice: string;
    isHealthy: boolean;
  };
  performance: {
    averageConfirmationTime: string;
    successRate: number;
  };
}

interface RecentTransaction {
  id: string;
  type: string;
  entityId: string;
  transactionHash: string;
  blockNumber: number;
  status: string;
  gasUsed: string;
  createdAt: Date;
  confirmedAt: Date | null;
  timeTaken?: string;
}

interface DashboardData {
  statistics: BlockchainStatistics;
  recentTransactions: RecentTransaction[];
  recentActivity: Array<{
    type: string;
    description: string;
    timestamp: Date;
    txHash: string;
  }>;
  alerts: Array<{
    level: 'info' | 'warning' | 'error';
    message: string;
    timestamp: Date;
  }>;
}

class BlockchainMonitoringService {
  /**
   * Get comprehensive blockchain statistics
   */
  async getStatistics(): Promise<BlockchainStatistics> {
    try {
      // Get product statistics
      const totalProducts = await prisma.product.count();
      const productsOnChain = await prisma.product.count({
        where: { isBlockchainVerified: true }
      });
      const productsPending = await prisma.blockchainTransaction.count({
        where: {
          entityType: 'PRODUCT',
          status: 'PENDING'
        }
      });
      const productsFailed = await prisma.blockchainTransaction.count({
        where: {
          entityType: 'PRODUCT',
          status: 'FAILED'
        }
      });

      // Get batch statistics
      const totalBatches = await prisma.productBatch.count();
      const batchesOnChain = await prisma.productBatch.count({
        where: { isBlockchainVerified: true }
      });

      // Get event statistics
      const totalEvents = await prisma.supplyChainEvent.count();
      const eventsOnChain = await prisma.supplyChainEvent.count({
        where: { isBlockchainVerified: true }
      });

      // Get events by type
      const eventsByType = await prisma.supplyChainEvent.groupBy({
        by: ['eventType'],
        _count: {
          eventType: true
        },
        where: {
          isBlockchainVerified: true
        }
      });

      const eventsByTypeMap: Record<string, number> = {};
      eventsByType.forEach((item) => {
        eventsByTypeMap[item.eventType] = item._count.eventType || 0;
      });

      // Get transaction statistics
      const totalTransactions = await prisma.blockchainTransaction.count();
      const pendingTransactions = await prisma.blockchainTransaction.count({
        where: { status: 'PENDING' }
      });
      const confirmedTransactions = await prisma.blockchainTransaction.count({
        where: { status: 'CONFIRMED' }
      });
      const failedTransactions = await prisma.blockchainTransaction.count({
        where: { status: 'FAILED' }
      });

      // Calculate total gas used (gasUsed is stored as String, so we can't aggregate directly)
      const confirmedTxWithGas = await prisma.blockchainTransaction.findMany({
        where: {
          status: 'CONFIRMED',
          gasUsed: {
            not: null
          }
        },
        select: {
          gasUsed: true
        }
      });

      let totalGasUsed = '0';
      let averageGasUsed = '0';
      
      if (confirmedTxWithGas.length > 0) {
        const gasValues = confirmedTxWithGas
          .map(tx => BigInt(tx.gasUsed || '0'))
          .filter(v => v > 0n);
        
        if (gasValues.length > 0) {
          const total = gasValues.reduce((sum, val) => sum + val, 0n);
          totalGasUsed = total.toString();
          averageGasUsed = (total / BigInt(gasValues.length)).toString();
        }
      }

      // Get network information
      let networkInfo;
      try {
        networkInfo = await blockchainService.getNetworkInfo();
      } catch (error) {
        logger.error('Failed to get network info:', error);
        networkInfo = {
          chainId: 'unknown',
          name: process.env.BLOCKCHAIN_NETWORK || 'localhost',
          blockNumber: 0,
          gasPrice: '0'
        };
      }

      // Check network health
      const isHealthy = await blockchainService.healthCheck();

      // Calculate performance metrics
      const confirmedTx = await prisma.blockchainTransaction.findMany({
        where: {
          status: 'CONFIRMED',
          confirmedAt: { not: null }
        },
        select: {
          createdAt: true,
          confirmedAt: true
        }
      });

      let averageConfirmationTime = '0';
      if (confirmedTx.length > 0) {
        const totalTime = confirmedTx.reduce((sum, tx) => {
          if (tx.confirmedAt) {
            const timeDiff = tx.confirmedAt.getTime() - tx.createdAt.getTime();
            return sum + timeDiff;
          }
          return sum;
        }, 0);
        averageConfirmationTime = `${Math.round(totalTime / confirmedTx.length / 1000)}s`;
      }

      const successRate = totalTransactions > 0
        ? Math.round((confirmedTransactions / totalTransactions) * 100)
        : 0;

      return {
        products: {
          total: totalProducts,
          onChain: productsOnChain,
          pending: productsPending,
          failed: productsFailed,
          percentageOnChain: totalProducts > 0
            ? Math.round((productsOnChain / totalProducts) * 100)
            : 0
        },
        batches: {
          total: totalBatches,
          onChain: batchesOnChain,
          percentageOnChain: totalBatches > 0
            ? Math.round((batchesOnChain / totalBatches) * 100)
            : 0
        },
        events: {
          total: totalEvents,
          onChain: eventsOnChain,
          byType: eventsByTypeMap
        },
        transactions: {
          total: totalTransactions,
          pending: pendingTransactions,
          confirmed: confirmedTransactions,
          failed: failedTransactions,
          totalGasUsed: totalGasUsed.toString(),
          averageGasUsed: averageGasUsed.toString()
        },
        network: {
          name: networkInfo.name,
          chainId: networkInfo.chainId,
          blockNumber: networkInfo.blockNumber,
          gasPrice: networkInfo.gasPrice,
          isHealthy
        },
        performance: {
          averageConfirmationTime,
          successRate
        }
      };

    } catch (error: any) {
      logger.error('Error getting blockchain statistics:', error);
      throw new Error(`Failed to get blockchain statistics: ${error.message}`);
    }
  }

  /**
   * Get recent transactions
   */
  async getRecentTransactions(limit: number = 20): Promise<RecentTransaction[]> {
    try {
      const transactions = await prisma.blockchainTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true,
          entityType: true,
          entityId: true,
          transactionHash: true,
          blockNumber: true,
          status: true,
          gasUsed: true,
          createdAt: true,
          confirmedAt: true
        }
      });

      return transactions.map(tx => ({
        ...tx,
        type: tx.entityType,
        gasUsed: tx.gasUsed || '0',
        timeTaken: tx.confirmedAt
          ? `${Math.round((tx.confirmedAt.getTime() - tx.createdAt.getTime()) / 1000)}s`
          : undefined
      }));

    } catch (error: any) {
      logger.error('Error getting recent transactions:', error);
      throw new Error(`Failed to get recent transactions: ${error.message}`);
    }
  }

  /**
   * Get recent blockchain activity with descriptions
   */
  async getRecentActivity(limit: number = 10): Promise<Array<{
    type: string;
    description: string;
    timestamp: Date;
    txHash: string;
  }>> {
    try {
      const transactions = await prisma.blockchainTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        where: {
          status: 'CONFIRMED'
        }
      });

      const activity = await Promise.all(
        transactions.map(async (tx) => {
          let description = '';
          let entityName = '';

          // Get entity details based on type
          if (tx.entityType === 'PRODUCT') {
            const product = await prisma.product.findUnique({
              where: { id: tx.entityId },
              select: { name: true, batchNumber: true }
            });
            entityName = product?.name || 'Unknown Product';
            description = `Product "${entityName}" (${product?.batchNumber}) registered on blockchain`;
          } else if (tx.entityType === 'BATCH') {
            const batch = await prisma.productBatch.findUnique({
              where: { id: tx.entityId },
              select: { batchName: true }
            });
            entityName = batch?.batchName || 'Unknown Batch';
            description = `Batch "${entityName}" registered on blockchain`;
          } else if (tx.entityType === 'EVENT') {
            const event = await prisma.supplyChainEvent.findUnique({
              where: { id: tx.entityId },
              select: { eventType: true }
            });
            description = `Supply chain event "${event?.eventType}" recorded on blockchain`;
          }

          return {
            type: tx.entityType,
            description,
            timestamp: tx.confirmedAt || tx.createdAt,
            txHash: tx.transactionHash
          };
        })
      );

      return activity;

    } catch (error: any) {
      logger.error('Error getting recent activity:', error);
      throw new Error(`Failed to get recent activity: ${error.message}`);
    }
  }

  /**
   * Get system alerts based on blockchain status
   */
  async getAlerts(): Promise<Array<{
    level: 'info' | 'warning' | 'error';
    message: string;
    timestamp: Date;
  }>> {
    try {
      const alerts: Array<{
        level: 'info' | 'warning' | 'error';
        message: string;
        timestamp: Date;
      }> = [];

      // Check for failed transactions
      const failedCount = await prisma.blockchainTransaction.count({
        where: {
          status: 'FAILED',
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      });

      if (failedCount > 0) {
        alerts.push({
          level: 'error',
          message: `${failedCount} blockchain transactions failed in the last 24 hours`,
          timestamp: new Date()
        });
      }

      // Check for pending transactions
      const pendingCount = await prisma.blockchainTransaction.count({
        where: { status: 'PENDING' }
      });

      if (pendingCount > 10) {
        alerts.push({
          level: 'warning',
          message: `${pendingCount} blockchain transactions are pending confirmation`,
          timestamp: new Date()
        });
      }

      // Check network health
      const isHealthy = await blockchainService.healthCheck();
      if (!isHealthy) {
        alerts.push({
          level: 'error',
          message: 'Blockchain network connection is not healthy',
          timestamp: new Date()
        });
      }

      // Check for unverified products
      const totalProducts = await prisma.product.count();
      const unverifiedProducts = await prisma.product.count({
        where: { isBlockchainVerified: false }
      });

      if (totalProducts > 0 && unverifiedProducts > totalProducts * 0.2) {
        alerts.push({
          level: 'warning',
          message: `${Math.round((unverifiedProducts / totalProducts) * 100)}% of products are not yet verified on blockchain`,
          timestamp: new Date()
        });
      }

      // If no alerts, add success message
      if (alerts.length === 0) {
        alerts.push({
          level: 'info',
          message: 'All blockchain operations are running smoothly',
          timestamp: new Date()
        });
      }

      return alerts;

    } catch (error: any) {
      logger.error('Error getting alerts:', error);
      return [{
        level: 'error',
        message: 'Failed to retrieve blockchain alerts',
        timestamp: new Date()
      }];
    }
  }

  /**
   * Get complete dashboard data
   */
  async getDashboard(): Promise<DashboardData> {
    try {
      const [statistics, recentTransactions, recentActivity, alerts] = await Promise.all([
        this.getStatistics(),
        this.getRecentTransactions(20),
        this.getRecentActivity(10),
        this.getAlerts()
      ]);

      return {
        statistics,
        recentTransactions,
        recentActivity,
        alerts
      };

    } catch (error: any) {
      logger.error('Error getting dashboard data:', error);
      throw new Error(`Failed to get dashboard data: ${error.message}`);
    }
  }

  /**
   * Get transaction details by hash
   */
  async getTransactionDetails(txHash: string) {
    try {
      const transaction = await prisma.blockchainTransaction.findFirst({
        where: { transactionHash: txHash }
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      // Get entity details
      let entityDetails: any = null;
      if (transaction.entityType === 'PRODUCT') {
        entityDetails = await prisma.product.findUnique({
          where: { id: transaction.entityId },
          select: {
            id: true,
            name: true,
            batchNumber: true,
            productType: true,
            farmerName: true,
            farmName: true
          }
        });
      } else if (transaction.entityType === 'BATCH') {
        entityDetails = await prisma.productBatch.findUnique({
          where: { id: transaction.entityId },
          select: {
            id: true,
            batchName: true,
            totalQuantity: true
          }
        });
      } else if (transaction.entityType === 'EVENT') {
        entityDetails = await prisma.supplyChainEvent.findUnique({
          where: { id: transaction.entityId },
          select: {
            id: true,
            eventType: true,
            location: true,
            description: true
          }
        });
      }

      return {
        ...transaction,
        entity: entityDetails,
        timeTaken: transaction.confirmedAt
          ? `${Math.round((transaction.confirmedAt.getTime() - transaction.createdAt.getTime()) / 1000)}s`
          : null
      };

    } catch (error: any) {
      logger.error('Error getting transaction details:', error);
      throw new Error(`Failed to get transaction details: ${error.message}`);
    }
  }

  /**
   * Get blockchain statistics for a specific date range
   */
  async getStatisticsByDateRange(startDate: Date, endDate: Date) {
    try {
      const transactions = await prisma.blockchainTransaction.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      const confirmed = transactions.filter(tx => tx.status === 'CONFIRMED').length;
      const failed = transactions.filter(tx => tx.status === 'FAILED').length;
      const pending = transactions.filter(tx => tx.status === 'PENDING').length;

      const totalGas = transactions
        .filter(tx => tx.gasUsed)
        .reduce((sum, tx) => sum + BigInt(tx.gasUsed || '0'), BigInt(0));

      return {
        period: {
          start: startDate,
          end: endDate
        },
        transactions: {
          total: transactions.length,
          confirmed,
          failed,
          pending,
          successRate: transactions.length > 0
            ? Math.round((confirmed / transactions.length) * 100)
            : 0
        },
        gas: {
          total: totalGas.toString(),
          average: transactions.length > 0
            ? (totalGas / BigInt(transactions.length)).toString()
            : '0'
        }
      };

    } catch (error: any) {
      logger.error('Error getting statistics by date range:', error);
      throw new Error(`Failed to get statistics by date range: ${error.message}`);
    }
  }
}

// Export singleton instance
export const blockchainMonitoringService = new BlockchainMonitoringService();
