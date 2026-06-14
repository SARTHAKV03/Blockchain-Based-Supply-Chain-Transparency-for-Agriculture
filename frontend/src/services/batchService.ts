import { IProduct, IHarvest, IQualityInspection } from '../types';
import { qualityService } from './qualityService';
import { batchAPI } from './api';

export interface ProductBatch {
  id: string;
  batchNumber: string;
  products: IProduct[];
  totalQuantity: number;
  averageQualityGrade: string;
  status: 'draft' | 'registered' | 'ready_for_shipment' | 'shipped' | 'delivered';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  
  // Pricing information
  totalValue?: number; // Total commercial value of the batch
  averageUnitPrice?: number; // Average price per unit/kg
  
  // Shipping information (added when marked ready)
  destinationType?: 'retail' | 'distributor' | 'direct_consumer' | 'wholesale';
  destination?: {
    name: string;
    address: string;
    contactPerson: string;
    phone: string;
    email?: string;
  };
  shippingMethod?: 'ground' | 'air' | 'express' | 'local_delivery';
  estimatedShipDate?: string;
}

export interface EligibleProduct extends IProduct {
  qualityInspected: boolean;
  harvestConverted: boolean;
  qualityGrade: string;
  quantity: number; // Quantity from harvest (in kg or units)
  unit?: string; // Unit of measurement (kg, tons, pieces, etc.)
  lastInspectionDate?: string;
  harvestInfo?: {
    farmName: string;
    farmerName: string;
    harvestDate: string;
  };
  // Price information for batch management
  unitPrice?: number; // Price per unit/kg
  totalValue?: number; // Total value for this product
}

class BatchService {
  private readonly STORAGE_KEY = 'productBatches';

  /**
   * Debug function to inspect localStorage contents
   */
  debugStorage(): void {
    console.log('🔍 === DEBUGGING STORAGE CONTENTS ===');
    
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const harvests = JSON.parse(localStorage.getItem('harvests') || '[]');
    const qualityInspections = JSON.parse(localStorage.getItem('qualityInspections') || '[]');
    
    console.log(`📦 Products in storage: ${products.length}`);
    products.forEach((product: any, index: number) => {
      console.log(`  ${index + 1}. ${product.name} (${product.id})`);
      console.log(`     - harvestId: ${product.harvestId || 'NOT SET'}`);
      console.log(`     - origin: ${product.origin.farmName} | ${product.origin.farmerName} | ${product.origin.harvestDate}`);
    });
    
    console.log(`\n🌾 Harvests in storage: ${harvests.length}`);
    harvests.forEach((harvest: any, index: number) => {
      console.log(`  ${index + 1}. ${harvest.cropType} (${harvest.id})`);
      console.log(`     - Farm: ${harvest.farmName} | Farmer: ${harvest.farmerName} | Date: ${harvest.harvestDate}`);
      console.log(`     - Status: ${harvest.status} | Quality: ${harvest.qualityGrade}`);
    });
    
    console.log(`\n🔍 Quality Inspections in storage: ${qualityInspections.length}`);
    qualityInspections.forEach((inspection: any, index: number) => {
      console.log(`  ${index + 1}. Harvest ${inspection.harvestId} (${inspection.id})`);
      console.log(`     - Grade: ${inspection.metrics?.overallGrade || 'N/A'} | Date: ${inspection.inspectionDate}`);
    });
    
    console.log('🔍 === END DEBUGGING ===\n');
  }

