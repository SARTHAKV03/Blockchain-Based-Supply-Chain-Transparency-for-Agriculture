import { useState, useEffect, useMemo } from 'react';
import { 
  QualityMetricConfig, 
  CropQualityConfig, 
  CROP_QUALITY_CONFIGS, 
  DEFAULT_QUALITY_CONFIG 
} from '../config/qualityMetrics';
import { QualityScore, QualityGrade } from '../types';

interface UseQualityMetricsProps {
  cropType?: string;
  inspectionType?: string;
}

interface QualityMetricValue {
  metricId: string;
  score: QualityScore;
}

export const useQualityMetrics = ({ cropType, inspectionType }: UseQualityMetricsProps = {}) => {
  const [metricValues, setMetricValues] = useState<Record<string, QualityScore>>({});

  // Get the configuration for the current crop
  const cropConfig: CropQualityConfig = useMemo(() => {
    if (!cropType) return DEFAULT_QUALITY_CONFIG;
    
    return CROP_QUALITY_CONFIGS.find(config => 
      config.cropType.toLowerCase() === cropType.toLowerCase()
    ) || DEFAULT_QUALITY_CONFIG;
  }, [cropType]);

  // Filter metrics based on inspection type
  const availableMetrics: QualityMetricConfig[] = useMemo(() => {
    return cropConfig.metrics.filter(metric => {
      if (!inspectionType) return true;
      return metric.inspectionTypes.some(type => type === inspectionType);
    });
  }, [cropConfig, inspectionType]);

  // Initialize metric values
  useEffect(() => {
    const initialValues: Record<string, QualityScore> = {};
    availableMetrics.forEach(metric => {
      initialValues[metric.id] = QualityScore.AVERAGE;
    });
    setMetricValues(initialValues);
  }, [availableMetrics]);

  // Update a specific metric value
  const updateMetric = (metricId: string, score: QualityScore) => {
    setMetricValues(prev => ({
      ...prev,
      [metricId]: score
    }));
  };

  // Calculate weighted average grade
  const calculateGrade = (): QualityGrade => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    availableMetrics.forEach(metric => {
      const score = metricValues[metric.id] || QualityScore.AVERAGE;
      const weight = cropConfig.gradeWeights[metric.id] || 1.0;
      
      totalWeightedScore += score * weight;
      totalWeight += weight;
    });

    const weightedAverage = totalWeight > 0 ? totalWeightedScore / totalWeight : 3;

    if (weightedAverage >= 4.0) return QualityGrade.A;
    if (weightedAverage >= 3.0) return QualityGrade.B;
    return QualityGrade.C;
  };

  // Get metric categories for grouping
  const getMetricsByCategory = () => {
    const grouped: Record<string, QualityMetricConfig[]> = {};
    
    availableMetrics.forEach(metric => {
      const category = metric.category;
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(metric);
    });

    return grouped;
  };

  // Get metric details
  const getMetricDetails = (metricId: string) => {
    return availableMetrics.find(metric => metric.id === metricId);
  };

  // Reset all metrics to default
  const resetMetrics = () => {
    const defaultValues: Record<string, QualityScore> = {};
    availableMetrics.forEach(metric => {
      defaultValues[metric.id] = QualityScore.AVERAGE;
    });
    setMetricValues(defaultValues);
  };

  // Export current state for form submission
  const exportMetrics = () => {
    return {
      scores: metricValues,
      grade: calculateGrade(),
      config: {
        cropType: cropConfig.cropType,
        metricsUsed: availableMetrics.map(m => m.id),
        weights: cropConfig.gradeWeights
      }
    };
  };

  return {
    // Configuration
    cropConfig,
    availableMetrics,
    
    // Values
    metricValues,
    currentGrade: calculateGrade(),
    
    // Actions
    updateMetric,
    resetMetrics,
    
    // Utilities
    getMetricsByCategory,
    getMetricDetails,
    exportMetrics
  };
};