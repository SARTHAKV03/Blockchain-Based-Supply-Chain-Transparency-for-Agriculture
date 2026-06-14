import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { qrTraceabilityService, QRTraceabilityData, QualityJourneyStep } from '../services/qrTraceabilityService';
import { QualityGrade } from '../types';
import { toast } from 'react-toastify';
import '../styles/QualityTimeline.css';

const ProductTraceability: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  
  const [traceabilityData, setTraceabilityData] = useState<QRTraceabilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState<number>(0);

  useEffect(() => {
    if (productId) {
      loadTraceabilityData(productId);
    }
  }, [productId]);

  const loadTraceabilityData = async (id: string) => {
    setLoading(true);
    try {
      const data = await qrTraceabilityService.generateQRData(id);
      if (data) {
        setTraceabilityData(data);
        setActiveStep(data.qualityJourney.length - 1); // Start with most recent step
      } else {
        toast.error('Product traceability data not found');
      }
    } catch (error) {
      console.error('Error loading traceability data:', error);
      toast.error('Failed to load product traceability information');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'success';
      case 'B': return 'warning';
      case 'C': return 'danger';
      default: return 'secondary';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'success';
    if (score >= 3) return 'warning';
    return 'danger';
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

  const getStepIcon = (step: QualityJourneyStep) => {
    if (step.id === 'harvest') return 'bi bi-flower2';
    if (step.id === 'conversion') return 'bi bi-box-seam';
    return 'bi bi-clipboard-check';
  };

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading product traceability data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!traceabilityData) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading">Product Not Found</h4>
          <p>The requested product traceability data could not be found.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/app/qr-scanner')}
          >
            Back to QR Scanner
          </button>
        </div>
      </div>
    );
  }

  const { product, harvest, qualityHistory, qualityJourney, overallQualityScore, certifications } = traceabilityData;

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
                      onClick={() => navigate('/app/qr-scanner')}
                    >
                      QR Scanner
                    </button>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    Product Traceability
                  </li>
                </ol>
              </nav>
              <h2 className="mb-1 fw-bold text-dark">
                <i className="bi bi-diagram-3 me-2 text-primary"></i>
                Complete Quality Journey
              </h2>
              <p className="text-muted mb-0">
                Full traceability from farm to consumer for {product.name}
              </p>
            </div>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer me-2"></i>
                Print Report
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/app/qr-scanner')}
              >
                <i className="bi bi-qr-code-scan me-2"></i>
                Scan Another
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Summary */}
      <div className="row mb-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-box-seam me-2"></i>
                Product Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-4">
                <div className="col-md-8">
                  <h4 className="fw-bold text-dark mb-3">{product.name}</h4>
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Product Type</small>
                      <span className="fw-medium text-capitalize">{product.type}</span>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Batch Number</small>
                      <code className="text-primary">{product.batchNumber}</code>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Farm Name</small>
                      <span className="fw-medium">{harvest.farmName}</span>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Farmer</small>
                      <span className="fw-medium">{harvest.farmerName}</span>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">Description</small>
                      <p className="mb-0">{product.description || 'No description provided'}</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-center">
                  <div className="border rounded p-3">
                    <small className="text-muted d-block mb-2">Overall Quality Score</small>
                    <div className={`display-4 fw-bold text-${getScoreColor(overallQualityScore / 20)}`}>
                      {overallQualityScore}
                    </div>
                    <small className="text-muted">out of 100</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quality Summary */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-shield-check me-2"></i>
                Quality Summary
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-6">
                  <small className="text-muted d-block">Quality Inspections</small>
                  <span className="fw-bold text-primary">{qualityHistory.length}</span>
                </div>
                <div className="col-6">
                  <small className="text-muted d-block">Current Grade</small>
                  <span className={`badge bg-${getGradeColor(harvest.qualityGrade)}`}>
                    Grade {harvest.qualityGrade}
                  </span>
                </div>
                <div className="col-6">
                  <small className="text-muted d-block">Blockchain Verified</small>
                  <span className={`badge ${traceabilityData.blockchainVerified ? 'bg-success' : 'bg-secondary'}`}>
                    {traceabilityData.blockchainVerified ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="col-6">
                  <small className="text-muted d-block">Certifications</small>
                  <span className="fw-bold text-info">{certifications.length}</span>
                </div>
              </div>

              {/* Quick Quality Metrics */}
              {qualityHistory.length > 0 && (
                <div className="mt-3 pt-3 border-top">
                  <small className="text-muted d-block mb-2">Latest Quality Metrics</small>
                  {(() => {
                    const latest = qualityHistory.sort(
                      (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
                    )[0];
                    return (
                      <div className="row g-2">
                        <div className="col-6">
                          <div className="d-flex justify-content-between">
                            <small>Appearance</small>
                            <small className={`text-${getScoreColor(latest.metrics.appearance)}`}>
                              {latest.metrics.appearance}/5
                            </small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="d-flex justify-content-between">
                            <small>Freshness</small>
                            <small className={`text-${getScoreColor(latest.metrics.freshness)}`}>
                              {latest.metrics.freshness}/5
                            </small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="d-flex justify-content-between">
                            <small>Defects</small>
                            <small className="text-muted">{latest.metrics.defectPercentage}%</small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="d-flex justify-content-between">
                            <small>Organic</small>
                            <small className={latest.metrics.organicCertified ? 'text-success' : 'text-muted'}>
                              {latest.metrics.organicCertified ? 'Yes' : 'No'}
                            </small>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quality Journey Timeline */}
      <div className="row">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-clock-history me-2 text-primary"></i>
                Quality Journey Timeline
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="quality-journey-timeline p-4">
                {qualityJourney.map((step, index) => (
                  <div 
                    key={step.id} 
                    className={`timeline-item ${index === qualityJourney.length - 1 ? 'last' : ''} ${activeStep === index ? 'active' : ''}`}
                    onClick={() => setActiveStep(index)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Timeline connector */}
                    <div className="timeline-marker">
                      <div className={`timeline-dot bg-${getGradeColor(step.qualityGrade)} ${activeStep === index ? 'active' : ''}`}>
                        <i className={`${getStepIcon(step)} text-white`}></i>
                      </div>
                      {index < qualityJourney.length - 1 && <div className="timeline-line"></div>}
                    </div>

                    {/* Timeline content */}
                    <div className="timeline-content">
                      <div className={`timeline-card ${activeStep === index ? 'active' : ''}`}>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <h6 className="mb-1 fw-bold">{step.step}</h6>
                            <small className="text-muted">{formatDate(step.date)}</small>
                          </div>
                          <div className="text-end">
                            <span className={`badge bg-${getGradeColor(step.qualityGrade)} mb-1`}>
                              Grade {step.qualityGrade}
                            </span>
                            {step.verified && (
                              <div>
                                <span className="badge bg-success">
                                  <i className="bi bi-check-circle me-1"></i>
                                  Verified
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Location and Inspector */}
                        <div className="row g-2 mb-3">
                          <div className="col-md-6">
                            <small className="text-muted d-block">Location</small>
                            <span className="small fw-medium">{step.location}</span>
                          </div>
                          <div className="col-md-6">
                            <small className="text-muted d-block">Inspector/Handler</small>
                            <span className="small fw-medium">{step.inspector}</span>
                          </div>
                        </div>

                        {/* Quality Metrics (if available) */}
                        {step.metrics.appearance > 0 && (
                          <div className="quality-metrics-summary mb-3">
                            <small className="text-muted d-block mb-2">Quality Metrics</small>
                            <div className="row g-2">
                              <div className="col-3">
                                <div className="text-center">
                                  <small className="text-muted d-block">Appearance</small>
                                  <span className={`fw-bold text-${getScoreColor(step.metrics.appearance)}`}>
                                    {step.metrics.appearance}
                                  </span>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="text-center">
                                  <small className="text-muted d-block">Freshness</small>
                                  <span className={`fw-bold text-${getScoreColor(step.metrics.freshness)}`}>
                                    {step.metrics.freshness}
                                  </span>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="text-center">
                                  <small className="text-muted d-block">Safety</small>
                                  <span className={`fw-bold text-${getScoreColor(step.metrics.safety)}`}>
                                    {step.metrics.safety}
                                  </span>
                                </div>
                              </div>
                              <div className="col-3">
                                <div className="text-center">
                                  <small className="text-muted d-block">Compliance</small>
                                  <span className={`fw-bold text-${getScoreColor(step.metrics.compliance)}`}>
                                    {step.metrics.compliance}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Notes */}
                        {step.notes && (
                          <div className="border-top pt-2">
                            <small className="text-muted d-block">Notes</small>
                            <p className="small mb-0 text-dark">{step.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-light">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-award me-2 text-warning"></i>
                  Certifications & Compliance
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {certifications.map((cert, index) => (
                    <div key={index} className="col-md-6 col-lg-4">
                      <div className="border rounded p-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="fw-bold mb-0">{cert.name}</h6>
                          <span className={`badge bg-${cert.status === 'active' ? 'success' : cert.status === 'expired' ? 'danger' : 'warning'}`}>
                            {cert.status}
                          </span>
                        </div>
                        <div className="row g-1">
                          <div className="col-12">
                            <small className="text-muted d-block">Issued By</small>
                            <span className="small fw-medium">{cert.issuedBy}</span>
                          </div>
                          <div className="col-6">
                            <small className="text-muted d-block">Issued</small>
                            <span className="small">{new Date(cert.issuedDate).toLocaleDateString()}</span>
                          </div>
                          <div className="col-6">
                            <small className="text-muted d-block">Expires</small>
                            <span className="small">{new Date(cert.expiryDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductTraceability;