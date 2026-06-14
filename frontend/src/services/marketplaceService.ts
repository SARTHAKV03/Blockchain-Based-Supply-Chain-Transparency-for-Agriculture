import { IProduct, ProductStatus, QualityGrade } from '../types';
import { MarketplaceProduct, MarketplaceFilter } from '../types/consumer';
import { ProductBatch } from './batchService';

/**
 * Marketplace Service
 * Handles product availability, filtering, and marketplace-specific logic
 */
class MarketplaceService {
  
  /**
   * Get all products available for consumers (from ready-to-ship batches)
   */
  getMarketplaceProducts(): MarketplaceProduct[] {
    try {
      // Get all products from localStorage
      const allProducts: IProduct[] = JSON.parse(localStorage.getItem('products') || '[]');
      
      // Get all batches to check availability
      const allBatches: ProductBatch[] = JSON.parse(localStorage.getItem('productBatches') || '[]');
      
      // Get ready-to-ship and shipped batches
      const availableBatches = allBatches.filter(
        batch => batch.status === 'ready_for_shipment' || batch.status === 'registered'
      );
      
      // Create a map of available product IDs from batches
      const availableProductIds = new Set<string>();
      const productBatchInfo = new Map<string, { quantity: number; unitPrice: number; batchId: string }>();
      
      availableBatches.forEach(batch => {
        batch.products.forEach(product => {
          availableProductIds.add(product.id);
          
          // Store batch info for this product
          const existing = productBatchInfo.get(product.id);
          if (!existing || batch.averageUnitPrice) {
            productBatchInfo.set(product.id, {
              quantity: batch.totalQuantity,
              unitPrice: batch.averageUnitPrice || 0,
              batchId: batch.id
            });
          }
        });
      });
      
      // Filter products that are in available batches
      const marketplaceProducts: MarketplaceProduct[] = allProducts
        .filter(product => availableProductIds.has(product.id))
        .map(product => {
          const batchInfo = productBatchInfo.get(product.id);
          
          return {
            ...product,
            availableQuantity: batchInfo?.quantity || 100, // Default fallback
            unit: 'kg',
            unitPrice: batchInfo?.unitPrice || this.generateMockPrice(product),
            totalValue: (batchInfo?.quantity || 100) * (batchInfo?.unitPrice || this.generateMockPrice(product)),
            farmLocation: `${product.origin.farmName}, ${product.origin.coordinates?.latitude || 'N/A'}`,
            deliveryAvailable: true,
            estimatedDeliveryDays: this.calculateEstimatedDelivery(),
            inStock: true,
            lowStock: (batchInfo?.quantity || 100) < 10,
            isOrganic: product.origin.farmingMethod === 'organic',
            isFavorite: this.isProductFavorite(product.id),
            rating: this.generateMockRating(),
            reviewCount: this.generateMockReviewCount(),
          };
        });
      
      console.log(`📦 Marketplace: Found ${marketplaceProducts.length} products available`);
      return marketplaceProducts;
      
    } catch (error) {
      console.error('Error getting marketplace products:', error);
      return [];
    }
  }
  
  /**
   * Filter marketplace products based on criteria
   */
  filterProducts(products: MarketplaceProduct[], filters: MarketplaceFilter): MarketplaceProduct[] {
    let filtered = [...products];
    
    // Filter by product type
    if (filters.productType) {
      filtered = filtered.filter(p => p.type === filters.productType);
    }
    
    // Filter by quality grade
    if (filters.qualityGrade) {
      filtered = filtered.filter(p => p.qualityGrade === filters.qualityGrade);
    }
    
    // Filter by price range
    if (filters.priceRange) {
      filtered = filtered.filter(
        p => p.unitPrice >= filters.priceRange!.min && p.unitPrice <= filters.priceRange!.max
      );
    }
    
    // Filter by organic
    if (filters.organic !== null) {
      filtered = filtered.filter(p => p.isOrganic === filters.organic);
    }
    
    // Filter by stock availability
    if (filters.inStock !== null) {
      filtered = filtered.filter(p => p.inStock === filters.inStock);
    }
    
    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower) ||
          p.origin.farmName.toLowerCase().includes(searchLower) ||
          p.batchNumber.toLowerCase().includes(searchLower)
      );
    }
    
    // Sort products
    filtered = this.sortProducts(filtered, filters.sortBy);
    
    return filtered;
  }
  
  /**
   * Sort products based on criteria
   */
  private sortProducts(products: MarketplaceProduct[], sortBy: MarketplaceFilter['sortBy']): MarketplaceProduct[] {
    const sorted = [...products];
    
    switch (sortBy) {
      case 'price_asc':
        return sorted.sort((a, b) => a.unitPrice - b.unitPrice);
      case 'price_desc':
        return sorted.sort((a, b) => b.unitPrice - a.unitPrice);
      case 'name_asc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'name_desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'date_desc':
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'rating_desc':
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      default:
        return sorted;
    }
  }
  
  /**
   * Check if product is in favorites
   */
  private isProductFavorite(productId: string): boolean {
    try {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      return favorites.some((fav: any) => fav.productId === productId);
    } catch {
      return false;
    }
  }
  
  /**
   * Generate mock price based on product type (temporary)
   */
  private generateMockPrice(product: IProduct): number {
    const basePrice = 50;
    const qualityMultiplier = product.qualityGrade === 'A' ? 1.3 : product.qualityGrade === 'B' ? 1.0 : 0.8;
    const organicMultiplier = product.origin.farmingMethod === 'organic' ? 1.5 : 1.0;
    
    return Math.round(basePrice * qualityMultiplier * organicMultiplier);
  }
  
  /**
   * Calculate estimated delivery days
   */
  private calculateEstimatedDelivery(): number {
    return Math.floor(Math.random() * 3) + 2; // 2-4 days
  }
  
  /**
   * Generate mock rating (temporary)
   */
  private generateMockRating(): number {
    return Math.round((Math.random() * 2 + 3) * 10) / 10; // 3.0 - 5.0
  }
  
  /**
   * Generate mock review count (temporary)
   */
  private generateMockReviewCount(): number {
    return Math.floor(Math.random() * 50) + 5; // 5-54 reviews
  }
  
  /**
   * Get product details by ID
   */
  getProductById(productId: string): MarketplaceProduct | null {
    const products = this.getMarketplaceProducts();
    return products.find(p => p.id === productId) || null;
  }
  
  /**
   * Get featured/recommended products
   */
  getFeaturedProducts(limit: number = 6): MarketplaceProduct[] {
    const products = this.getMarketplaceProducts();
    
    // Get products with high ratings and organic
    const featured = products
      .filter(p => p.isOrganic || (p.rating && p.rating >= 4.5))
      .slice(0, limit);
    
    return featured;
  }
  
  /**
   * Get products by category
   */
  getProductsByCategory(category: string): MarketplaceProduct[] {
    const products = this.getMarketplaceProducts();
    return products.filter(p => p.type === category);
  }
  
  /**
   * Search products
   */
  searchProducts(query: string): MarketplaceProduct[] {
    if (!query.trim()) return [];
    
    const products = this.getMarketplaceProducts();
    const searchLower = query.toLowerCase();
    
    return products.filter(
      p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower) ||
        p.origin.farmName.toLowerCase().includes(searchLower)
    );
  }
}

export const marketplaceService = new MarketplaceService();
