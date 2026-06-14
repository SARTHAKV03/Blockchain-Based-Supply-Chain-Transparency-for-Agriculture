import { ethers, Contract, TransactionReceipt, TransactionResponse } from 'ethers';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

// Contract ABI imports
const ARTIFACTS_PATH = path.join(__dirname, '../../../blockchain/artifacts/contracts');

interface BlockchainConfig {
  rpcUrl: string;
  privateKey: string;
  network: string;
  productContractAddress: string;
  batchContractAddress: string;
  supplyChainContractAddress: string;
}

interface BlockchainResult {
  hash: string;
  txHash: string;
  blockNumber: number;
  gasUsed: string;
}

interface ProductData {
  productId: string;
  name: string;
  category: string;
  batchNumber: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  farmName: string;
  farmerName: string;
  farmLocation: string;
  harvestDate: number;
  farmingMethod: string;
  qualityGrade: string;
}

interface BatchData {
  batchId: string;
  batchNumber: string;
  totalQuantity: number;
  productIds: string[];
  destinationType?: string;
  destination?: string;
  status?: string;
  createdAt?: number;
}

interface EventData {
  eventId: string;
  entityType: string;       // PRODUCT, BATCH, HARVEST
  entityId: string;         // UUID of product/batch/harvest
  eventType: string;        // HARVESTED, PACKAGED, SHIPPED, etc.
  description: string;      // Event description
  location: string;         // Location of event
  latitude: string;         // Latitude coordinates
  longitude: string;        // Longitude coordinates
  performedBy: string;      // Actor who performed the event
  performedByRole: string;  // Role of actor (PRODUCER, DISTRIBUTOR, etc.)
  eventDate: number;        // Event timestamp (Unix)
}

/**
 * Blockchain Service
 * 
 * Manages all interactions with deployed smart contracts on the blockchain.
 * Handles product registration, batch management, and supply chain event recording.
 */
export class BlockchainService {
  private provider!: ethers.JsonRpcProvider;
  private signer!: ethers.Signer;
  private productContract!: Contract;
  private batchContract!: Contract;
  private supplyChainContract!: Contract;
  private config: BlockchainConfig;
  private isInitialized: boolean = false;

  constructor() {
    this.config = {
      rpcUrl: process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545',
      privateKey: process.env.BLOCKCHAIN_PRIVATE_KEY || '',
      network: process.env.BLOCKCHAIN_NETWORK || 'localhost',
      productContractAddress: process.env.AGRICHAIN_PRODUCT_ADDRESS || '',
      batchContractAddress: process.env.AGRICHAIN_BATCH_ADDRESS || '',
      supplyChainContractAddress: process.env.AGRICHAIN_SUPPLY_CHAIN_ADDRESS || ''
    };
  }

