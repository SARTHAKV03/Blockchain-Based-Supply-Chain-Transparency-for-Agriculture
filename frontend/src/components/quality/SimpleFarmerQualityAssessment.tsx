import React, { useState, useEffect } from 'react';
import { QualityScore, QualityGrade } from '../../types';
import { QualityMetric, QualityConfigManager } from '../../config/qualityConfig';

interface SimpleFarmerQualityAssessmentProps {
  productType: 'fruits' | 'vegetables';
  onMetricsChange?: (scores: Record<string, QualityScore>, grade: QualityGrade) => void;
  readOnly?: boolean;
}

export const SimpleFarmerQualityAssessment: React.FC<SimpleFarmerQualityAssessmentProps> = ({
  productType,
  onMetricsChange,
  readOnly = false
}) => {
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [currentGrade, setCurrentGrade] = useState<QualityGrade>(QualityGrade.B);
  const [showAddMetric, setShowAddMetric] = useState(false);
  const [newMetricName, setNewMetricName] = useState('');

  useEffect(() => {
    loadMetrics();
  }, [productType]);

  useEffect(() => {
    calculateGrade();
  }, [scores, metrics]);

  const loadMetrics = () => {
    const loadedMetrics = QualityConfigManager.getConfig(productType);
    setMetrics(loadedMetrics);
    
    // Initialize scores for active metrics (convert from 1-5 to 0-100 scale)
    const initialScores: Record<string, number> = {};
    loadedMetrics.filter(m => m.isActive).forEach(metric => {
      initialScores[metric.id] = 60; // Default to 60/100 (equivalent to 3/5)
    });
    setScores(initialScores);
  };

  const calculateGrade = () => {
    const activeMetrics = metrics.filter(m => m.isActive);
    
    if (activeMetrics.length === 0) {
      setCurrentGrade(QualityGrade.C);
      return;
    }

    let totalWeightedScore = 0;
    let totalWeight = 0;

    activeMetrics.forEach(metric => {
      const score = scores[metric.id] || 60;
      const normalizedScore = score / 20; // Convert 0-100 to 0-5 scale
      const weight = metric.weight;
      
      totalWeightedScore += normalizedScore * weight;
      totalWeight += weight;
    });

    const weightedAverage = totalWeight > 0 ? totalWeightedScore / totalWeight : 3;
    
    let grade: QualityGrade;
    if (weightedAverage >= 4.0) grade = QualityGrade.A;
    else if (weightedAverage >= 3.0) grade = QualityGrade.B;
    else grade = QualityGrade.C;

    setCurrentGrade(grade);
    
    if (onMetricsChange) {
      // Convert back to QualityScore for compatibility
      const qualityScores: Record<string, QualityScore> = {};
      Object.entries(scores).forEach(([metricId, score]) => {
        qualityScores[metricId] = Math.round(score / 20) as QualityScore;
      });
      onMetricsChange(qualityScores, grade);
    }
  };

  const handleScoreChange = (metricId: string, score: number) => {
    setScores(prev => ({
      ...prev,
      [metricId]: score
    }));
  };

  const handleRemoveMetric = (metricId: string) => {
    if (window.confirm('Remove this quality check?')) {
      const updatedMetrics = QualityConfigManager.updateMetric(productType, metricId, {
        isActive: false
      });
      setMetrics(updatedMetrics);
      
      // Remove from scores
      setScores(prev => {
        const newScores = { ...prev };
        delete newScores[metricId];
        return newScores;
      });
    }
  };

  const handleAddMetric = () => {
    if (!newMetricName.trim()) return;
    
    const updatedMetrics = QualityConfigManager.addMetric(productType, {
      name: newMetricName,
      description: `Quality check for ${newMetricName.toLowerCase()}`,
      weight: 1.0,
      isActive: true
    });
    
    setMetrics(updatedMetrics);
    setNewMetricName('');
    setShowAddMetric(false);
    
    // Add to scores with default value
    const newMetricId = updatedMetrics[updatedMetrics.length - 1]?.id;
    if (newMetricId) {
      setScores(prev => ({
        ...prev,
        [newMetricId]: 60
      }));
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getScoreText = (score: number): string => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    if (score >= 40) return 'Poor';
    return 'Very Poor';
  };

  const activeMetrics = metrics.filter(m => m.isActive);
  const overallScore = activeMetrics.length > 0 
    ? Math.round(Object.values(scores).reduce((sum, score) => sum + score, 0) / activeMetrics.length)
    : 0;

  return (
    <div className="simple-farmer-quality">
      {/* Header */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-header bg-primary text-white">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className={`bi bi-${productType === 'fruits' ? 'apple' : 'flower1'} me-2`}></i>
              Quality Check - {productType.charAt(0).toUpperCase() + productType.slice(1)}
            </h5>
            <div className="d-flex align-items-center gap-3">
              <span className="badge bg-light text-dark fs-6">
                Overall: {overallScore}/100
              </span>
              <span className={`badge bg-${currentGrade === 'A' ? 'success' : currentGrade === 'B' ? 'warning' : 'danger'} fs-6`}>
                Grade {currentGrade}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quality Metrics */}
      <div className="row">
        {activeMetrics.map((metric, index) => {
          const score = scores[metric.id] || 60;
          return (
            <div key={metric.id} className="col-lg-6 col-xl-4 mb-3">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h6 className="card-title mb-0 fw-bold">
                      {metric.name}
                    </h6>
                    {!readOnly && !metric.id.startsWith('appearance') && !metric.id.startsWith('color') && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemoveMetric(metric.id)}
                        title="Remove this quality check"
                      >
                        <i className="bi bi-x"></i>
                      </button>
                    )}
                  </div>

                  <p className="text-muted small mb-3">{metric.description}</p>

                  {/* Score Slider */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="small text-muted">Rate Quality (0-100)</span>
                      <span className={`badge bg-${getScoreColor(score)} fs-6`}>
                        {score}/100
                      </span>
                    </div>
                    
                    <input
                      type="range"
                      className={`form-range slider-${getScoreColor(score)}`}
                      min="0"
                      max="100"
                      step="5"
                      value={score}
                      onChange={(e) => !readOnly && handleScoreChange(metric.id, parseInt(e.target.value))}
                      disabled={readOnly}
                    />
                    
                    <div className="d-flex justify-content-between small text-muted mt-1">
                      <span>Poor</span>
                      <span>Fair</span>
                      <span>Good</span>
                      <span>Excellent</span>
                    </div>
                  </div>

                  {/* Score Description */}
                  <div className="text-center">
                    <span className={`badge bg-${getScoreColor(score)} bg-gradient`}>
                      {getScoreText(score)}
                    </span>
                    {metric.weight !== 1.0 && (
                      <small className="d-block text-muted mt-1">
                        Weight: {metric.weight}x
                      </small>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Metric Card */}
        {!readOnly && (
          <div className="col-lg-6 col-xl-4 mb-3">
            <div className="card h-100 border-2 border-dashed border-primary">
              <div className="card-body d-flex flex-column justify-content-center text-center">
                {!showAddMetric ? (
                  <>
                    <i className="bi bi-plus-circle display-4 text-primary mb-3"></i>
                    <h6 className="text-primary">Add Quality Check</h6>
                    <p className="text-muted small mb-3">
                      Add a custom quality metric for your {productType}
                    </p>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => setShowAddMetric(true)}
                    >
                      <i className="bi bi-plus me-2"></i>
                      Add New Check
                    </button>
                  </>
                ) : (
                  <>
                    <h6 className="text-primary mb-3">New Quality Check</h6>
                    <input
                      type="text"
                      className="form-control mb-3"
                      placeholder="e.g., Ripeness, Firmness"
                      value={newMetricName}
                      onChange={(e) => setNewMetricName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddMetric()}
                      autoFocus
                    />
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-success btn-sm flex-fill"
                        onClick={handleAddMetric}
                        disabled={!newMetricName.trim()}
                      >
                        <i className="bi bi-check"></i> Add
                      </button>
                      <button
                        className="btn btn-outline-secondary btn-sm flex-fill"
                        onClick={() => {
                          setShowAddMetric(false);
                          setNewMetricName('');
                        }}
                      >
                        <i className="bi bi-x"></i> Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* No Metrics Message */}
      {activeMetrics.length === 0 && (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
            <h5 className="text-muted">No Quality Checks Active</h5>
            <p className="text-muted">Add some quality checks to rate your {productType}</p>
            {!readOnly && (
              <button
                className="btn btn-primary"
                onClick={() => setShowAddMetric(true)}
              >
                <i className="bi bi-plus me-2"></i>
                Add First Quality Check
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      {!readOnly && activeMetrics.length > 0 && (
        <div className="card border-0 bg-light mt-3">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-6">
                <h6 className="mb-1">Quick Actions</h6>
                <small className="text-muted">Set all metrics to the same score</small>
              </div>
              <div className="col-md-6">
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      const excellentScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => {
                        excellentScores[metric.id] = 90;
                      });
                      setScores(excellentScores);
                    }}
                  >
                    <i className="bi bi-star-fill me-1"></i>
                    All Excellent (90)
                  </button>
                  
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => {
                      const goodScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => {
                        goodScores[metric.id] = 75;
                      });
                      setScores(goodScores);
                    }}
                  >
                    <i className="bi bi-star me-1"></i>
                    All Good (75)
                  </button>
                  
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      const resetScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => {
                        resetScores[metric.id] = 60;
                      });
                      setScores(resetScores);
                    }}
                  >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Reset (60)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grade Explanation */}
      {activeMetrics.length > 0 && (
        <div className="alert alert-info mt-3">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <strong>Overall Quality: {overallScore}/100</strong>
              <span className={`badge ms-2 ${currentGrade === 'A' ? 'bg-success' : currentGrade === 'B' ? 'bg-warning' : 'bg-danger'}`}>
                Grade {currentGrade}
              </span>
            </div>
            <small className="text-muted">
              {currentGrade === 'A' && '🌟 Premium Quality - Ready for market'}
              {currentGrade === 'B' && '✅ Good Quality - Standard grade'}
              {currentGrade === 'C' && '⚠️ Fair Quality - Needs improvement'}
            </small>
          </div>
        </div>
      )}
    </div>
  );
};