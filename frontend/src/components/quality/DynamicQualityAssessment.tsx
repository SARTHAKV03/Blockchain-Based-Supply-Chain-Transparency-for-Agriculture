import React from 'react';
import { QualityScore } from '../../types';
import { QualityMetricConfig, QualityMetricCategory } from '../../config/qualityMetrics';
import { useQualityMetrics } from '../../hooks/useQualityMetrics';

interface DynamicQualityAssessmentProps {
  cropType?: string;
  inspectionType?: string;
  onMetricsChange?: (metrics: Record<string, QualityScore>, grade: string) => void;
}

export const DynamicQualityAssessment: React.FC<DynamicQualityAssessmentProps> = ({
  cropType,
  inspectionType,
  onMetricsChange
}) => {
  const {
    availableMetrics,
    metricValues,
    currentGrade,
    updateMetric,
    getMetricsByCategory
  } = useQualityMetrics({ cropType, inspectionType });

  const renderStarRating = (metric: QualityMetricConfig, value: QualityScore) => {
    return (
      <div className="d-flex gap-1 align-items-center">
        <div className="d-flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`btn btn-sm ${star <= value ? 'text-warning' : 'text-muted'}`}
              onClick={() => {
                updateMetric(metric.id, star as QualityScore);
                if (onMetricsChange) {
                  const newMetrics = { ...metricValues, [metric.id]: star as QualityScore };
                  onMetricsChange(newMetrics, currentGrade);
                }
              }}
              style={{ border: 'none', background: 'none', padding: '2px' }}
              title={`Rate ${metric.name}: ${star}/5`}
            >
              <i className={`bi bi-star${star <= value ? '-fill' : ''}`}></i>
            </button>
          ))}
        </div>
        <span className="ms-2 small text-muted">
          ({value}/5 - {value >= 5 ? 'Excellent' : value >= 4 ? 'Good' : value >= 3 ? 'Average' : value >= 2 ? 'Poor' : 'Unacceptable'})
        </span>
        {metric.weight !== 1.0 && (
          <small className="ms-2 badge bg-info">
            Weight: {metric.weight}x
          </small>
        )}
      </div>
    );
  };

  const getCategoryIcon = (category: QualityMetricCategory): string => {
    switch (category) {
      case QualityMetricCategory.VISUAL: return 'bi-eye';
      case QualityMetricCategory.PHYSICAL: return 'bi-hand-index';
      case QualityMetricCategory.CHEMICAL: return 'bi-droplet';
      case QualityMetricCategory.BIOLOGICAL: return 'bi-bug';
      case QualityMetricCategory.SENSORY: return 'bi-nose';
      default: return 'bi-clipboard-data';
    }
  };

  const getCategoryColor = (category: QualityMetricCategory): string => {
    switch (category) {
      case QualityMetricCategory.VISUAL: return 'primary';
      case QualityMetricCategory.PHYSICAL: return 'success';
      case QualityMetricCategory.CHEMICAL: return 'warning';
      case QualityMetricCategory.BIOLOGICAL: return 'danger';
      case QualityMetricCategory.SENSORY: return 'info';
      default: return 'secondary';
    }
  };

  const groupedMetrics = getMetricsByCategory();

  React.useEffect(() => {
    if (onMetricsChange) {
      onMetricsChange(metricValues, currentGrade);
    }
  }, [metricValues, currentGrade, onMetricsChange]);

  return (
    <div className="dynamic-quality-assessment">
      {/* Configuration Info */}
      <div className="row mb-3">
        <div className="col-12">
          <div className="alert alert-info d-flex align-items-center">
            <i className="bi bi-info-circle me-2"></i>
            <div>
              <strong>Assessment Configuration:</strong> 
              {cropType && <span className="ms-2 badge bg-primary">{cropType}</span>}
              {inspectionType && <span className="ms-2 badge bg-secondary">{inspectionType}</span>}
              <span className="ms-2 text-muted">
                ({availableMetrics.length} metrics active)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics by Category */}
      {Object.entries(groupedMetrics).map(([category, metrics]) => (
        <div key={category} className="mb-4">
          <h6 className={`fw-bold text-${getCategoryColor(category as QualityMetricCategory)} mb-3`}>
            <i className={`${getCategoryIcon(category as QualityMetricCategory)} me-2`}></i>
            {category.replace('_', ' ')} ASSESSMENT
            <span className="ms-2 badge bg-light text-dark">
              {metrics.length} metric{metrics.length !== 1 ? 's' : ''}
            </span>
          </h6>
          
          <div className="row">
            {metrics.map((metric) => (
              <div key={metric.id} className="col-md-6 mb-3">
                <div className="card border-0 bg-light">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <label className="form-label fw-semibold mb-1">
                        {metric.name}
                        {metric.isRequired && <span className="text-danger ms-1">*</span>}
                      </label>
                      {!metric.isRequired && (
                        <small className="badge bg-secondary">Optional</small>
                      )}
                    </div>
                    
                    <p className="small text-muted mb-2">{metric.description}</p>
                    
                    {renderStarRating(metric, metricValues[metric.id] || QualityScore.AVERAGE)}
                    
                    {/* Applicable crops info */}
                    {metric.applicableCrops.length > 0 && !metric.applicableCrops.includes('*') && (
                      <div className="mt-2">
                        <small className="text-muted">
                          <i className="bi bi-plant me-1"></i>
                          Specific to: {metric.applicableCrops.join(', ')}
                        </small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* No metrics message */}
      {availableMetrics.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-exclamation-triangle display-1 text-warning mb-3"></i>
          <h5 className="text-muted">No Quality Metrics Available</h5>
          <p className="text-muted">
            No quality metrics are configured for this crop type and inspection type combination.
          </p>
        </div>
      )}

      {/* Current Grade Display */}
      {availableMetrics.length > 0 && (
        <div className="alert alert-info">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <strong>Current Overall Grade: </strong>
              <span className={`badge ${currentGrade === 'A' ? 'bg-success' : currentGrade === 'B' ? 'bg-warning' : 'bg-danger'} fs-6`}>
                {currentGrade}
              </span>
            </div>
            <small className="text-muted">
              Based on {availableMetrics.length} weighted metrics
            </small>
          </div>
        </div>
      )}
    </div>
  );
};