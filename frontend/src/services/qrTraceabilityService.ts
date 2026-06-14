import { IProduct, IHarvest, IQualityInspection } from '../types';
import { qualityService } from './qualityService';
import { productAPI } from './api';

export interface QRTraceabilityData {
  product: IProduct;
  harvest: IHarvest;
  qualityHistory: IQualityInspection[];
  qualityJourney: QualityJourneyStep[];
  overallQualityScore: number;
  certifications: QualityCertification[];
  blockchainVerified: boolean;
  lastUpdated: string;
}

export interface QualityJourneyStep {
  id: string;
  step: string;
  date: string;
  location: string;
  qualityGrade: string;
  inspector: string;
  notes: string;
  metrics: {
    appearance: number;
    freshness: number;
    safety: number;
    compliance: number;
  };
  verified: boolean;
}

export interface QualityCertification {
  name: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'revoked';
  documentUrl?: string;
  verificationHash?: string;
}

export interface ConsumerQualityInfo {
  productName: string;
  farmName: string;
  farmerName: string;
  harvestDate: string;
  currentQualityGrade: string;
  totalInspections: number;
  isOrganic: boolean;
  pesticidesDetected: boolean;
  safetyCompliance: number;
  freshnesScore: number;
  traceabilityScore: number;
  recommended: boolean;
  warnings: string[];
  qualityTrend: 'improving' | 'stable' | 'declining';
}

class QRTraceabilityService {
  
  /**
   * Generate comprehensive QR data for a product including quality history
   */
  async generateQRData(productId: string): Promise<QRTraceabilityData | null> {
    try {
      // Get product data
      const product = await this.getProductById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Get harvest data by finding harvest that matches this product's origin
      let harvest: any = null;
      try {
        const harvests = JSON.parse(localStorage.getItem('harvests') || '[]');
        harvest = harvests.find((h: any) => 
          h.farmName === product.origin.farmName && 
          h.farmerName === product.origin.farmerName &&
          h.harvestDate === product.origin.harvestDate
        );
      } catch (error) {
        console.warn('Error finding harvest data:', error);
      }

      if (!harvest) {
        console.warn('Harvest data not found for product:', product.id);
        // Create a mock harvest from product origin data
        harvest = {
          id: `harvest_${product.id}`,
          farmName: product.origin.farmName,
          farmerName: product.origin.farmerName,
          harvestDate: product.origin.harvestDate,
          qualityGrade: 'B', // Default grade
          coordinates: product.origin.coordinates
        };
      }

      // Get quality inspection history
      const qualityHistoryResponse = await qualityService.getInspectionsByHarvest(harvest.id);
      const qualityHistory = qualityHistoryResponse.success ? qualityHistoryResponse.data : [];

      // Build quality journey
      const qualityJourney = this.buildQualityJourney(qualityHistory, harvest, product);

      // Calculate overall quality score
      const overallQualityScore = this.calculateOverallQualityScore(qualityHistory);

      // Get certifications
      const certifications = this.extractCertifications(product, harvest);

      const traceabilityData: QRTraceabilityData = {
        product,
        harvest,
        qualityHistory,
        qualityJourney,
        overallQualityScore,
        certifications,
        blockchainVerified: this.isBlockchainVerified(product, qualityHistory),
        lastUpdated: new Date().toISOString()
      };

      console.log('✅ Generated QR traceability data for product:', productId);
      return traceabilityData;

    } catch (error) {
      console.error('Error generating QR traceability data:', error);
      return null;
    }
  }