  /**
   * Get all products eligible for batching from provided products array
   * Must be both quality-inspected AND harvest-converted
   */
  async getEligibleProducts(products?: IProduct[], harvests?: IHarvest[]): Promise<EligibleProduct[]> {
    try {
      // Use provided products/harvests or fall back to localStorage
      let allProducts: IProduct[];
      let allHarvests: IHarvest[];

      if (products && harvests) {
        // Products and harvests provided directly (from Redux store)
        allProducts = products;
        allHarvests = harvests;
        console.log(`📦 Using ${allProducts.length} products and ${allHarvests.length} harvests from Redux`);
      } else if (products) {
        // Only products provided (backwards compatibility)
        allProducts = products;
        allHarvests = JSON.parse(localStorage.getItem('harvests') || '[]') as IHarvest[];
        console.log(`📦 Using ${allProducts.length} products from Redux, ${allHarvests.length} harvests from localStorage`);
      } else {
        // Fallback to localStorage (for backwards compatibility)
        allProducts = JSON.parse(localStorage.getItem('products') || '[]') as IProduct[];
        allHarvests = JSON.parse(localStorage.getItem('harvests') || '[]') as IHarvest[];
        console.log(`📦 Using ${allProducts.length} products and ${allHarvests.length} harvests from localStorage`);
      }

      console.log(`🔍 Checking ${allProducts.length} products for eligibility...`);
      
      // Get all existing batches to filter out already used products
      const existingBatches = this.getAllBatches();
      const usedProductIds = new Set<string>();
      
      // Collect all product IDs that have been used in batches
      existingBatches.forEach(batch => {
        batch.products.forEach(product => {
          usedProductIds.add(product.id);
        });
      });

      console.log(`📊 Found ${usedProductIds.size} products already used in batches`);
      
      const eligibleProducts: EligibleProduct[] = [];

      for (const product of allProducts) {
        // Skip products that have already been used in batches
        if (usedProductIds.has(product.id)) {
          console.log(`⏭️ Skipping product ${product.id} - already used in batch`);
          continue;
        }
        let relatedHarvest: IHarvest | undefined;

        // First, try to find harvest by direct harvestId (preferred method)
        if (product.harvestId) {
          relatedHarvest = allHarvests.find(h => h.id === product.harvestId);
          console.log(`📋 Product ${product.id} has harvestId: ${product.harvestId}, found harvest: ${!!relatedHarvest}`);
        } 
        
        // Fallback: Match by origin information (for products created before harvestId was added)
        if (!relatedHarvest) {
          relatedHarvest = allHarvests.find(h => 
            h.farmName === product.origin.farmName &&
            h.farmerName === product.origin.farmerName &&
            h.harvestDate === product.origin.harvestDate
          );
          console.log(`📋 Product ${product.id} using fallback matching, found harvest: ${!!relatedHarvest}`);
        }

        if (relatedHarvest) {
          console.log(`🌾 Found related harvest ${relatedHarvest.id} for product ${product.id}`);
          
          // Check if harvest has quality inspections
          const qualityResponse = await qualityService.getInspectionsByHarvest(relatedHarvest.id);
          const hasQualityInspections = qualityResponse.success && qualityResponse.data.length > 0;
          
          console.log(`🔍 Quality inspections for harvest ${relatedHarvest.id}: ${qualityResponse.data?.length || 0} found`);

          if (hasQualityInspections) {
            const latestInspection = qualityResponse.data
              .sort((a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime())[0];

            const eligibleProduct: EligibleProduct = {
              ...product,
              qualityInspected: true,
              harvestConverted: true,
              qualityGrade: latestInspection?.metrics.overallGrade || relatedHarvest.qualityGrade,
              quantity: relatedHarvest.quantity, // Add quantity from harvest
              unit: relatedHarvest.unit, // Add unit from harvest
              lastInspectionDate: latestInspection?.inspectionDate,
              harvestInfo: {
                farmName: relatedHarvest.farmName,
                farmerName: relatedHarvest.farmerName,
                harvestDate: relatedHarvest.harvestDate
              }
            };

            eligibleProducts.push(eligibleProduct);
            console.log(`✅ Product ${product.id} is eligible for batching`);
          } else {
            console.log(`❌ Product ${product.id} has no quality inspections - not eligible for batch`);
          }
        } else {
          console.log(`❌ Product ${product.id} has no related harvest found`);
        }
      }

      console.log(`📊 Final result: ${eligibleProducts.length} eligible products out of ${allProducts.length} total`);
      return eligibleProducts;
    } catch (error) {
      console.error('Error getting eligible products:', error);
      return [];
    }
  }

  /**
   * Create a new product batch
   */
  async createBatch(
    products: EligibleProduct[],
    notes?: string
  ): Promise<{ success: boolean; data?: ProductBatch; error?: string }> {
    try {
      if (products.length === 0) {
        return { success: false, error: 'No products selected for batch' };
      }

      // Calculate batch metrics
      const totalQuantity = products.reduce((sum, product) => {
        return sum + (Number(product.quantity) || 1);
      }, 0);

      // Calculate pricing metrics
      const totalValue = products.reduce((sum, product) => {
        const quantity = Number(product.quantity) || 1;
        const unitPrice = Number(product.unitPrice) || 0;
        return sum + (quantity * unitPrice);
      }, 0);

      const averageUnitPrice = totalQuantity > 0 ? totalValue / totalQuantity : 0;
      const averageQualityGrade = this.calculateAverageQualityGrade(products);

      const batch: ProductBatch = {
        id: `batch_${Date.now()}`,
        batchNumber: this.generateBatchNumber(),
        products: products,
        totalQuantity,
        totalValue,
        averageUnitPrice,
        averageQualityGrade,
        status: 'registered',
        createdBy: 'current_user', // Replace with actual user ID
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes
      };

      // Save to localStorage
      const batches = this.getAllBatches();
      batches.push(batch);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(batches));

      // Trigger storage event for real-time updates
      window.dispatchEvent(new CustomEvent('batchesUpdated', { 
        detail: { batches } 
      }));

      return { success: true, data: batch };
    } catch (error) {
      console.error('Error creating batch:', error);
      return { success: false, error: 'Failed to create batch' };
    }
  }

