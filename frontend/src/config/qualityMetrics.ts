// Quality metrics configuration system
import { QualityInspectionType } from '../types';

export interface QualityMetricConfig {
  id: string;
  name: string;
  description: string;
  category: QualityMetricCategory;
  isRequired: boolean;
  weight: number; // For weighted average calculation
  applicableCrops: string[];
  inspectionTypes: QualityInspectionType[];
}

export enum QualityMetricCategory {
  VISUAL = 'VISUAL',
  PHYSICAL = 'PHYSICAL',
  CHEMICAL = 'CHEMICAL',
  BIOLOGICAL = 'BIOLOGICAL',
  SENSORY = 'SENSORY'
}

export interface CropQualityConfig {
  cropType: string;
  metrics: QualityMetricConfig[];
  gradeWeights: {
    [key: string]: number; // metric id -> weight
  };
  specialRequirements?: {
    [key: string]: any;
  };
}

// Predefined metric configurations
export const QUALITY_METRICS_LIBRARY: QualityMetricConfig[] = [
  // Visual Metrics
  {
    id: 'appearance',
    name: 'Appearance',
    description: 'Overall visual appeal and surface condition',
    category: QualityMetricCategory.VISUAL,
    isRequired: true,
    weight: 1.0,
    applicableCrops: ['*'], // All crops
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  {
    id: 'color',
    name: 'Color',
    description: 'Proper color development and uniformity',
    category: QualityMetricCategory.VISUAL,
    isRequired: true,
    weight: 1.0,
    applicableCrops: ['*'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  {
    id: 'size',
    name: 'Size Consistency',
    description: 'Uniform sizing across the batch',
    category: QualityMetricCategory.PHYSICAL,
    isRequired: true,
    weight: 0.8,
    applicableCrops: ['*'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  
  // Physical Metrics
  {
    id: 'texture',
    name: 'Texture',
    description: 'Firmness and tactile properties',
    category: QualityMetricCategory.PHYSICAL,
    isRequired: true,
    weight: 1.0,
    applicableCrops: ['*'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  {
    id: 'freshness',
    name: 'Freshness',
    description: 'Overall freshness and ripeness level',
    category: QualityMetricCategory.PHYSICAL,
    isRequired: true,
    weight: 1.2, // Higher weight for perishables
    applicableCrops: ['*'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.STORAGE]
  },
  
  // Sensory Metrics
  {
    id: 'aroma',
    name: 'Aroma',
    description: 'Natural smell and absence of off-odors',
    category: QualityMetricCategory.SENSORY,
    isRequired: true,
    weight: 0.9,
    applicableCrops: ['*'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.STORAGE]
  },
  
  // Crop-specific metrics
  {
    id: 'sweetness',
    name: 'Sweetness Level',
    description: 'Sugar content and sweetness perception',
    category: QualityMetricCategory.SENSORY,
    isRequired: false,
    weight: 1.1,
    applicableCrops: ['fruits', 'apple', 'grape', 'orange', 'mango'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  {
    id: 'crispness',
    name: 'Crispness',
    description: 'Crunch and snap quality',
    category: QualityMetricCategory.PHYSICAL,
    isRequired: false,
    weight: 0.8,
    applicableCrops: ['apple', 'carrot', 'lettuce', 'celery'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.PACKAGING]
  },
  {
    id: 'leafIntegrity',
    name: 'Leaf Integrity',
    description: 'Leaf damage and browning assessment',
    category: QualityMetricCategory.VISUAL,
    isRequired: true,
    weight: 1.0,
    applicableCrops: ['lettuce', 'spinach', 'cabbage', 'kale'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.STORAGE]
  },
  {
    id: 'grainMoisture',
    name: 'Grain Moisture',
    description: 'Optimal moisture content for storage',
    category: QualityMetricCategory.CHEMICAL,
    isRequired: true,
    weight: 1.3,
    applicableCrops: ['wheat', 'rice', 'corn', 'barley'],
    inspectionTypes: [QualityInspectionType.HARVEST, QualityInspectionType.STORAGE]
  }
];

// Crop-specific configurations
export const CROP_QUALITY_CONFIGS: CropQualityConfig[] = [
  {
    cropType: 'apple',
    metrics: QUALITY_METRICS_LIBRARY.filter(m => 
      m.applicableCrops.includes('*') || 
      m.applicableCrops.includes('apple') || 
      m.applicableCrops.includes('fruits')
    ),
    gradeWeights: {
      'appearance': 1.0,
      'color': 1.0,
      'size': 0.8,
      'texture': 1.0,
      'freshness': 1.2,
      'aroma': 0.9,
      'sweetness': 1.1,
      'crispness': 0.8
    }
  },
  {
    cropType: 'lettuce',
    metrics: QUALITY_METRICS_LIBRARY.filter(m => 
      m.applicableCrops.includes('*') || 
      m.applicableCrops.includes('lettuce')
    ),
    gradeWeights: {
      'appearance': 1.0,
      'color': 1.0,
      'size': 0.7,
      'texture': 0.9,
      'freshness': 1.3,
      'aroma': 0.8,
      'leafIntegrity': 1.2,
      'crispness': 0.9
    }
  },
  {
    cropType: 'wheat',
    metrics: QUALITY_METRICS_LIBRARY.filter(m => 
      m.applicableCrops.includes('*') || 
      m.applicableCrops.includes('wheat')
    ),
    gradeWeights: {
      'appearance': 0.8,
      'color': 0.9,
      'size': 1.0,
      'texture': 0.7,
      'freshness': 0.6,
      'aroma': 0.8,
      'grainMoisture': 1.4
    }
  }
];

// Default fallback configuration
export const DEFAULT_QUALITY_CONFIG: CropQualityConfig = {
  cropType: 'default',
  metrics: QUALITY_METRICS_LIBRARY.filter(m => 
    m.applicableCrops.includes('*') && m.isRequired
  ),
  gradeWeights: {
    'appearance': 1.0,
    'color': 1.0,
    'size': 1.0,
    'texture': 1.0,
    'freshness': 1.0,
    'aroma': 1.0
  }
};