export enum QualityGrade {
  A = 'A',
  B = 'B',
  C = 'C'
}

export enum HarvestStatus {
  FARMING = 'farming',
  HARVESTED = 'harvested',
  STORAGE = 'storage',
  PROCESSING = 'processing', 
  CONVERTED = 'converted', // Converted to product
  ARCHIVED = 'archived'
}

export interface IHarvest {
  id: string;
  cropType: string; // Maps to ProductType for consistency
  harvestDate: string; // ISO date string
  quantity: number;
  unit: string; // kg, tons, pieces, etc.
  fieldName: string;
  plotLocation?: string; // Optional GPS coordinates or plot identifier
  qualityGrade: QualityGrade;
  notes?: string;
  status: HarvestStatus;
  
  // Traceability data
  farmerId: string;
  farmerName: string;
  farmName: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Product conversion tracking
  convertedToProducts?: string[]; // Product IDs created from this harvest
  totalConverted?: number; // Quantity converted to products
}

export interface HarvestFormData {
  cropType: string;
  harvestDate: string;
  quantity: number | string;
  unit: string;
  fieldName: string;
  plotLocation: string;
  qualityGrade: QualityGrade | '';
  notes: string;
}

export interface HarvestFilters {
  cropType: string;
  status: HarvestStatus | '';
  qualityGrade: QualityGrade | '';
  searchTerm: string;
  dateRange: {
    start: string;
    end: string;
  } | null;
}

export interface HarvestState {
  harvests: IHarvest[];
  currentHarvest: IHarvest | null;
  isLoading: boolean;
  error: string | null;
  filters: HarvestFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}