  /**
   * Migrate existing batches to fix string quantity issues
   * Converts string quantities to numbers
   */
  private migrateBatches(): void {
    try {
      const rawData = localStorage.getItem(this.STORAGE_KEY);
      if (!rawData) return;
      
      const batches: ProductBatch[] = JSON.parse(rawData);
      let needsMigration = false;
      
      const migratedBatches = batches.map(batch => {
        // Check if totalQuantity is a string or has incorrect value
        if (typeof batch.totalQuantity === 'string' || batch.totalQuantity > 100000) {
          needsMigration = true;
          console.log(`🔧 Migrating batch ${batch.batchNumber}: quantity ${batch.totalQuantity} → fixing...`);
          
          // Recalculate correct quantities from products
          const totalQuantity = batch.products.reduce((sum, product: any) => {
            return sum + (Number(product.quantity) || 0);
          }, 0);
          
          const totalValue = batch.products.reduce((sum, product: any) => {
            const quantity = Number(product.quantity) || 0;
            const unitPrice = Number(product.unitPrice) || 0;
            return sum + (quantity * unitPrice);
          }, 0);
          
          const averageUnitPrice = totalQuantity > 0 ? totalValue / totalQuantity : 0;
          
          console.log(`✅ Fixed batch ${batch.batchNumber}: quantity now ${totalQuantity} kg`);
          
          return {
            ...batch,
            totalQuantity,
            totalValue,
            averageUnitPrice
          };
        }
        return batch;
      });
      
      if (needsMigration) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(migratedBatches));
        console.log('✅ Batch migration complete!');
      }
    } catch (error) {
      console.error('Error migrating batches:', error);
    }
  }

  /**
   * Get all product batches
   */
  getAllBatches(): ProductBatch[] {
    try {
      // Run migration on first access
      this.migrateBatches();
      
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
    } catch (error) {
      console.error('Error getting batches:', error);
      return [];
    }
  }

  /**
   * Get batches ready for shipment
   */
  getBatchesReadyForShipment(): ProductBatch[] {
    return this.getAllBatches().filter(batch => batch.status === 'ready_for_shipment');
  }

  /**
   * Get registered batches (not yet marked ready for shipment)
   */
  getRegisteredBatches(): ProductBatch[] {
    return this.getAllBatches().filter(batch => batch.status === 'registered');
  }

  /**
   * Mark batch as ready for shipment
   */
  async markBatchReadyForShipment(
    batchId: string,
    shippingDetails: {
      destinationType: ProductBatch['destinationType'];
      destination: ProductBatch['destination'];
      shippingMethod: ProductBatch['shippingMethod'];
      estimatedShipDate: string;
    }
  ): Promise<{ success: boolean; data?: ProductBatch; error?: string }> {
    try {
      console.log(`📦 Marking batch ${batchId} as ready for shipment...`);
      
      // Validate required fields before API call
      if (!shippingDetails.destinationType || !shippingDetails.destination || !shippingDetails.shippingMethod) {
        return { success: false, error: 'Missing required shipping details' };
      }
      
      // Try to save to backend database first
      try {
        console.log('💾 Attempting to save shipment details to database...');
        
        // Prepare API payload with validated required fields
        const apiPayload = {
          destinationType: shippingDetails.destinationType,
          destination: shippingDetails.destination,
          shippingMethod: shippingDetails.shippingMethod,
          estimatedShipDate: shippingDetails.estimatedShipDate
        };
        
        const response = await batchAPI.markBatchReadyForShipment(batchId, apiPayload);
        
        if (response.data.success) {
          console.log('✅ Shipment details saved to database successfully!');
          
          // Also update localStorage for consistency
          const batches = this.getAllBatches();
          const batchIndex = batches.findIndex(b => b.id === batchId);
          
          if (batchIndex !== -1) {
            batches[batchIndex] = {
              ...batches[batchIndex],
              status: 'ready_for_shipment',
              ...shippingDetails,
              updatedAt: new Date().toISOString()
            };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(batches));
          }
          
          // Type assertion for the response data
          return { success: true, data: response.data.data as ProductBatch };
        }
      } catch (apiError: any) {
        console.warn('⚠️ Backend API call failed:', apiError.response?.data?.message || apiError.message);
        console.log('↪️ Falling back to localStorage only...');
        
        // If batch doesn't exist in database yet, that's ok - continue with localStorage
        if (apiError.response?.status !== 404) {
          console.error('❌ Unexpected API error:', apiError);
        }
      }

      // Update localStorage (fallback or if backend not available)
      const batches = this.getAllBatches();
      const batchIndex = batches.findIndex(b => b.id === batchId);

      if (batchIndex === -1) {
        return { success: false, error: 'Batch not found' };
      }

      // Update batch status and shipping information
      batches[batchIndex] = {
        ...batches[batchIndex],
        status: 'ready_for_shipment',
        ...shippingDetails,
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(batches));

      // Trigger storage event for real-time updates
      window.dispatchEvent(new CustomEvent('batchesUpdated', { 
        detail: { batches } 
      }));

      console.log('✅ Shipment details saved to localStorage');
      console.log('ℹ️ Note: To save to database, batches must be created through the backend API');

      return { success: true, data: batches[batchIndex] };
    } catch (error) {
      console.error('Error marking batch ready:', error);
      return { success: false, error: 'Failed to mark batch ready' };
    }
  }

  /**
   * Update batch status with additional information (for shipping)
   */
  async updateBatchStatus(
    batchId: string, 
    status: ProductBatch['status'], 
    additionalInfo?: any
  ): Promise<{ success: boolean; data?: ProductBatch; error?: string }> {
    try {
      const batches = this.getAllBatches();
      const batchIndex = batches.findIndex(b => b.id === batchId);
      
      if (batchIndex === -1) {
        return { success: false, error: 'Batch not found' };
      }

      // Update the batch with new status and any additional information
      batches[batchIndex] = {
        ...batches[batchIndex],
        status,
        updatedAt: new Date().toISOString(),
        ...additionalInfo // Merge any additional shipping/tracking information
      };

      // Save to localStorage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(batches));

      // Dispatch update event for real-time UI updates
      window.dispatchEvent(new CustomEvent('batchStatusUpdated', {
        detail: { batchId, status, batch: batches[batchIndex] }
      }));

      console.log(`✅ Updated batch ${batchId} status to ${status}`);
      return { success: true, data: batches[batchIndex] };
    } catch (error) {
      console.error('Error updating batch status:', error);
      return { success: false, error: 'Failed to update batch status' };
    }
  }

  /**
   * Get batch by ID
   */
  getBatchById(batchId: string): ProductBatch | null {
    const batches = this.getAllBatches();
    return batches.find(batch => batch.id === batchId) || null;
  }

  /**
   * Delete batch
   */
  async deleteBatch(batchId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const batches = this.getAllBatches();
      const filteredBatches = batches.filter(batch => batch.id !== batchId);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredBatches));
      
      // Trigger storage event for real-time updates
      window.dispatchEvent(new CustomEvent('batchesUpdated', { 
        detail: { batches: filteredBatches } 
      }));

      return { success: true };
    } catch (error) {
      console.error('Error deleting batch:', error);
      return { success: false, error: 'Failed to delete batch' };
    }
  }

  /**
   * Generate unique batch number
   */
  private generateBatchNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().substr(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const time = String(date.getHours()).padStart(2, '0') + String(date.getMinutes()).padStart(2, '0');
    
    return `BATCH${year}${month}${day}${time}`;
  }

  /**
   * Calculate average quality grade from products
   */
  private calculateAverageQualityGrade(products: EligibleProduct[]): string {
    const gradeValues = { 'A': 3, 'B': 2, 'C': 1 };
    const gradeNames = ['C', 'B', 'A'];
    
    const totalValue = products.reduce((sum, product) => {
      return sum + (gradeValues[product.qualityGrade as keyof typeof gradeValues] || 1);
    }, 0);
    
    const averageValue = Math.round(totalValue / products.length);
    return gradeNames[averageValue - 1] || 'C';
  }

  /**
   * Get batch statistics
   */
  getBatchStatistics() {
    const batches = this.getAllBatches();
    
    return {
      totalBatches: batches.length,
      registeredBatches: batches.filter(b => b.status === 'registered').length,
      readyForShipment: batches.filter(b => b.status === 'ready_for_shipment').length,
      shippedBatches: batches.filter(b => b.status === 'shipped').length,
      deliveredBatches: batches.filter(b => b.status === 'delivered').length,
      totalProductsInBatches: batches.reduce((sum, batch) => sum + batch.products.length, 0),
      averageProductsPerBatch: batches.length > 0 ? 
        Math.round(batches.reduce((sum, batch) => sum + batch.products.length, 0) / batches.length) : 0
    };
  }
}

export const batchService = new BatchService();
export default batchService;