  /**
   * Get consumer-friendly quality information for QR scanning
   */
  async getConsumerQualityInfo(productId: string): Promise<ConsumerQualityInfo | null> {
    try {
      const traceabilityData = await this.generateQRData(productId);
      if (!traceabilityData) {
        return null;
      }

      const { product, harvest, qualityHistory } = traceabilityData;

      // Calculate consumer metrics
      const totalInspections = qualityHistory.length;
      const latestInspection = qualityHistory.sort(
        (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
      )[0];

      const isOrganic = qualityHistory.some(q => q.metrics.organicCertified);
      const pesticidesDetected = qualityHistory.some(q => q.metrics.pesticideResidues);
      
      const safetyCompliance = this.calculateSafetyCompliance(qualityHistory);
      const freshnesScore = this.calculateFreshnessScore(qualityHistory);
      const traceabilityScore = this.calculateTraceabilityScore(traceabilityData);

      const qualityTrend = this.determineQualityTrend(qualityHistory);
      const warnings = this.generateQualityWarnings(qualityHistory);
      const recommended = this.isProductRecommended(qualityHistory, safetyCompliance);

      const consumerInfo: ConsumerQualityInfo = {
        productName: product.name,
        farmName: harvest.farmName,
        farmerName: harvest.farmerName,
        harvestDate: harvest.harvestDate,
        currentQualityGrade: latestInspection?.metrics.overallGrade || harvest.qualityGrade,
        totalInspections,
        isOrganic,
        pesticidesDetected,
        safetyCompliance,
        freshnesScore,
        traceabilityScore,
        recommended,
        warnings,
        qualityTrend
      };

      return consumerInfo;

    } catch (error) {
      console.error('Error generating consumer quality info:', error);
      return null;
    }
  }

  /**
   * Generate QR code URL for a product
   */
  generateQRCodeURL(productId: string): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/trace/${productId}`;
  }

  /**
   * Decode QR code and extract product ID
   */
  decodeQRCode(qrData: string): string | null {
    try {
      // Handle different QR code formats
      if (qrData.includes('/trace/')) {
        return qrData.split('/trace/')[1];
      }
      
      // Handle direct product ID
      if (qrData.startsWith('product_')) {
        return qrData;
      }

      // Handle JSON format
      const parsed = JSON.parse(qrData);
      return parsed.productId || null;

    } catch (error) {
      console.error('Error decoding QR code:', error);
      return null;
    }
  }

  // Private helper methods

  private async getProductById(productId: string): Promise<IProduct | null> {
    try {
      console.log('🔍 Fetching product for traceability:', productId);
      // Call PUBLIC backend API endpoint (no auth required)
      const response = await productAPI.getProductByIdPublic(productId);
      const responseData: any = response.data;
      
      if (responseData.success && responseData.data) {
        const product = responseData.data;
        console.log('✓ Product loaded:', product.name);
        
        // Transform backend product to match frontend structure
        const transformedProduct: IProduct = {
          ...product,
          // Map productType to type
          type: product.productType || product.type || 'GRAINS',
          // Ensure images array exists
          images: product.images || [],
          // Create origin object from flat fields
          origin: {
            farmName: product.farmName || 'Unknown Farm',
            farmerName: product.farmerName || 'Unknown Farmer',
            farmLocation: product.farmLocation || 'Unknown Location',
            harvestDate: product.harvestDate || new Date().toISOString(),
            coordinates: {
              latitude: product.farmLatitude || 0,
              longitude: product.farmLongitude || 0
            },
            farmingMethod: product.farmingMethod || 'CONVENTIONAL',
            certifications: product.certifications || []
          },
          // Add default values for missing fields
          quantity: product.quantity || 0,
          unit: product.unit || 'kg',
          pricePerUnit: product.pricePerUnit || 0,
          currency: product.currency || 'INR',
          currentOwner: typeof product.currentOwner === 'object' && product.currentOwner 
            ? `${product.currentOwner.firstName || ''} ${product.currentOwner.lastName || ''}`.trim() || product.currentOwner.email || 'Unknown Owner'
            : product.currentOwner || 'Unknown Owner'
        };
        
        return transformedProduct;
      }
      
      console.warn('Product not found:', productId);
      return null;
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  }

  private async getHarvestById(harvestId: string): Promise<IHarvest | null> {
    try {
      const harvests = JSON.parse(localStorage.getItem('harvests') || '[]');
      return harvests.find((h: IHarvest) => h.id === harvestId) || null;
    } catch (error) {
      console.error('Error fetching harvest:', error);
      return null;
    }
  }

  private buildQualityJourney(
    qualityHistory: IQualityInspection[], 
    harvest: IHarvest, 
    product: IProduct
  ): QualityJourneyStep[] {
    const steps: QualityJourneyStep[] = [];

    // Add harvest step
    steps.push({
      id: 'harvest',
      step: 'Harvest',
      date: harvest.harvestDate,
      location: `${harvest.farmName} - ${harvest.fieldName}`,
      qualityGrade: harvest.qualityGrade,
      inspector: harvest.farmerName,
      notes: harvest.notes || 'Harvested from field',
      metrics: {
        appearance: 0,
        freshness: 0,
        safety: 0,
        compliance: 0
      },
      verified: true
    });

    // Add quality inspection steps
    qualityHistory.forEach((inspection, index) => {
      steps.push({
        id: inspection.id,
        step: `Quality Inspection ${index + 1}`,
        date: inspection.inspectionDate,
        location: 'Quality Control Facility',
        qualityGrade: inspection.metrics.overallGrade,
        inspector: inspection.inspectorId,
        notes: inspection.notes,
        metrics: {
          appearance: inspection.metrics.appearance,
          freshness: inspection.metrics.freshness,
          safety: inspection.metrics.pesticideResidues ? 2 : 5,
          compliance: inspection.metrics.organicCertified ? 5 : 3
        },
        verified: inspection.isBlockchainVerified
      });
    });

    // Add product conversion step
    steps.push({
      id: 'conversion',
      step: 'Product Creation',
      date: product.createdAt,
      location: 'Processing Facility',
      qualityGrade: harvest.qualityGrade,
      inspector: product.currentOwner,
      notes: 'Converted from harvest to final product',
      metrics: {
        appearance: 0,
        freshness: 0,
        safety: 0,
        compliance: 0
      },
      verified: false
    });

    return steps.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  private calculateOverallQualityScore(qualityHistory: IQualityInspection[]): number {
    if (qualityHistory.length === 0) return 0;

    const totalScore = qualityHistory.reduce((sum, inspection) => {
      const metrics = inspection.metrics;
      const score = (
        metrics.appearance + 
        metrics.freshness + 
        metrics.size + 
        metrics.color + 
        metrics.texture + 
        metrics.aroma
      ) / 6;
      return sum + score;
    }, 0);

    return Math.round((totalScore / qualityHistory.length) * 20); // Convert to 0-100 scale
  }

  private extractCertifications(product: IProduct, harvest: IHarvest): QualityCertification[] {
    const certifications: QualityCertification[] = [];

    // Add product certifications
    product.certifications?.forEach(cert => {
      certifications.push({
        name: cert.name,
        issuedBy: cert.issuedBy,
        issuedDate: cert.issuedDate,
        expiryDate: cert.expiryDate,
        status: cert.status,
        documentUrl: cert.documentUrl,
        verificationHash: cert.verificationHash
      });
    });

    return certifications;
  }

  private isBlockchainVerified(product: IProduct, qualityHistory: IQualityInspection[]): boolean {
    return !!(product.blockchainHash && qualityHistory.some(q => q.isBlockchainVerified));
  }

  private calculateSafetyCompliance(qualityHistory: IQualityInspection[]): number {
    if (qualityHistory.length === 0) return 0;
    
    const safetyScores = qualityHistory.map(inspection => {
      let score = 100;
      if (inspection.metrics.pesticideResidues) score -= 30;
      if (inspection.metrics.defectPercentage > 5) score -= 20;
      return Math.max(0, score);
    });

    return Math.round(safetyScores.reduce((sum, score) => sum + score, 0) / safetyScores.length);
  }

  private calculateFreshnessScore(qualityHistory: IQualityInspection[]): number {
    if (qualityHistory.length === 0) return 0;
    
    const latestInspection = qualityHistory.sort(
      (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
    )[0];

    return latestInspection.metrics.freshness * 20; // Convert to 0-100 scale
  }

  private calculateTraceabilityScore(data: QRTraceabilityData): number {
    let score = 0;
    
    // Complete harvest data
    if (data.harvest) score += 30;
    
    // Quality inspections available
    if (data.qualityHistory.length > 0) score += 40;
    
    // Blockchain verification
    if (data.blockchainVerified) score += 20;
    
    // Certifications
    if (data.certifications.length > 0) score += 10;

    return score;
  }

  private determineQualityTrend(qualityHistory: IQualityInspection[]): 'improving' | 'stable' | 'declining' {
    if (qualityHistory.length < 2) return 'stable';

    const sortedHistory = qualityHistory.sort(
      (a, b) => new Date(a.inspectionDate).getTime() - new Date(b.inspectionDate).getTime()
    );

    const first = sortedHistory[0];
    const last = sortedHistory[sortedHistory.length - 1];

    const firstScore = (first.metrics.appearance + first.metrics.freshness) / 2;
    const lastScore = (last.metrics.appearance + last.metrics.freshness) / 2;

    if (lastScore > firstScore + 0.5) return 'improving';
    if (lastScore < firstScore - 0.5) return 'declining';
    return 'stable';
  }

  private generateQualityWarnings(qualityHistory: IQualityInspection[]): string[] {
    const warnings: string[] = [];

    qualityHistory.forEach(inspection => {
      if (inspection.metrics.pesticideResidues) {
        warnings.push('Pesticide residues detected in quality inspection');
      }
      if (inspection.metrics.defectPercentage > 10) {
        warnings.push(`High defect percentage: ${inspection.metrics.defectPercentage}%`);
      }
      if (inspection.metrics.freshness <= 2) {
        warnings.push('Low freshness score detected');
      }
    });

    // Remove duplicates using Array.from instead of spread operator
    return Array.from(new Set(warnings));
  }

  private isProductRecommended(qualityHistory: IQualityInspection[], safetyCompliance: number): boolean {
    if (safetyCompliance < 80) return false;
    
    if (qualityHistory.length === 0) return true; // No quality data, assume safe
    
    const latestInspection = qualityHistory.sort(
      (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
    )[0];

    return (
      latestInspection.metrics.freshness >= 3 && 
      latestInspection.metrics.appearance >= 3 &&
      !latestInspection.metrics.pesticideResidues
    );
  }
}

export const qrTraceabilityService = new QRTraceabilityService();