  /**
   * Initialize blockchain connection and contract instances
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log('🔗 Initializing Blockchain Service...');
      
      // Setup provider and signer
      this.provider = new ethers.JsonRpcProvider(this.config.rpcUrl);
      
      // Use default Hardhat account #0 if no private key provided
      if (!this.config.privateKey) {
        this.config.privateKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
        console.log('⚠️  Using default Hardhat account #0 (development only)');
      }
      
      // Create wallet and wrap with NonceManager for proper nonce tracking
      const wallet = new ethers.Wallet(this.config.privateKey, this.provider);
      this.signer = new ethers.NonceManager(wallet);
      
      // Load contract ABIs
      const productABI = this.loadContractABI('AgriChainProduct.sol', 'AgriChainProduct.json');
      const batchABI = this.loadContractABI('AgriChainBatch.sol', 'AgriChainBatch.json');
      const supplyChainABI = this.loadContractABI('AgriChainSupplyChain.sol', 'AgriChainSupplyChain.json');
      
      // Load contract addresses from deployment file
      const deploymentPath = path.join(__dirname, '../../../blockchain/deployments/deployment-unknown-latest.json');
      const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
      
      this.config.productContractAddress = deployment.contracts.AgriChainProduct.address;
      this.config.batchContractAddress = deployment.contracts.AgriChainBatch.address;
      this.config.supplyChainContractAddress = deployment.contracts.AgriChainSupplyChain.address;
      
      // Initialize contract instances
      this.productContract = new Contract(
        this.config.productContractAddress,
        productABI,
        this.signer
      );
      
      this.batchContract = new Contract(
        this.config.batchContractAddress,
        batchABI,
        this.signer
      );
      
      this.supplyChainContract = new Contract(
        this.config.supplyChainContractAddress,
        supplyChainABI,
        this.signer
      );
      
      this.isInitialized = true;
      
      console.log('✅ Blockchain Service initialized successfully');
      console.log(`   Network: ${this.config.network}`);
      console.log(`   RPC: ${this.config.rpcUrl}`);
      console.log(`   Signer: ${await this.signer.getAddress()}`);
      console.log(`   Product Contract: ${this.config.productContractAddress}`);
      console.log(`   Batch Contract: ${this.config.batchContractAddress}`);
      console.log(`   Supply Chain Contract: ${this.config.supplyChainContractAddress}`);
      
    } catch (error: any) {
      console.error('❌ Failed to initialize Blockchain Service:', error);
      throw new Error(`Blockchain initialization failed: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Load contract ABI from artifacts
   */
  private loadContractABI(contractFolder: string, contractFile: string): any[] {
    try {
      const abiPath = path.join(ARTIFACTS_PATH, contractFolder, contractFile);
      const artifact = JSON.parse(fs.readFileSync(abiPath, 'utf-8'));
      return artifact.abi;
    } catch (error: any) {
      throw new Error(`Failed to load ABI for ${contractFile}: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Ensure service is initialized before operations
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  // ============================================
  // PRODUCT OPERATIONS
  // ============================================

  /**
   * Register a product on the blockchain
   */
  async registerProduct(productData: ProductData): Promise<BlockchainResult> {
    await this.ensureInitialized();
    
    try {
      console.log(`📝 Registering product ${productData.productId} on blockchain...`);
      
      // Clean up any failed previous attempts
      await prisma.blockchainTransaction.deleteMany({
        where: {
          entityType: 'PRODUCT',
          entityId: productData.productId,
          status: 'PENDING',
          transactionHash: ''
        }
      });
      
      // Create transaction record
      const txRecord = await prisma.blockchainTransaction.create({
        data: {
          entityType: 'PRODUCT',
          entityId: productData.productId,
          transactionHash: '', // Will update after tx is sent
          blockNumber: 0,
          network: this.config.network,
          status: 'PENDING'
        }
      });
      
      // NonceManager handles nonce automatically - no manual nonce management needed
      const tx: TransactionResponse = await this.productContract.registerProduct(
        productData.productId,
        productData.name,
        productData.category,
        productData.batchNumber,
        Math.floor(productData.quantity),
        productData.unit,
        Math.floor(productData.pricePerUnit),
        productData.farmName,
        productData.farmerName,
        productData.farmLocation,
        productData.harvestDate,
        productData.farmingMethod,
        productData.qualityGrade
      );
      
      console.log(`   Transaction sent: ${tx.hash}`);
      
      // Update transaction record with hash
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: { transactionHash: tx.hash }
      });
      
      // Wait for confirmation
      const receipt = await tx.wait();
      if (!receipt) {
        throw new Error('Transaction receipt is null');
      }
      
      console.log(`   ✅ Transaction confirmed in block ${receipt.blockNumber}`);
      
      // Update transaction as confirmed
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: {
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed.toString(),
          status: 'CONFIRMED',
          confirmedAt: new Date()
        }
      });
      
      // Calculate blockchain hash
      const hash = ethers.keccak256(ethers.toUtf8Bytes(productData.productId));
      
      return {
        hash,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
      
    } catch (error: any) {
      console.error(`❌ Failed to register product ${productData.productId}:`, error);
      throw new Error(`Product registration failed: ${error.message}`);
    }
  }

  /**
   * Get product data from blockchain
   */
  async getProductFromBlockchain(productId: string): Promise<any> {
    await this.ensureInitialized();
    
    try {
      const product = await this.productContract.getProduct(productId);
      
      return {
        productId: product[0],
        name: product[1],
        category: product[2],
        batchNumber: product[3],
        quantity: product[4].toString(),
        pricePerUnit: product[5].toString(),
        farmName: product[6],
        farmerName: product[7],
        farmLocation: product[8],
        harvestDate: product[9].toString(),
        farmingMethod: product[10].toString(),
        qualityGrade: product[11],
        timestamp: product[12].toString(),
        registeredBy: product[13]
      };
      
    } catch (error: any) {
      throw new Error(`Failed to get product from blockchain: ${error.message}`);
    }
  }

  /**
   * Verify if a product exists on blockchain
   */
  async verifyProduct(productId: string): Promise<boolean> {
    await this.ensureInitialized();
    
    try {
      return await this.productContract.verifyProduct(productId);
    } catch (error) {
      console.error(`Failed to verify product ${productId}:`, error);
      return false;
    }
  }

  // ============================================
  // BATCH OPERATIONS
  // ============================================

  /**
   * Register a batch on the blockchain
   */
  async registerBatch(batchData: BatchData): Promise<BlockchainResult> {
    await this.ensureInitialized();
    
    try {
      console.log(`📦 Registering batch ${batchData.batchId} on blockchain...`);
      
      // Clean up any failed previous attempts
      await prisma.blockchainTransaction.deleteMany({
        where: {
          entityType: 'BATCH',
          entityId: batchData.batchId,
          status: 'PENDING',
          transactionHash: ''
        }
      });
      
      // Create transaction record
      const txRecord = await prisma.blockchainTransaction.create({
        data: {
          entityType: 'BATCH',
          entityId: batchData.batchId,
          transactionHash: '',
          blockNumber: 0,
          network: this.config.network,
          status: 'PENDING'
        }
      });
      
      // NonceManager handles nonce automatically - no manual parameters
      const tx: TransactionResponse = await this.batchContract.registerBatch(
        batchData.batchId,
        batchData.batchNumber,
        batchData.productIds || [],
        batchData.destinationType || 'WAREHOUSE',
        batchData.destination || '',
        batchData.status || 'REGISTERED',
        batchData.createdAt || Math.floor(Date.now() / 1000)
      );
      
      console.log(`   Transaction sent: ${tx.hash}`);
      
      // Update transaction record
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: { transactionHash: tx.hash }
      });
      
      // Wait for confirmation
      const receipt = await tx.wait();
      if (!receipt) {
        throw new Error('Transaction receipt is null');
      }
      
      console.log(`   ✅ Transaction confirmed in block ${receipt.blockNumber}`);
      
      // Update transaction as confirmed
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: {
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed.toString(),
          status: 'CONFIRMED',
          confirmedAt: new Date()
        }
      });
      
      // Products are already registered with the batch via registerBatch() call
      // No need to call addProductsToBatch separately
      
      const hash = ethers.keccak256(ethers.toUtf8Bytes(batchData.batchId));
      
      return {
        hash,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
      
    } catch (error: any) {
      console.error(`❌ Failed to register batch ${batchData.batchId}:`, error);
      throw new Error(`Batch registration failed: ${error.message}`);
    }
  }

  /**
   * Add products to a batch
   */
  async addProductsToBatch(batchId: string, productIds: string[]): Promise<void> {
    await this.ensureInitialized();
    
    try {
      console.log(`   Adding ${productIds.length} products to batch ${batchId}...`);
      
      for (const productId of productIds) {
        const tx = await this.batchContract.addProductToBatch(batchId, productId);
        await tx.wait();
      }
      
      console.log(`   ✅ Products added to batch successfully`);
      
    } catch (error: any) {
      throw new Error(`Failed to add products to batch: ${error.message}`);
    }
  }

  /**
   * Get batch data from blockchain
   */
  async getBatchFromBlockchain(batchId: string): Promise<any> {
    await this.ensureInitialized();
    
    try {
      const batch = await this.batchContract.getBatch(batchId);
      
      return {
        batchId: batch[0],
        batchNumber: batch[1],
        totalQuantity: batch[2].toString(),
        productCount: batch[3].toString(),
        timestamp: batch[4].toString(),
        registeredBy: batch[5]
      };
      
    } catch (error: any) {
      throw new Error(`Failed to get batch from blockchain: ${error.message}`);
    }
  }

  /**
   * Get all products in a batch
   */
  async getBatchProducts(batchId: string): Promise<string[]> {
    await this.ensureInitialized();
    
    try {
      return await this.batchContract.getBatchProducts(batchId);
    } catch (error: any) {
      throw new Error(`Failed to get batch products: ${error.message}`);
    }
  }

  /**
   * Verify if a batch exists on blockchain
   */
  async verifyBatch(batchId: string): Promise<boolean> {
    await this.ensureInitialized();
    
    try {
      return await this.batchContract.verifyBatch(batchId);
    } catch (error) {
      console.error(`Failed to verify batch ${batchId}:`, error);
      return false;
    }
  }

  // ============================================
  // SUPPLY CHAIN EVENT OPERATIONS
  // ============================================

  /**
   * Record a supply chain event on blockchain
   */
  async recordEvent(eventData: EventData): Promise<BlockchainResult> {
    await this.ensureInitialized();
    
    try {
      console.log(`📋 Recording event ${eventData.eventId} on blockchain...`);
      
      // Create transaction record
      const txRecord = await prisma.blockchainTransaction.create({
        data: {
          entityType: 'EVENT',
          entityId: eventData.eventId,
          transactionHash: '',
          blockNumber: 0,
          network: this.config.network,
          status: 'PENDING'
        }
      });
      
      // NonceManager handles nonce automatically
      const tx: TransactionResponse = await this.supplyChainContract.recordEvent(
        eventData.eventId,
        eventData.entityType,
        eventData.entityId,
        eventData.eventType,
        eventData.description,
        eventData.location,
        eventData.latitude,
        eventData.longitude,
        eventData.performedBy,
        eventData.performedByRole,
        eventData.eventDate
      );
      
      console.log(`   Transaction sent: ${tx.hash}`);
      
      // Update transaction record
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: { transactionHash: tx.hash }
      });
      
      // Wait for confirmation
      const receipt = await tx.wait();
      if (!receipt) {
        throw new Error('Transaction receipt is null');
      }
      
      console.log(`   ✅ Transaction confirmed in block ${receipt.blockNumber}`);
      
      // Update transaction as confirmed
      await prisma.blockchainTransaction.update({
        where: { id: txRecord.id },
        data: {
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed.toString(),
          status: 'CONFIRMED',
          confirmedAt: new Date()
        }
      });
      
      const hash = ethers.keccak256(ethers.toUtf8Bytes(eventData.eventId));
      
      return {
        hash,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
      
    } catch (error: any) {
      console.error(`❌ Failed to record event ${eventData.eventId}:`, error);
      throw new Error(`Event recording failed: ${error.message}`);
    }
  }

  /**
   * Get complete timeline for a product
   */
  async getProductTimeline(productId: string): Promise<any[]> {
    await this.ensureInitialized();
    
    try {
      const events = await this.supplyChainContract.getProductTimeline(productId);
      
      return events.map((event: any) => {
        const eventData = event as unknown as any[];
        return {
          eventId: eventData[0] as string,
          productId: eventData[1] as string,
          eventType: eventData[2] as string,
          location: eventData[3] as string,
          performedBy: eventData[4] as string,
          timestamp: eventData[5]?.toString() || '0',
          metadata: eventData[6] as string
        };
      });
      
    } catch (error: any) {
      throw new Error(`Failed to get product timeline: ${error.message}`);
    }
  }

  /**
   * Get event data from blockchain
   */
  async getEventFromBlockchain(eventId: string): Promise<any> {
    await this.ensureInitialized();
    
    try {
      const event = await this.supplyChainContract.getEvent(eventId);
      const eventArray = event as unknown as any[];
      
      return {
        eventId: eventArray[0] as string,
        productId: eventArray[1] as string,
        eventType: eventArray[2] as string,
        location: eventArray[3] as string,
        performedBy: eventArray[4] as string,
        timestamp: (eventArray[5] as any)?.toString() || '0',
        metadata: eventArray[6] as string
      };
      
    } catch (error: any) {
      throw new Error(`Failed to get event from blockchain: ${error.message}`);
    }
  }

  // ============================================
  // UTILITY OPERATIONS
  // ============================================

  /**
   * Wait for a transaction to be confirmed
   */
  async waitForTransaction(txHash: string, confirmations: number = 1): Promise<TransactionReceipt> {
    await this.ensureInitialized();
    
    try {
      const tx = await this.provider.getTransaction(txHash);
      if (!tx) {
        throw new Error('Transaction not found');
      }
      
      const receipt = await tx.wait(confirmations);
      if (!receipt) {
        throw new Error('Transaction receipt is null');
      }
      
      return receipt;
      
    } catch (error: any) {
      throw new Error(`Failed to wait for transaction: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Get transaction status
   */
  async getTransactionStatus(txHash: string): Promise<string> {
    await this.ensureInitialized();
    
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      
      if (!receipt) {
        return 'PENDING';
      }
      
      return receipt.status === 1 ? 'CONFIRMED' : 'FAILED';
      
    } catch (error) {
      return 'UNKNOWN';
    }
  }

  /**
   * Get gas estimate for an operation
   */
  async getGasEstimate(operation: string, ...args: any[]): Promise<bigint> {
    await this.ensureInitialized();
    
    try {
      let contract: Contract;
      
      switch (operation) {
        case 'registerProduct':
          contract = this.productContract;
          break;
        case 'registerBatch':
          contract = this.batchContract;
          break;
        case 'recordEvent':
          contract = this.supplyChainContract;
          break;
        default:
          throw new Error(`Unknown operation: ${operation}`);
      }
      
      return await contract[operation].estimateGas(...args);
      
    } catch (error: any) {
      throw new Error(`Failed to estimate gas: ${error.message}`);
    }
  }

  /**
   * Get current network information
   */
  async getNetworkInfo(): Promise<any> {
    await this.ensureInitialized();
    
    try {
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();
      const gasPrice = await this.provider.getFeeData();
      
      return {
        chainId: network.chainId.toString(),
        name: network.name,
        blockNumber,
        gasPrice: gasPrice.gasPrice?.toString() || '0'
      };
      
    } catch (error: any) {
      throw new Error(`Failed to get network info: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Check if blockchain service is healthy
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.ensureInitialized();
      const blockNumber = await this.provider.getBlockNumber();
      return blockNumber > 0;
    } catch (error) {
      console.error('Blockchain health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const blockchainService = new BlockchainService();
