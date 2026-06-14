import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { QualityScore, QualityGrade } from '../../types';
import { QualityMetric, QualityConfigManager } from '../../config/qualityConfig';
import { MetricConfigurator } from './MetricConfigurator';

interface SimpleQualityAssessmentProps {
  productType: '' | 'fruits' | 'vegetables';
  onMetricsChange?: (scores: Record<string, QualityScore>, grade: QualityGrade, additionalDetails?: {
    defectPercentage: number;
    pesticideResidues: boolean;
    organicCertified: boolean;
  }) => void;
  showConfigurator?: boolean;
  clearForNewInspection?: boolean;
}

export interface QualityAssessmentRef {
  getCurrentValues: () => {
    defectPercentage: number;
    pesticideResidues: boolean;
    organicCertified: boolean;
  };
}

export const SimpleQualityAssessment = forwardRef<QualityAssessmentRef, SimpleQualityAssessmentProps>(({
  productType,
  onMetricsChange,
  showConfigurator = true,
  clearForNewInspection = false
}, ref) => {
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [scores, setScores] = useState<Record<string, QualityScore>>({});
  const [showConfig, setShowConfig] = useState(false);
  const [currentGrade, setCurrentGrade] = useState<QualityGrade>(QualityGrade.B);
  
  // Additional quality details
  const [defectPercentage, setDefectPercentage] = useState<number>(0);
  const [pesticideResidues, setPesticideResidues] = useState<boolean>(false);
  const [organicCertified, setOrganicCertified] = useState<boolean>(false);

  // Expose current values through ref
  useImperativeHandle(ref, () => ({
    getCurrentValues: () => ({
      defectPercentage,
      pesticideResidues,
      organicCertified
    })
  }));

  useEffect(() => {
    loadMetrics();
  }, [productType]);

  useEffect(() => {
    if (clearForNewInspection) {
      clearAll();
    }
  }, [clearForNewInspection]);

  const loadMetrics = () => {
    const loadedMetrics = QualityConfigManager.getConfig(productType);
    setMetrics(loadedMetrics);
    
    // Initialize scores for active metrics
    const initialScores: Record<string, QualityScore> = {};
    loadedMetrics.filter((m: QualityMetric) => m.isActive).forEach((metric: QualityMetric) => {
      initialScores[metric.id] = QualityScore.AVERAGE;
    });
    setScores(initialScores);
  };

  const clearAll = () => {
    // Reset all states
    setScores({});
    setCurrentGrade(QualityGrade.B);
    setDefectPercentage(0);
    setPesticideResidues(false);
    setOrganicCertified(false);
    loadMetrics();
  };

  const handleScoreChange = (metricId: string, score: QualityScore) => {
    const newScores = { ...scores, [metricId]: score };
    setScores(newScores);
    calculateGrade(newScores);
  };

  const calculateGrade = (currentScores: Record<string, QualityScore> = scores) => {
    const activeMetrics = metrics.filter(m => m.isActive);
    const grade = QualityConfigManager.calculateGrade(currentScores, activeMetrics);
    setCurrentGrade(grade);
    
    const additionalDetails = {
      defectPercentage,
      pesticideResidues,
      organicCertified
    };
    
    if (onMetricsChange) {
      onMetricsChange(currentScores, grade, additionalDetails);
    }
  };

  const handleConfigChange = (updatedMetrics: QualityMetric[]) => {
    setMetrics(updatedMetrics);
    
    // Update scores to only include active metrics
    const newScores: Record<string, QualityScore> = {};
    updatedMetrics.filter(m => m.isActive).forEach(metric => {
      newScores[metric.id] = scores[metric.id] || QualityScore.AVERAGE;
    });
    setScores(newScores);
    calculateGrade(newScores);
  };

  const renderStarRating = (metric: QualityMetric, value: QualityScore) => {
    return (
      <div className="d-flex gap-1 align-items-center">
        <div className="d-flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`btn btn-sm ${star <= value ? 'text-warning' : 'text-muted'}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleScoreChange(metric.id, star as QualityScore);
              }}
              style={{ 
                border: 'none', 
                background: 'none', 
                padding: '4px 6px',
                fontSize: '18px',
                cursor: 'pointer'
              }}
              title={`Rate ${metric.name}: ${star}/5`}
            >
              {star <= value ? '★' : '☆'}
            </button>
          ))}
        </div>
        <span className="ms-2 small text-muted">
          ({value}/5 - {value >= 5 ? 'Excellent' : value >= 4 ? 'Good' : value >= 3 ? 'Average' : value >= 2 ? 'Poor' : 'Unacceptable'})
        </span>
        <small className="ms-2 badge bg-info">
          {metric.weight}x
        </small>
      </div>
    );
  };

  const activeMetrics = metrics.filter(m => m.isActive);
  const totalWeight = activeMetrics.reduce((sum, m) => sum + m.weight, 0);

  return (
    <div className="simple-quality-assessment">
      {/* Quality Assessment Header */}
      <div className="card border-0 mb-3 bg-light">
        <div className="card-body py-3">
          <div className="d-flex align-items-center">
            <span className="me-3 fs-4">⭐</span>
            <div>
              <h6 className="mb-1">Quality Assessment</h6>
              <small className="text-muted">
                Rate each quality metric and create your inspection record.
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Header with Product Type and Configuration Toggle */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h6 className="fw-bold text-primary mb-1">
            <i className={`bi bi-${productType === 'fruits' ? 'apple' : 'flower1'} me-2`}></i>
            {productType.charAt(0).toUpperCase() + productType.slice(1)} Quality Assessment
          </h6>
          <small className="text-muted">
            {activeMetrics.length} active metrics • Total weight: {totalWeight.toFixed(1)}
          </small>
        </div>
        
        {showConfigurator && (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowConfig(!showConfig);
            }}
          >
            <i className={`bi bi-${showConfig ? 'eye-slash' : 'gear'} me-1`}></i>
            {showConfig ? 'Hide Config' : 'Configure'}
          </button>
        )}
      </div>

      {/* Metric Configurator */}
      {showConfig && productType !== '' && (
        <div className="mb-4">
          <MetricConfigurator
            type={productType as 'fruits' | 'vegetables'}
            onConfigChange={handleConfigChange}
          />
        </div>
      )}

      {/* Show info message when no product type is selected and configurator is opened */}
      {showConfig && productType === '' && (
        <div className="mb-4">
          <div className="alert alert-warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Please select a specific product type (Fruits or Vegetables) to configure metrics.
          </div>
        </div>
      )}

      {/* Quality Assessment Grid */}
      {activeMetrics.length > 0 ? (
        <div className="row">
          {activeMetrics.map((metric) => (
            <div key={metric.id} className="col-md-6 mb-3">
              <div className="card border-0 bg-light h-100">
                <div className="card-body p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <label className="form-label fw-semibold mb-1">
                      {metric.name}
                    </label>
                    <div className="d-flex gap-1">
                      <span className="badge bg-info small">
                        {metric.weight}x weight
                      </span>
                    </div>
                  </div>
                  <p className="small text-muted mb-2">{metric.description}</p>
                  {renderStarRating(metric, scores[metric.id] || QualityScore.AVERAGE)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">
          <i className="bi bi-info-circle me-2"></i>
          {productType === '' ? (
            'Please select a product type to begin quality assessment.'
          ) : (
            <>
              No active quality metrics configured for {productType}. 
              {showConfigurator && (
                <button
                  type="button"
                  className="btn btn-link p-0 ms-2"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowConfig(true);
                  }}
                >
                  Configure metrics
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Additional Quality Details */}
      <div className="card border-0 bg-light mt-4">
        <div className="card-header bg-primary text-white py-2">
          <h6 className="mb-0">
            <i className="bi bi-clipboard-data me-2"></i>
            Additional Quality Details
          </h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 mb-3">
              <label htmlFor="defectPercentage" className="form-label fw-semibold">
                Defect Percentage
              </label>
              <div className="input-group">
                <input
                  type="range"
                  className="form-range"
                  id="defectPercentage"
                  min="0"
                  max="100"
                  value={defectPercentage}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setDefectPercentage(value);
                    calculateGrade();
                  }}
                />
                <div className="mt-1">
                  <span className="badge bg-secondary">{defectPercentage}%</span>
                </div>
              </div>
              <div className="form-text">
                Percentage of defective items in the batch
              </div>
            </div>
            
            <div className="col-md-4 mb-3">
              <label className="form-label fw-semibold">Pesticide Residues</label>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="pesticideResidues"
                  checked={pesticideResidues}
                  onChange={(e) => {
                    setPesticideResidues(e.target.checked);
                    calculateGrade();
                  }}
                />
                <label className="form-check-label" htmlFor="pesticideResidues">
                  <i className={`bi bi-${pesticideResidues ? 'exclamation-triangle text-warning' : 'check-circle text-success'} me-2`}></i>
                  {pesticideResidues ? 'Detected' : 'Not Detected'}
                </label>
              </div>
              <div className="form-text">
                Presence of pesticide residues
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label fw-semibold">Organic Certified</label>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="organicCertified"
                  checked={organicCertified}
                  onChange={(e) => {
                    setOrganicCertified(e.target.checked);
                    calculateGrade();
                  }}
                />
                <label className="form-check-label" htmlFor="organicCertified">
                  <i className={`bi bi-${organicCertified ? 'check-circle text-success' : 'x-circle text-muted'} me-2`}></i>
                  {organicCertified ? 'Certified Organic' : 'Not Certified'}
                </label>
              </div>
              <div className="form-text">
                Organic certification status
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Grade Display */}
      {activeMetrics.length > 0 && (
        <div className="alert alert-info mt-3">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <strong>Overall Quality Grade: </strong>
              <span className={`badge ${currentGrade === 'A' ? 'bg-success' : currentGrade === 'B' ? 'bg-warning' : 'bg-danger'} fs-6`}>
                Grade {currentGrade}
              </span>
            </div>
            <small className="text-muted">
              Based on {activeMetrics.length} weighted metrics
            </small>
          </div>
          
          {/* Grade Explanation */}
          <div className="mt-2">
            <small className="text-muted">
              {currentGrade === 'A' && '🌟 Excellent quality - Premium grade product'}
              {currentGrade === 'B' && '✅ Good quality - Standard commercial grade'}
              {currentGrade === 'C' && '⚠️ Fair quality - May require additional processing'}
            </small>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      {activeMetrics.length > 0 && (
        <div className="d-flex gap-2 mt-3">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Reset scores to average (3 stars)
              const resetScores: Record<string, QualityScore> = {};
              activeMetrics.forEach(metric => {
                resetScores[metric.id] = QualityScore.AVERAGE;
              });
              setScores(resetScores);
              
              // Reset additional quality details
              setDefectPercentage(0);
              setPesticideResidues(false);
              setOrganicCertified(false);
              
              calculateGrade(resetScores);
            }}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Reset Scores
          </button>
        </div>
      )}
    </div>
  );
});