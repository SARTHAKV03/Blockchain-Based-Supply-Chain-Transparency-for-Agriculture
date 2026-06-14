import React, { useState, useEffect } from 'react';
import { QualityScore, QualityGrade } from '../../types';
import { QualityMetric, QualityConfigManager } from '../../config/qualityConfig';

interface SuperSimpleQualityProps {
  productType: 'fruits' | 'vegetables';
  onMetricsChange?: (scores: Record<string, QualityScore>, grade: QualityGrade) => void;
  readOnly?: boolean;
}

export const SuperSimpleQuality: React.FC<SuperSimpleQualityProps> = ({
  productType,
  onMetricsChange,
  readOnly = false
}) => {
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [currentGrade, setCurrentGrade] = useState<QualityGrade>(QualityGrade.B);
  const [showAddForm, setShowAddForm] = useState(false);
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
    
    // Initialize scores
    const initialScores: Record<string, number> = {};
    loadedMetrics.filter(m => m.isActive).forEach(metric => {
      initialScores[metric.id] = 3; // Default to Good (3/5)
    });
    setScores(initialScores);
  };

  const calculateGrade = () => {
    const activeMetrics = metrics.filter(m => m.isActive);
    
    if (activeMetrics.length === 0) {
      setCurrentGrade(QualityGrade.C);
      return;
    }

    const averageScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / activeMetrics.length;
    
    let grade: QualityGrade;
    if (averageScore >= 4.0) grade = QualityGrade.A;
    else if (averageScore >= 3.0) grade = QualityGrade.B;
    else grade = QualityGrade.C;

    setCurrentGrade(grade);
    
    if (onMetricsChange) {
      const qualityScores: Record<string, QualityScore> = {};
      Object.entries(scores).forEach(([metricId, score]) => {
        qualityScores[metricId] = score as QualityScore;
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
      description: `Check ${newMetricName.toLowerCase()} quality`,
      weight: 1.0,
      isActive: true
    });
    
    setMetrics(updatedMetrics);
    setNewMetricName('');
    setShowAddForm(false);
    
    const newMetricId = updatedMetrics[updatedMetrics.length - 1]?.id;
    if (newMetricId) {
      setScores(prev => ({
        ...prev,
        [newMetricId]: 3
      }));
    }
  };

  const getScoreText = (score: number): string => {
    switch(score) {
      case 5: return 'Excellent';
      case 4: return 'Good';
      case 3: return 'Fair';
      case 2: return 'Poor';
      case 1: return 'Very Poor';
      default: return 'Fair';
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 4) return 'success';
    if (score >= 3) return 'warning';
    return 'danger';
  };

  const activeMetrics = metrics.filter(m => m.isActive);
  const overallScore = activeMetrics.length > 0 
    ? (Object.values(scores).reduce((sum, score) => sum + score, 0) / activeMetrics.length).toFixed(1)
    : '0';

  return (
    <div className="super-simple-quality">
      {/* Header */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="fw-bold text-primary mb-0">
            <i className={`bi bi-${productType === 'fruits' ? 'apple' : 'flower1'} me-2`}></i>
            Rate Your {productType.charAt(0).toUpperCase() + productType.slice(1)} Quality
          </h5>
          <div className="text-end">
            <div className="h4 mb-1">
              <span className={`badge bg-${currentGrade === 'A' ? 'success' : currentGrade === 'B' ? 'warning' : 'danger'} fs-5`}>
                Grade {currentGrade}
              </span>
            </div>
            <small className="text-muted">Average: {overallScore}/5</small>
          </div>
        </div>
      </div>

      {/* Quality Checks */}
      <div className="row g-3 mb-4">
        {activeMetrics.map((metric) => {
          const score = scores[metric.id] || 3;
          return (
            <div key={metric.id} className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h6 className="card-title mb-0 fw-bold">{metric.name}</h6>
                    {!readOnly && !metric.id.includes('appearance') && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemoveMetric(metric.id)}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <p className="text-muted small mb-4">{metric.description}</p>

                  {/* Simple Button Rating */}
                  <div className="text-center">
                    <p className="small fw-semibold mb-3">How good is this?</p>
                    
                    <div className="btn-group-vertical d-grid gap-2" role="group">
                      {[
                        { value: 5, label: 'Excellent', icon: '😍', color: 'success' },
                        { value: 4, label: 'Good', icon: '😊', color: 'success' },
                        { value: 3, label: 'Fair', icon: '😐', color: 'warning' },
                        { value: 2, label: 'Poor', icon: '😕', color: 'danger' },
                        { value: 1, label: 'Very Poor', icon: '😞', color: 'danger' }
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={`btn ${score === option.value ? `btn-${option.color}` : 'btn-outline-secondary'} py-2`}
                          onClick={() => !readOnly && handleScoreChange(metric.id, option.value)}
                          disabled={readOnly}
                        >
                          <span className="me-2">{option.icon}</span>
                          {option.label}
                          {score === option.value && <i className="bi bi-check-circle ms-2"></i>}
                        </button>
                      ))}
                    </div>
                    
                    <div className="mt-3">
                      <span className={`badge bg-${getScoreColor(score)} fs-6`}>
                        Selected: {getScoreText(score)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Quality Check */}
        {!readOnly && (
          <div className="col-md-6">
            <div className="card border-2 border-dashed border-primary h-100">
              <div className="card-body p-4 d-flex flex-column justify-content-center text-center">
                {!showAddForm ? (
                  <>
                    <i className="bi bi-plus-circle-dotted display-1 text-primary mb-3"></i>
                    <h6 className="text-primary mb-2">Add Quality Check</h6>
                    <p className="text-muted small mb-3">
                      Add your own quality check
                    </p>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => setShowAddForm(true)}
                    >
                      Add New
                    </button>
                  </>
                ) : (
                  <>
                    <h6 className="text-primary mb-3">What do you want to check?</h6>
                    <input
                      type="text"
                      className="form-control form-control-lg mb-3 text-center"
                      placeholder="e.g., Sweetness, Freshness"
                      value={newMetricName}
                      onChange={(e) => setNewMetricName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddMetric()}
                      autoFocus
                    />
                    <div className="d-grid gap-2">
                      <button
                        className="btn btn-success"
                        onClick={handleAddMetric}
                        disabled={!newMetricName.trim()}
                      >
                        ✓ Add This Check
                      </button>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => {
                          setShowAddForm(false);
                          setNewMetricName('');
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* No Metrics */}
      {activeMetrics.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No Quality Checks</h5>
          <p className="text-muted">Add some quality checks for your {productType}</p>
          {!readOnly && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setShowAddForm(true)}
            >
              Add First Check
            </button>
          )}
        </div>
      )}

      {/* Quick Actions */}
      {!readOnly && activeMetrics.length > 0 && (
        <div className="card bg-light border-0">
          <div className="card-body py-3">
            <div className="row align-items-center">
              <div className="col-sm-6">
                <h6 className="mb-1">Quick Rate All</h6>
                <small className="text-muted">Set all quality checks to same rating</small>
              </div>
              <div className="col-sm-6">
                <div className="d-grid d-sm-flex gap-2">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      const newScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => newScores[metric.id] = 5);
                      setScores(newScores);
                    }}
                  >
                    😍 All Excellent
                  </button>
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => {
                      const newScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => newScores[metric.id] = 4);
                      setScores(newScores);
                    }}
                  >
                    😊 All Good
                  </button>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      const newScores: Record<string, number> = {};
                      activeMetrics.forEach(metric => newScores[metric.id] = 3);
                      setScores(newScores);
                    }}
                  >
                    😐 Reset All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overall Result */}
      {activeMetrics.length > 0 && (
        <div className={`alert alert-${currentGrade === 'A' ? 'success' : currentGrade === 'B' ? 'warning' : 'danger'} mt-4`}>
          <div className="row align-items-center">
            <div className="col-sm-8">
              <h6 className="alert-heading mb-1">
                <i className="bi bi-clipboard-check me-2"></i>
                Quality Assessment Complete
              </h6>
              <p className="mb-0">
                Your {productType} received an overall grade of <strong>"{currentGrade}"</strong> with average rating of <strong>{overallScore}/5</strong>
              </p>
            </div>
            <div className="col-sm-4 text-sm-end mt-2 mt-sm-0">
              <span className={`badge bg-${currentGrade === 'A' ? 'success' : currentGrade === 'B' ? 'warning' : 'danger'} fs-4 px-3 py-2`}>
                Grade {currentGrade}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};