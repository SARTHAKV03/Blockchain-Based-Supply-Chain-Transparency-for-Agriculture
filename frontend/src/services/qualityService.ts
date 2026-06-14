import { IQualityInspection, QualityInspectionFilters, QualityInspectionType, QualityInspectionStatus, QualityScore, QualityGrade, IHarvest } from '../types';
import apiClient from './api';

interface QualityInspectionResponse {
  inspections: IQualityInspection[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Helper function to get harvests from local storage
const getHarvests = (): IHarvest[] => {
  try {
    // Try to get from Redux store first (stored by harvestSlice)
    const harvests = JSON.parse(localStorage.getItem('harvests') || '[]');
    return harvests;
  } catch (error) {
    console.error('Error reading harvests from localStorage:', error);
    return [];
  }
};

// Helper function to calculate overall grade from multiple inspections
const calculateOverallGrade = (inspections: IQualityInspection[]): QualityGrade => {
  if (inspections.length === 0) return QualityGrade.B; // Default grade
  
  // Get the most recent inspection (latest overall grade)
  const sortedInspections = inspections.sort(
    (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
  );
  
  const latestInspection = sortedInspections[0];
  return latestInspection.metrics.overallGrade;
};

// Enhanced helper function to update harvest quality grade with Redux integration
const updateHarvestQuality = (harvestId: string, qualityGrade: QualityGrade): void => {
  try {
    const harvests = getHarvests();
    const harvestIndex = harvests.findIndex(h => h.id === harvestId);
    
    if (harvestIndex !== -1) {
      // Update localStorage
      harvests[harvestIndex].qualityGrade = qualityGrade;
      harvests[harvestIndex].updatedAt = new Date().toISOString();
      localStorage.setItem('harvests', JSON.stringify(harvests));
      
      console.log(`✅ Updated harvest ${harvestId} quality grade to ${qualityGrade}`);
      
      // Dispatch enhanced custom event with full harvest data
      window.dispatchEvent(new CustomEvent('harvestUpdated', { 
        detail: { 
          harvestId, 
          qualityGrade,
          updatedHarvest: harvests[harvestIndex],
          timestamp: new Date().toISOString()
        } 
      }));
      
      // Also dispatch a Redux-compatible event for store updates
      window.dispatchEvent(new CustomEvent('harvestGradeUpdated', {
        detail: {
          harvestId,
          qualityGrade,
          harvest: harvests[harvestIndex]
        }
      }));
    } else {
      console.warn(`⚠️ Harvest ${harvestId} not found for quality update`);
    }
  } catch (error) {
    console.error('Error updating harvest quality:', error);
  }
};

// Smart grade calculation for harvest based on all its inspections
const updateHarvestGradeFromInspections = async (harvestId: string): Promise<void> => {
  try {
    // Get all inspections for this harvest
    const existingInspections = JSON.parse(localStorage.getItem('qualityInspections') || '[]');
    const harvestInspections = existingInspections.filter((inspection: IQualityInspection) => 
      inspection.harvestId === harvestId
    );
    
    if (harvestInspections.length > 0) {
      const calculatedGrade = calculateOverallGrade(harvestInspections);
      updateHarvestQuality(harvestId, calculatedGrade);
      
      console.log(`🧠 Smart grade calculation: Harvest ${harvestId} updated to Grade ${calculatedGrade} based on ${harvestInspections.length} inspection(s)`);
    }
  } catch (error) {
    console.error('Error in smart grade calculation:', error);
  }
};

class QualityService {
  private readonly basePath = '/quality-inspections';

  async getInspections(params?: { 
    page?: number; 
    filters?: Partial<QualityInspectionFilters> 
  }): Promise<ApiResponse<QualityInspectionResponse>> {
    try {
      // Mock implementation - get from localStorage
      const existingInspections = JSON.parse(localStorage.getItem('qualityInspections') || '[]');
      
      const mockResponse: QualityInspectionResponse = {
        inspections: existingInspections,
        currentPage: params?.page || 1,
        totalPages: 1,
        totalItems: existingInspections.length,
        itemsPerPage: 10
      };

      console.log('✅ Retrieved inspections from local storage:', existingInspections);

      return {
        data: mockResponse,
        message: 'Inspections retrieved successfully (local storage)',
        success: true
      };
    } catch (error) {
      console.error('Error fetching quality inspections:', error);
      throw error;
    }
  }

  async getInspectionById(id: string): Promise<ApiResponse<IQualityInspection>> {
    try {
      const response = await apiClient.get(`${this.basePath}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching quality inspection ${id}:`, error);
      throw error;
    }
  }

  async createInspection(
    inspectionData: Partial<IQualityInspection>
  ): Promise<ApiResponse<IQualityInspection>> {
    try {
      console.log('🔍 QualityService - incoming inspection data:', inspectionData);
      console.log('🔍 QualityService - incoming metrics:', inspectionData.metrics);
      
      // Mock implementation - store locally instead of calling backend
      const mockInspection: IQualityInspection = {
        id: 'inspection_' + Date.now(),
        harvestId: inspectionData.harvestId || 'demo-harvest',
        batchId: inspectionData.batchId || 'batch-' + Date.now(),
        inspectorId: inspectionData.inspectorId || 'current-inspector',
        inspectionDate: new Date().toISOString(),
        inspectionType: inspectionData.inspectionType || QualityInspectionType.HARVEST,
        status: QualityInspectionStatus.COMPLETED,
        metrics: {
          appearance: QualityScore.AVERAGE,
          freshness: QualityScore.AVERAGE,
          size: QualityScore.AVERAGE,
          texture: QualityScore.AVERAGE,
          color: QualityScore.AVERAGE,
          aroma: QualityScore.AVERAGE,
          overallGrade: QualityGrade.B,
          defectPercentage: 0,
          moistureContent: 0,
          sugarContent: 0,
          pesticideResidues: false,
          organicCertified: false,
          ...inspectionData.metrics // Override with actual data
        },
        notes: inspectionData.notes || '',
        images: inspectionData.images || [],
        isBlockchainVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Store in localStorage for persistence
      const existingInspections = JSON.parse(localStorage.getItem('qualityInspections') || '[]');
      existingInspections.push(mockInspection);
      localStorage.setItem('qualityInspections', JSON.stringify(existingInspections));

      // Smart auto-update harvest quality grade based on all inspections
      if (mockInspection.harvestId && mockInspection.harvestId !== 'demo-harvest') {
        await updateHarvestGradeFromInspections(mockInspection.harvestId);
      }

      console.log('✅ Quality inspection saved locally:', mockInspection);
      console.log('🔍 Saved metrics details:', {
        defectPercentage: mockInspection.metrics.defectPercentage,
        pesticideResidues: mockInspection.metrics.pesticideResidues,
        organicCertified: mockInspection.metrics.organicCertified,
        overallGrade: mockInspection.metrics.overallGrade
      });

      return {
        data: mockInspection,
        message: 'Quality inspection created successfully (local storage)',
        success: true
      };
    } catch (error) {
      console.error('Error creating quality inspection:', error);
      throw error;
    }
  }

  async updateInspection(
    id: string,
    updates: Partial<IQualityInspection>
  ): Promise<ApiResponse<IQualityInspection>> {
    try {
      const response = await apiClient.put(`${this.basePath}/${id}`, updates);
      return response.data;
    } catch (error) {
      console.error(`Error updating quality inspection ${id}:`, error);
      throw error;
    }
  }

  async deleteInspection(id: string): Promise<ApiResponse<{ id: string }>> {
    try {
      const response = await apiClient.delete(`${this.basePath}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting quality inspection ${id}:`, error);
      throw error;
    }
  }

  async submitToBlockchain(id: string): Promise<ApiResponse<IQualityInspection>> {
    try {
      const response = await apiClient.post(`${this.basePath}/${id}/blockchain`);
      return response.data;
    } catch (error) {
      console.error(`Error submitting quality inspection ${id} to blockchain:`, error);
      throw error;
    }
  }

  async uploadImages(
    inspectionId: string,
    images: File[]
  ): Promise<ApiResponse<{ imageUrls: string[] }>> {
    try {
      const formData = new FormData();
      images.forEach((image, index) => {
        formData.append(`images`, image);
      });

      const response = await apiClient.post(
        `${this.basePath}/${inspectionId}/images`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error(`Error uploading images for inspection ${inspectionId}:`, error);
      throw error;
    }
  }

  async getInspectionsByHarvest(harvestId: string): Promise<ApiResponse<IQualityInspection[]>> {
    try {
      // Mock implementation - get from localStorage
      const existingInspections = JSON.parse(localStorage.getItem('qualityInspections') || '[]');
      const harvestInspections = existingInspections.filter((inspection: IQualityInspection) => 
        inspection.harvestId === harvestId
      );

      console.log(`✅ Retrieved ${harvestInspections.length} inspections for harvest ${harvestId}`);

      return {
        data: harvestInspections,
        message: 'Harvest inspections retrieved successfully (local storage)',
        success: true
      };
    } catch (error) {
      console.error(`Error fetching quality inspections for harvest ${harvestId}:`, error);
      throw error;
    }
  }

  async getAvailableHarvests(): Promise<ApiResponse<IHarvest[]>> {
    try {
      // Get harvests from localStorage (managed by harvestSlice)
      const harvests = getHarvests();
      
      console.log(`✅ Retrieved ${harvests.length} available harvests for quality inspection`);

      return {
        data: harvests,
        message: 'Available harvests retrieved successfully (local storage)',
        success: true
      };
    } catch (error) {
      console.error('Error fetching available harvests:', error);
      throw error;
    }
  }

  async getInspectionsByProduct(productId: string): Promise<ApiResponse<IQualityInspection[]>> {
    try {
      const response = await apiClient.get(`/products/${productId}/quality-inspections`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching quality inspections for product ${productId}:`, error);
      throw error;
    }
  }
}

export const qualityService = new QualityService();