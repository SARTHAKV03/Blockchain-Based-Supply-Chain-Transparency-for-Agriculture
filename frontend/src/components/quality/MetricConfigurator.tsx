import React, { useState, useEffect } from 'react';
import { QualityMetric, QualityConfigManager } from '../../config/qualityConfig';
import { toast } from 'react-toastify';

interface MetricConfiguratorProps {
  type: 'fruits' | 'vegetables';
  onConfigChange?: (metrics: QualityMetric[]) => void;
}

export const MetricConfigurator: React.FC<MetricConfiguratorProps> = ({
  type,
  onConfigChange
}) => {
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingMetric, setEditingMetric] = useState<QualityMetric | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newMetric, setNewMetric] = useState({
    name: '',
    description: '',
    weight: 1.0,
    isActive: true
  });

  useEffect(() => {
    loadMetrics();
  }, [type]);

  const loadMetrics = () => {
    const loadedMetrics = QualityConfigManager.getConfig(type);
    setMetrics(loadedMetrics);
    if (onConfigChange) {
      onConfigChange(loadedMetrics);
    }
  };

  const handleToggleActive = (metricId: string) => {
    const metric = metrics.find(m => m.id === metricId);
    if (metric) {
      const updatedMetrics = QualityConfigManager.updateMetric(type, metricId, {
        isActive: !metric.isActive
      });
      setMetrics(updatedMetrics);
      if (onConfigChange) onConfigChange(updatedMetrics);
      toast.success(`Metric ${metric.isActive ? 'disabled' : 'enabled'}`);
    }
  };

  const handleUpdateWeight = (metricId: string, weight: number) => {
    const updatedMetrics = QualityConfigManager.updateMetric(type, metricId, { weight });
    setMetrics(updatedMetrics);
    if (onConfigChange) onConfigChange(updatedMetrics);
  };

  const handleEditMetric = (metric: QualityMetric) => {
    setEditingMetric({ ...metric });
  };

  const handleSaveEdit = () => {
    if (editingMetric) {
      const updatedMetrics = QualityConfigManager.updateMetric(type, editingMetric.id, {
        name: editingMetric.name,
        description: editingMetric.description,
        weight: editingMetric.weight
      });
      setMetrics(updatedMetrics);
      if (onConfigChange) onConfigChange(updatedMetrics);
      setEditingMetric(null);
      toast.success('Metric updated successfully');
    }
  };

  const handleRemoveMetric = (metricId: string) => {
    if (window.confirm('Are you sure you want to remove this metric?')) {
      const updatedMetrics = QualityConfigManager.removeMetric(type, metricId);
      setMetrics(updatedMetrics);
      if (onConfigChange) onConfigChange(updatedMetrics);
      toast.success('Metric removed');
    }
  };

  const handleAddMetric = () => {
    if (!newMetric.name.trim()) {
      toast.error('Metric name is required');
      return;
    }

    const updatedMetrics = QualityConfigManager.addMetric(type, newMetric);
    setMetrics(updatedMetrics);
    if (onConfigChange) onConfigChange(updatedMetrics);
    
    setNewMetric({
      name: '',
      description: '',
      weight: 1.0,
      isActive: true
    });
    setShowAddForm(false);
    toast.success('New metric added');
  };

  const handleResetToDefault = () => {
    if (window.confirm('Reset all metrics to default? This will remove any custom metrics.')) {
      const defaultMetrics = QualityConfigManager.resetToDefault(type);
      setMetrics(defaultMetrics);
      if (onConfigChange) onConfigChange(defaultMetrics);
      toast.success('Reset to default configuration');
    }
  };

  const activeCount = metrics.filter(m => m.isActive).length;

  return (
    <div className="metric-configurator">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h6 className="fw-bold text-primary mb-1">
            <i className="bi bi-sliders me-2"></i>
            {type.charAt(0).toUpperCase() + type.slice(1)} Quality Metrics
          </h6>
          <small className="text-muted">
            {activeCount} of {metrics.length} metrics active
          </small>
        </div>
        
        <div className="btn-group">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsEditing(!isEditing);
            }}
          >
            <i className={`bi bi-${isEditing ? 'check' : 'pencil'} me-1`}></i>
            {isEditing ? 'Done' : 'Edit'}
          </button>
          
          {isEditing && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-outline-success"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowAddForm(true);
                }}
              >
                <i className="bi bi-plus me-1"></i>
                Add
              </button>
              
              <button
                type="button"
                className="btn btn-sm btn-outline-warning"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleResetToDefault();
                }}
              >
                <i className="bi bi-arrow-clockwise me-1"></i>
                Reset
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add New Metric Form */}
      {showAddForm && (
        <div className="card border-2 border-success mb-3">
          <div className="card-header bg-success text-white d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <i className="bi bi-plus-circle me-2"></i>
              <h6 className="mb-0">Add New Quality Metric</h6>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-light"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowAddForm(false);
              }}
              title="Close form"
            >
              <i className="bi bi-arrow-left me-1"></i>
              Back
            </button>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-success">
                  <i className="bi bi-tag me-1"></i>
                  Metric Name *
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Sweetness, Color, Texture"
                  value={newMetric.name}
                  onChange={(e) => setNewMetric(prev => ({ ...prev, name: e.target.value }))}
                />
                <small className="text-muted">Give a clear, descriptive name</small>
              </div>
              
              <div className="col-md-3">
                <label className="form-label small fw-bold text-success">
                  <i className="bi bi-speedometer2 me-1"></i>
                  Weight
                </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="1.0"
                  min="0"
                  max="2"
                  step="0.1"
                  value={newMetric.weight}
                  onChange={(e) => setNewMetric(prev => ({ ...prev, weight: parseFloat(e.target.value) || 1.0 }))}
                />
                <small className="text-muted">Importance factor</small>
              </div>
              
              <div className="col-md-3 d-flex align-items-end">
                <button
                  type="button"
                  className="btn btn-success w-100"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleAddMetric();
                  }}
                  disabled={!newMetric.name.trim()}
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Add Metric
                </button>
              </div>
            </div>
            
            <div className="row mt-3">
              <div className="col-12">
                <label className="form-label small fw-bold text-success">
                  <i className="bi bi-chat-text me-1"></i>
                  Description
                </label>
                <textarea
                  className="form-control"
                  placeholder="e.g., Rate how sweet/fresh/ripe the product is..."
                  rows={2}
                  value={newMetric.description}
                  onChange={(e) => setNewMetric(prev => ({ ...prev, description: e.target.value }))}
                />
                <small className="text-muted">Help users understand what to evaluate</small>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metrics List */}
      <div className="row">
        {metrics.map((metric) => (
          <div key={metric.id} className="col-12 mb-2">
            <div className={`card border-0 bg-light ${!metric.isActive ? 'opacity-50' : ''}`}>
              <div className="card-body p-2">
                {editingMetric?.id === metric.id ? (
                  // Edit Mode - Clear Professional Design
                  <div className="card border-2 border-warning bg-warning-subtle">
                    <div className="card-header bg-warning text-dark d-flex justify-content-between align-items-center py-2">
                      <div className="d-flex align-items-center">
                        <i className="bi bi-pencil-square me-2"></i>
                        <strong>Editing: {metric.name}</strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-dark"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setEditingMetric(null);
                        }}
                        title="Stop editing"
                      >
                        <i className="bi bi-arrow-left me-1"></i>
                        Cancel
                      </button>
                    </div>
                    
                    <div className="card-body p-3">
                      <div className="row g-3">
                        <div className="col-md-5">
                          <label className="form-label small fw-bold text-warning-emphasis">
                            <i className="bi bi-tag me-1"></i>
                            Metric Name *
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g., Freshness, Color"
                            value={editingMetric.name}
                            onChange={(e) => setEditingMetric(prev => prev ? { ...prev, name: e.target.value } : null)}
                          />
                        </div>
                        
                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-warning-emphasis">
                            <i className="bi bi-chat-text me-1"></i>
                            Description
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g., How fresh is the product"
                            value={editingMetric.description}
                            onChange={(e) => setEditingMetric(prev => prev ? { ...prev, description: e.target.value } : null)}
                          />
                        </div>
                        
                        <div className="col-md-2">
                          <label className="form-label small fw-bold text-warning-emphasis">
                            <i className="bi bi-speedometer2 me-1"></i>
                            Weight
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            min="0"
                            max="2"
                            step="0.1"
                            value={editingMetric.weight}
                            onChange={(e) => setEditingMetric(prev => prev ? { ...prev, weight: parseFloat(e.target.value) || 1.0 } : null)}
                          />
                        </div>
                        
                        <div className="col-md-1 d-flex align-items-end">
                          <button
                            type="button"
                            className="btn btn-success w-100"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleSaveEdit();
                            }}
                            title="Save changes"
                            disabled={!editingMetric.name.trim()}
                          >
                            <i className="bi bi-check-lg"></i>
                          </button>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <small className="text-muted">
                          <i className="bi bi-info-circle me-1"></i>
                          Make your changes and click the checkmark to save
                        </small>
                      </div>
                    </div>
                  </div>
                ) : (
                  // View Mode - Simple and Clean
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center">
                        <h6 className="mb-1 fw-bold text-dark">{metric.name}</h6>
                        <span className="badge bg-info ms-2">
                          {metric.weight}x weight
                        </span>
                        {!metric.isActive && (
                          <span className="badge bg-secondary ms-1">Disabled</span>
                        )}
                      </div>
                      <p className="mb-0 text-muted small">
                        {metric.description}
                      </p>
                    </div>
                    
                    <div className="d-flex align-items-center gap-2">
                      {/* Toggle Switch - Without Labels */}
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={metric.isActive}
                          onChange={() => handleToggleActive(metric.id)}
                          title={metric.isActive ? 'Disable metric' : 'Enable metric'}
                        />
                      </div>
                      
                      {/* Edit Icon Button */}
                      {isEditing && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning d-flex align-items-center"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleEditMetric(metric);
                          }}
                          title="Edit this metric"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      )}
                      
                      {/* Delete Button (only for custom metrics) */}
                      {isEditing && metric.id.startsWith('custom_') && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger d-flex align-items-center"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveMetric(metric.id);
                          }}
                          title="Delete this metric"
                        >
                          <i className="bi bi-trash3"></i>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {metrics.length === 0 && (
        <div className="text-center py-3">
          <i className="bi bi-exclamation-circle text-warning"></i>
          <p className="text-muted mb-0">No metrics configured</p>
        </div>
      )}
    </div>
  );
};