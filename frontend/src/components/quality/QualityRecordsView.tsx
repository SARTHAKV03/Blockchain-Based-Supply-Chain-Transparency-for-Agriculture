import React, { useState, useEffect } from 'react';
import { IQualityInspection, QualityGrade } from '../../types';
import { toast } from 'react-toastify';

interface QualityRecordsViewProps {
  // Add props if needed later
}

export const QualityRecordsView: React.FC<QualityRecordsViewProps> = () => {
  const [inspections, setInspections] = useState<IQualityInspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByProductType, setFilterByProductType] = useState<'all' | 'fruits' | 'vegetables'>('all');
  const [selectedInspection, setSelectedInspection] = useState<IQualityInspection | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadInspections();
  }, []);

  const loadInspections = () => {
    try {
      const savedInspections = localStorage.getItem('qualityInspections');
      if (savedInspections) {
        const parsedInspections: IQualityInspection[] = JSON.parse(savedInspections);
        // Sort by inspection date (most recent first)
        const sortedInspections = parsedInspections.sort(
          (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
        );
        setInspections(sortedInspections);
      } else {
        setInspections([]);
      }
    } catch (error) {
      console.error('Error loading inspections:', error);
      toast.error('Error loading inspection records');
      setInspections([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredInspections = inspections.filter(inspection => {
    const matchesSearch = 
      inspection.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.harvestId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.notes.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProductType = 
      filterByProductType === 'all' || 
      (inspection.harvestId && inspection.harvestId.toLowerCase().includes(filterByProductType));
    
    return matchesSearch && matchesProductType;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getGradeColor = (grade: QualityGrade | string) => {
    switch (grade) {
      case QualityGrade.A:
      case 'A':
        return 'success';
      case QualityGrade.B:
      case 'B':
        return 'warning';
      case QualityGrade.C:
      case 'C':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const handleViewDetails = (inspection: IQualityInspection) => {
    setSelectedInspection(inspection);
    setShowDetailsModal(true);
  };

  const handleDeleteInspection = (inspectionId: string) => {
    if (window.confirm('Are you sure you want to delete this inspection record?')) {
      try {
        const updatedInspections = inspections.filter(inspection => inspection.id !== inspectionId);
        localStorage.setItem('qualityInspections', JSON.stringify(updatedInspections));
        setInspections(updatedInspections);
        toast.success('Inspection record deleted successfully');
      } catch (error) {
        console.error('Error deleting inspection:', error);
        toast.error('Error deleting inspection record');
      }
    }
  };

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-primary text-white">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-clipboard-data me-2"></i>
            Quality Inspection Records
          </h5>
          <span className="badge bg-light text-primary">
            {filteredInspections.length} Records
          </span>
        </div>
      </div>

      <div className="card-body">
        {/* Search and Filters */}
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by batch ID, harvest ID, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6">
            <select
              className="form-select"
              value={filterByProductType}
              onChange={(e) => setFilterByProductType(e.target.value as 'all' | 'fruits' | 'vegetables')}
            >
              <option value="all">All Product Types</option>
              <option value="fruits">Fruits</option>
              <option value="vegetables">Vegetables</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-2">Loading inspection records...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && inspections.length === 0 && (
          <div className="text-center py-5">
            <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
            <h4 className="text-muted">No Inspection Records Found</h4>
            <p className="text-muted mb-4">
              Start creating quality inspections to see your records here.
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()} // Simple refresh for now
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh Records
            </button>
          </div>
        )}

        {/* No Results from Filter */}
        {!loading && inspections.length > 0 && filteredInspections.length === 0 && (
          <div className="text-center py-4">
            <i className="bi bi-funnel display-4 text-muted mb-3"></i>
            <h5 className="text-muted">No Records Match Your Filters</h5>
            <p className="text-muted">Try adjusting your search terms or filters.</p>
            <button 
              className="btn btn-outline-primary btn-sm"
              onClick={() => {
                setSearchTerm('');
                setFilterByProductType('all');
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Records Table */}
        {!loading && filteredInspections.length > 0 && (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Batch ID</th>
                  <th>Harvest ID</th>
                  <th>Type</th>
                  <th>Quality Grade</th>
                  <th>Blockchain</th>
                  <th>Inspector</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((inspection) => (
                  <tr key={inspection.id}>
                    <td>
                      <small className="text-muted">
                        {formatDate(inspection.inspectionDate)}
                      </small>
                    </td>
                    <td>
                      <strong className="text-primary">{inspection.batchId}</strong>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark">
                        {inspection.harvestId}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-info">
                        {inspection.inspectionType}
                      </span>
                    </td>
                    <td>
                      <span className={`badge bg-${getGradeColor(inspection.metrics.overallGrade)}`}>
                        Grade {inspection.metrics.overallGrade}
                      </span>
                    </td>
                    <td>
                      {inspection.isBlockchainVerified ? (
                        <span className="badge bg-success">
                          <i className="bi bi-shield-check me-1"></i>
                          Verified
                        </span>
                      ) : (
                        <span className="badge bg-secondary">
                          <i className="bi bi-clock me-1"></i>
                          Pending
                        </span>
                      )}
                    </td>
                    <td>
                      <small className="text-muted">{inspection.inspectorId}</small>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => handleViewDetails(inspection)}
                          title="View Details"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleDeleteInspection(inspection.id)}
                          title="Delete Record"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal - Will implement in next step */}
      {showDetailsModal && selectedInspection && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-clipboard-data me-2"></i>
                  Inspection Details - {selectedInspection.batchId}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  {/* Basic Information */}
                  <div className="col-md-6">
                    <h6 className="border-bottom pb-2 mb-3">
                      <i className="bi bi-info-circle me-2"></i>
                      Basic Information
                    </h6>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Batch ID:</label>
                      <p className="text-primary">{selectedInspection.batchId}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Harvest ID:</label>
                      <p>{selectedInspection.harvestId}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Inspection Date:</label>
                      <p>{formatDate(selectedInspection.inspectionDate)}</p>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Type:</label>
                      <span className="badge bg-info ms-2">{selectedInspection.inspectionType}</span>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Status:</label>
                      <span className="badge bg-success ms-2">{selectedInspection.status}</span>
                    </div>
                  </div>

                  {/* Quality Metrics */}
                  <div className="col-md-6">
                    <h6 className="border-bottom pb-2 mb-3">
                      <i className="bi bi-star me-2"></i>
                      Quality Metrics
                    </h6>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Overall Grade:</label>
                      <span className={`badge bg-${getGradeColor(selectedInspection.metrics.overallGrade)} ms-2 fs-6`}>
                        Grade {selectedInspection.metrics.overallGrade}
                      </span>
                    </div>
                    
                    {/* Individual Metrics */}
                    <div className="row g-2">
                      <div className="col-6">
                        <small className="text-muted">Appearance:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.appearance)}
                          {'☆'.repeat(5 - selectedInspection.metrics.appearance)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.appearance}/5)</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Freshness:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.freshness)}
                          {'☆'.repeat(5 - selectedInspection.metrics.freshness)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.freshness}/5)</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Size:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.size)}
                          {'☆'.repeat(5 - selectedInspection.metrics.size)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.size}/5)</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Texture:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.texture)}
                          {'☆'.repeat(5 - selectedInspection.metrics.texture)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.texture}/5)</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Color:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.color)}
                          {'☆'.repeat(5 - selectedInspection.metrics.color)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.color}/5)</span>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Aroma:</small>
                        <div>
                          {'★'.repeat(selectedInspection.metrics.aroma)}
                          {'☆'.repeat(5 - selectedInspection.metrics.aroma)}
                          <span className="ms-1 text-muted">({selectedInspection.metrics.aroma}/5)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="row mt-4">
                  <div className="col-12">
                    <h6 className="border-bottom pb-2 mb-3">
                      <i className="bi bi-list-check me-2"></i>
                      Additional Details
                    </h6>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Defect Percentage:</label>
                    <p>{selectedInspection.metrics.defectPercentage}%</p>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Pesticide Residues:</label>
                    <p>
                      {selectedInspection.metrics.pesticideResidues ? (
                        <span className="badge bg-warning">Detected</span>
                      ) : (
                        <span className="badge bg-success">Not Detected</span>
                      )}
                    </p>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Organic Certified:</label>
                    <p>
                      {selectedInspection.metrics.organicCertified ? (
                        <span className="badge bg-success">
                          <i className="bi bi-check-circle me-1"></i>
                          Certified
                        </span>
                      ) : (
                        <span className="badge bg-secondary">Not Certified</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Blockchain Information */}
                {selectedInspection.isBlockchainVerified && (
                  <div className="row mt-4">
                    <div className="col-12">
                      <h6 className="border-bottom pb-2 mb-3">
                        <i className="bi bi-shield-check me-2"></i>
                        Blockchain Verification
                      </h6>
                      <div className="alert alert-success">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-shield-check-fill text-success me-3 fs-4"></i>
                          <div>
                            <strong>Verified on Blockchain</strong>
                            <br />
                            <small className="text-muted">
                              {selectedInspection.blockchainHash && (
                                <>Transaction Hash: {selectedInspection.blockchainHash}</>
                              )}
                            </small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inspector Notes */}
                {selectedInspection.notes && (
                  <div className="row mt-4">
                    <div className="col-12">
                      <h6 className="border-bottom pb-2 mb-3">
                        <i className="bi bi-chat-text me-2"></i>
                        Inspector Notes
                      </h6>
                      <div className="bg-light p-3 rounded">
                        <p className="mb-0">{selectedInspection.notes}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inspector Information */}
                <div className="row mt-4">
                  <div className="col-12">
                    <h6 className="border-bottom pb-2 mb-3">
                      <i className="bi bi-person-badge me-2"></i>
                      Inspector Information
                    </h6>
                    <div className="row">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Inspector ID:</label>
                        <p className="text-muted">{selectedInspection.inspectorId}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Created At:</label>
                        <p className="text-muted">{formatDate(selectedInspection.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDetailsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QualityRecordsView;