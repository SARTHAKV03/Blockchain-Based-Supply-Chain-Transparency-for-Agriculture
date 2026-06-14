import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchHarvestById } from '../store/slices/harvestSlice';
import { qualityService } from '../services/qualityService';
import { IQualityInspection, QualityGrade, HarvestStatus } from '../types';
import { QualityHistoryTimeline } from '../components/quality/QualityHistoryTimeline';
import { useHarvestQualitySync } from '../hooks/useHarvestQualitySync';
import { toast } from 'react-toastify';

const HarvestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  const { currentHarvest, isLoading } = useSelector((state: RootState) => state.harvests);
  const [qualityInspections, setQualityInspections] = useState<IQualityInspection[]>([]);
  const [loadingInspections, setLoadingInspections] = useState(false);

  // Enable real-time harvest quality grade updates
  useHarvestQualitySync();

  useEffect(() => {
    if (id) {
      dispatch(fetchHarvestById(id));
      loadQualityHistory(id);
    }
  }, [dispatch, id]);

  const loadQualityHistory = async (harvestId: string) => {
    try {
      setLoadingInspections(true);
      const response = await qualityService.getInspectionsByHarvest(harvestId);
      if (response.success) {
        setQualityInspections(response.data);
      }
    } catch (error) {
      console.error('Error loading quality history:', error);
      toast.error('Failed to load quality inspection history');
    } finally {
      setLoadingInspections(false);
    }
  };

  const getStatusBadgeClass = (status: HarvestStatus) => {
    switch (status) {
      case HarvestStatus.FARMING:
        return 'bg-info';
      case HarvestStatus.HARVESTED:
        return 'bg-primary';
      case HarvestStatus.STORAGE:
        return 'bg-warning';
      case HarvestStatus.CONVERTED:
        return 'bg-success';
      case HarvestStatus.ARCHIVED:
        return 'bg-secondary';
      default:
        return 'bg-secondary';
    }
  };

  const getQualityBadgeClass = (grade: QualityGrade) => {
    switch (grade) {
      case QualityGrade.A:
        return 'bg-success';
      case QualityGrade.B:
        return 'bg-warning';
      case QualityGrade.C:
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentHarvest) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading">Harvest Not Found</h4>
          <p>The requested harvest could not be found.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/app/harvest')}
          >
            Back to Harvest List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item">
                    <button 
                      className="btn btn-link p-0 text-decoration-none"
                      onClick={() => navigate('/app/harvest')}
                    >
                      Harvest Production
                    </button>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    {currentHarvest.cropType} - {currentHarvest.fieldName}
                  </li>
                </ol>
              </nav>
              <h2 className="mb-1 fw-bold text-dark">
                <i className="bi bi-info-circle me-2 text-primary"></i>
                Harvest Details
              </h2>
              <p className="text-muted mb-0">
                Complete harvest information and quality inspection history
              </p>
            </div>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => navigate(`/app/harvest/${currentHarvest.id}/edit`)}
              >
                <i className="bi bi-pencil-square me-2"></i>
                Edit Harvest
              </button>
              {(currentHarvest.status === HarvestStatus.HARVESTED || currentHarvest.status === HarvestStatus.STORAGE) && (
                <button 
                  className="btn btn-success"
                  onClick={() => navigate(`/app/harvest/${currentHarvest.id}/convert`)}
                >
                  <i className="bi bi-arrow-right-circle me-2"></i>
                  Convert to Product
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Harvest Information */}
        <div className="col-lg-8 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-bottom">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-clipboard-data me-2 text-success"></i>
                Harvest Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-4">
                {/* Basic Info */}
                <div className="col-md-6">
                  <h6 className="fw-bold text-dark mb-3">Basic Information</h6>
                  <div className="row g-2">
                    <div className="col-sm-5">
                      <small className="text-muted d-block">Crop Type</small>
                      <span className="fw-medium text-capitalize">{currentHarvest.cropType}</span>
                    </div>
                    <div className="col-sm-7">
                      <small className="text-muted d-block">Field Name</small>
                      <span className="fw-medium">{currentHarvest.fieldName}</span>
                    </div>
                    <div className="col-sm-5">
                      <small className="text-muted d-block">Quantity</small>
                      <span className="fw-medium">{currentHarvest.quantity} {currentHarvest.unit}</span>
                    </div>
                    <div className="col-sm-7">
                      <small className="text-muted d-block">Harvest Date</small>
                      <span className="fw-medium">{formatDate(currentHarvest.harvestDate)}</span>
                    </div>
                    <div className="col-sm-5">
                      <small className="text-muted d-block">Quality Grade</small>
                      <span className={`badge ${getQualityBadgeClass(currentHarvest.qualityGrade)}`}>
                        Grade {currentHarvest.qualityGrade}
                      </span>
                    </div>
                    <div className="col-sm-7">
                      <small className="text-muted d-block">Status</small>
                      <span className={`badge ${getStatusBadgeClass(currentHarvest.status)}`}>
                        {currentHarvest.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Farm Information */}
                <div className="col-md-6">
                  <h6 className="fw-bold text-dark mb-3">Farm Information</h6>
                  <div className="row g-2">
                    <div className="col-12">
                      <small className="text-muted d-block">Farm Name</small>
                      <span className="fw-medium">{currentHarvest.farmName}</span>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">Farmer</small>
                      <span className="fw-medium">{currentHarvest.farmerName}</span>
                    </div>
                    {currentHarvest.plotLocation && (
                      <div className="col-12">
                        <small className="text-muted d-block">Plot Location</small>
                        <span className="fw-medium font-monospace small">{currentHarvest.plotLocation}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {currentHarvest.notes && (
                  <div className="col-12">
                    <h6 className="fw-bold text-dark mb-3">Notes</h6>
                    <div className="bg-light p-3 rounded">
                      <p className="mb-0">{currentHarvest.notes}</p>
                    </div>
                  </div>
                )}

                {/* Product Conversion Info */}
                {currentHarvest.convertedToProducts && currentHarvest.convertedToProducts.length > 0 && (
                  <div className="col-12">
                    <h6 className="fw-bold text-dark mb-3">Product Conversion</h6>
                    <div className="bg-success bg-opacity-10 p-3 rounded border border-success border-opacity-25">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <i className="bi bi-check-circle-fill text-success"></i>
                        <span className="fw-medium">Successfully converted to product batch</span>
                      </div>
                      <div className="row g-2">
                        <div className="col-sm-6">
                          <small className="text-muted d-block">Converted Quantity</small>
                          <span className="fw-medium">{currentHarvest.totalConverted || currentHarvest.quantity} {currentHarvest.unit}</span>
                        </div>
                        <div className="col-sm-6">
                          <small className="text-muted d-block">Product IDs</small>
                          <div className="d-flex flex-wrap gap-1">
                            {currentHarvest.convertedToProducts.map((productId, index) => (
                              <button
                                key={index}
                                className="btn btn-sm btn-outline-success"
                                onClick={() => navigate(`/app/products/${productId}`)}
                              >
                                {productId}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quality History Sidebar */}
        <div className="col-lg-4 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-clipboard-check me-2 text-success"></i>
                  Quality History
                </h5>
                <button 
                  className="btn btn-sm btn-success"
                  onClick={() => navigate('/app/quality-control?tab=inspections&harvest=' + currentHarvest.id)}
                  title="Create New Quality Inspection"
                >
                  <i className="bi bi-plus"></i>
                </button>
              </div>
            </div>
            <div className="card-body p-0">
              {loadingInspections ? (
                <div className="text-center py-4">
                  <div className="spinner-border spinner-border-sm text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted mt-2 mb-0">Loading quality history...</p>
                </div>
              ) : qualityInspections.length > 0 ? (
                <QualityHistoryTimeline 
                  inspections={qualityInspections} 
                  harvestId={currentHarvest.id}
                />
              ) : (
                <div className="text-center py-4">
                  <div className="text-muted mb-3">
                    <i className="bi bi-clipboard-x display-6"></i>
                  </div>
                  <h6 className="text-muted">No Quality Inspections</h6>
                  <p className="text-muted small mb-3">
                    No quality inspections have been performed on this harvest yet.
                  </p>
                  <button 
                    className="btn btn-sm btn-success"
                    onClick={() => navigate('/app/quality-control?tab=inspections&harvest=' + currentHarvest.id)}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Create First Inspection
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HarvestDetails;