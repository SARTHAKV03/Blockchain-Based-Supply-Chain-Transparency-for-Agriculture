// Simple fruit and vegetable quality metrics
import { QualityScore, QualityGrade } from '../types';

export interface QualityMetric {
  id: string;
  name: string;
  description: string;
  weight: number;
  isActive: boolean;
}

export interface QualityConfig {
  type: 'fruits' | 'vegetables';
  metrics: QualityMetric[];
}

// Default Fruit Metrics
export const FRUIT_METRICS: QualityMetric[] = [
  {
    id: 'appearance',
    name: 'Appearance',
    description: 'Overall visual appeal and surface condition',
    weight: 1.0,
    isActive: true
  },
  {
    id: 'color',
    name: 'Color',
    description: 'Proper color development and ripeness indicators',
    weight: 1.2,
    isActive: true
  },
  {
    id: 'size',
    name: 'Size Consistency',
    description: 'Uniform sizing across the batch',
    weight: 0.8,
    isActive: true
  },
  {
    id: 'firmness',
    name: 'Firmness',
    description: 'Proper texture and ripeness level',
    weight: 1.1,
    isActive: true
  },
  {
    id: 'sweetness',
    name: 'Sweetness',
    description: 'Sugar content and taste appeal',
    weight: 1.0,
    isActive: true
  },
  {
    id: 'aroma',
    name: 'Aroma',
    description: 'Natural fruit smell and freshness',
    weight: 0.9,
    isActive: true
  }
];

// Default Vegetable Metrics
export const VEGETABLE_METRICS: QualityMetric[] = [
  {
    id: 'appearance',
    name: 'Appearance',
    description: 'Overall visual appeal and surface condition',
    weight: 1.0,
    isActive: true
  },
  {
    id: 'freshness',
    name: 'Freshness',
    description: 'How fresh and crisp the vegetable appears',
    weight: 1.3,
    isActive: true
  },
  {
    id: 'size',
    name: 'Size Consistency',
    description: 'Uniform sizing across the batch',
    weight: 0.9,
    isActive: true
  },
  {
    id: 'texture',
    name: 'Texture',
    description: 'Proper crispness and firmness',
    weight: 1.1,
    isActive: true
  },
  {
    id: 'leafIntegrity',
    name: 'Leaf/Surface Quality',
    description: 'No browning, wilting, or damage',
    weight: 1.2,
    isActive: true
  },
  {
    id: 'cleanliness',
    name: 'Cleanliness',
    description: 'Free from dirt, debris, and blemishes',
    weight: 0.8,
    isActive: true
  }
];

// Quality Configuration Manager
export class QualityConfigManager {
  private static readonly STORAGE_KEY = 'agrichain_quality_config';

  // Get configuration from localStorage or default
  static getConfig(type: '' | 'fruits' | 'vegetables'): QualityMetric[] {
    // Return empty array if no product type selected
    if (type === '') {
      return [];
    }
    
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const configs = JSON.parse(stored);
        if (configs[type]) {
          return configs[type];
        }
      }
    } catch (error) {
      console.warn('Failed to load quality config from storage:', error);
    }
    
    // Return default configuration
    return type === 'fruits' ? [...FRUIT_METRICS] : [...VEGETABLE_METRICS];
  }

  // Get default configuration for a specific type
  static getDefaultConfig(type: 'fruits' | 'vegetables'): QualityMetric[] {
    return type === 'fruits' ? [...FRUIT_METRICS] : [...VEGETABLE_METRICS];
  }

  // Save configuration to localStorage
  static saveConfig(type: 'fruits' | 'vegetables', metrics: QualityMetric[]): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      const configs = stored ? JSON.parse(stored) : {};
      
      configs[type] = metrics;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(configs));
    } catch (error) {
      console.error('Failed to save quality config:', error);
    }
  }

  // Reset to default configuration
  static resetToDefault(type: 'fruits' | 'vegetables'): QualityMetric[] {
    const defaultMetrics = type === 'fruits' ? [...FRUIT_METRICS] : [...VEGETABLE_METRICS];
    this.saveConfig(type, defaultMetrics);
    return defaultMetrics;
  }

  // Add new metric
  static addMetric(type: 'fruits' | 'vegetables', metric: Omit<QualityMetric, 'id'>): QualityMetric[] {
    const currentMetrics = this.getConfig(type);
    const newMetric: QualityMetric = {
      ...metric,
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
    };
    
    const updatedMetrics = [...currentMetrics, newMetric];
    this.saveConfig(type, updatedMetrics);
    return updatedMetrics;
  }

  // Update existing metric
  static updateMetric(type: 'fruits' | 'vegetables', metricId: string, updates: Partial<QualityMetric>): QualityMetric[] {
    const currentMetrics = this.getConfig(type);
    const updatedMetrics = currentMetrics.map(metric => 
      metric.id === metricId ? { ...metric, ...updates } : metric
    );
    
    this.saveConfig(type, updatedMetrics);
    return updatedMetrics;
  }

  // Remove metric
  static removeMetric(type: 'fruits' | 'vegetables', metricId: string): QualityMetric[] {
    const currentMetrics = this.getConfig(type);
    const updatedMetrics = currentMetrics.filter(metric => metric.id !== metricId);
    
    this.saveConfig(type, updatedMetrics);
    return updatedMetrics;
  }

  // Calculate grade based on scores and weights
  static calculateGrade(scores: Record<string, QualityScore>, metrics: QualityMetric[]): QualityGrade {
    const activeMetrics = metrics.filter(m => m.isActive);
    
    if (activeMetrics.length === 0) return QualityGrade.C;

    let totalWeightedScore = 0;
    let totalWeight = 0;

    activeMetrics.forEach(metric => {
      const score = scores[metric.id] || QualityScore.AVERAGE;
      totalWeightedScore += score * metric.weight;
      totalWeight += metric.weight;
    });

    const weightedAverage = totalWeight > 0 ? totalWeightedScore / totalWeight : 3;

    if (weightedAverage >= 4.0) return QualityGrade.A;
    if (weightedAverage >= 3.0) return QualityGrade.B;
    return QualityGrade.C;
  }
}