import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { qrTraceabilityService, ConsumerQualityInfo } from '../services/qrTraceabilityService';
import { toast } from 'react-toastify';

const QRScanner: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isScanning, setIsScanning] = useState(false);
  const [qualityInfo, setQualityInfo] = useState<ConsumerQualityInfo | null>(null);
  const [productId, setProductId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Check if product ID is provided in URL
  useEffect(() => {
    const urlProductId = searchParams.get('product');
    if (urlProductId) {
      setProductId(urlProductId);
      handleProductLookup(urlProductId);
    }
  }, [searchParams]);

  const handleProductLookup = async (id: string) => {
    if (!id.trim()) {
      toast.error('Please enter a valid product ID');
      return;
    }

    setLoading(true);
    try {
      const info = await qrTraceabilityService.getConsumerQualityInfo(id);
      if (info) {
        setQualityInfo(info);
        toast.success('Product quality information loaded successfully!');
      } else {
        toast.error('Product not found or quality data unavailable');
        setQualityInfo(null);
      }
    } catch (error) {
      console.error('Error fetching quality info:', error);
      toast.error('Failed to load product information');
      setQualityInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualInput = () => {
    handleProductLookup(productId);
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
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return 'bi bi-arrow-up-circle text-success';
      case 'declining': return 'bi bi-arrow-down-circle text-danger';
      default: return 'bi bi-dash-circle text-warning';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 fw-bold text-dark">
                <i className="bi bi-qr-code-scan me-2 text-primary"></i>
                Product Traceability Scanner
              </h2>
              <p className="text-muted mb-0">
                Scan QR codes or enter product IDs to view complete quality journey
              </p>
            </div>
            <button 
              className="btn btn-outline-primary"
              onClick={() => navigate('/app/dashboard')}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Scanner Section */}
      <div className="row mb-4">
        <div className="col-lg-6 mx-auto">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-camera me-2"></i>
                QR Code Scanner
              </h5>
            </div>
            <div className="card-body text-center py-4">
              {/* QR Scanner Placeholder */}
              <div className="mb-4">
                <div className="bg-light border rounded p-4 mb-3" style={{ minHeight: '200px' }}>
                  <div className="d-flex flex-column justify-content-center align-items-center h-100">
                    <i className="bi bi-camera-fill display-1 text-muted mb-3"></i>
                    <p className="text-muted mb-0">QR Camera Scanner</p>
                    <small className="text-muted">(Camera integration coming soon)</small>
                  </div>
                </div>
                
                {/* Manual Input Alternative */}
                <div className="border-top pt-3">
                  <p className="text-muted mb-3">Or enter product ID manually:</p>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Product ID (e.g., product_1699123456789)"
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleManualInput()}
                    />
                    <button 
                      className="btn btn-primary"
                      onClick={handleManualInput}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-search me-2"></i>
                          Lookup
                        </>
                      )}
                    </button>
                  </div>
                  
                  {/* Sample Product IDs */}
                  <div className="mt-3">
                    <small className="text-muted d-block mb-2">Try these sample product IDs:</small>
                    <div className="d-flex flex-wrap gap-2 justify-content-center">
                      {['1', '2', '3'].map((id) => (
                        <button
                          key={id}
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => {
                            setProductId(id);
                            handleProductLookup(id);
                          }}
                        >
                          Product {id}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quality Information Display */}
      {qualityInfo && (
        <div className="row">
          <div className="col-12">
            {/* Product Header */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-success text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <i className="bi bi-shield-check me-2"></i>
                    Quality Traceability Report
                  </h5>
                  {qualityInfo.recommended ? (
                    <span className="badge bg-light text-success">
                      <i className="bi bi-check-circle me-1"></i>
                      Recommended
                    </span>
                  ) : (
                    <span className="badge bg-warning text-dark">
                      <i className="bi bi-exclamation-triangle me-1"></i>
                      Check Warnings
                    </span>
                  )}
                </div>
              </div>
              <div className="card-body">
                <div className="row g-4">
                  {/* Basic Product Info */}
                  <div className="col-md-8">
                    <h4 className="fw-bold text-dark mb-3">{qualityInfo.productName}</h4>
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <small className="text-muted d-block">Farm Name</small>
                        <span className="fw-medium">{qualityInfo.farmName}</span>
                      </div>
                      <div className="col-sm-6">
                        <small className="text-muted d-block">Farmer</small>
                        <span className="fw-medium">{qualityInfo.farmerName}</span>
                      </div>
                      <div className="col-sm-6">
                        <small className="text-muted d-block">Harvest Date</small>
                        <span className="fw-medium">{formatDate(qualityInfo.harvestDate)}</span>
                      </div>
                      <div className="col-sm-6">
                        <small className="text-muted d-block">Quality Inspections</small>
                        <span className="fw-medium">{qualityInfo.totalInspections} completed</span>
                      </div>
                    </div>
                  </div>

                  {/* Quality Grade */}
                  <div className="col-md-4 text-center">
                    <div className="border rounded p-3">
                      <small className="text-muted d-block mb-2">Current Quality Grade</small>
                      <div className={`display-4 fw-bold text-${getGradeColor(qualityInfo.currentQualityGrade)}`}>
                        {qualityInfo.currentQualityGrade}
                      </div>
                      <div className="d-flex align-items-center justify-content-center mt-2">
                        <i className={getTrendIcon(qualityInfo.qualityTrend)}></i>
                        <span className="small ms-1 text-capitalize">{qualityInfo.qualityTrend}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quality Metrics */}
            <div className="row mb-4">
              {/* Safety & Compliance */}
              <div className="col-lg-4 mb-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-bold">
                      <i className="bi bi-shield-check me-2 text-primary"></i>
                      Safety & Compliance
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="small">Safety Score</span>
                          <span className={`badge bg-${getScoreColor(qualityInfo.safetyCompliance)}`}>
                            {qualityInfo.safetyCompliance}%
                          </span>
                        </div>
                        <div className="progress mt-1" style={{ height: '6px' }}>
                          <div 
                            className={`progress-bar bg-${getScoreColor(qualityInfo.safetyCompliance)}`}
                            style={{ width: `${qualityInfo.safetyCompliance}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted d-block">Organic Certified</small>
                        <span className={`badge ${qualityInfo.isOrganic ? 'bg-success' : 'bg-secondary'}`}>
                          {qualityInfo.isOrganic ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="col-6">
                        <small className="text-muted d-block">Pesticides</small>
                        <span className={`badge ${qualityInfo.pesticidesDetected ? 'bg-danger' : 'bg-success'}`}>
                          {qualityInfo.pesticidesDetected ? 'Detected' : 'None'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Freshness */}
              <div className="col-lg-4 mb-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-bold">
                      <i className="bi bi-flower1 me-2 text-success"></i>
                      Freshness & Quality
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="small">Freshness Score</span>
                          <span className={`badge bg-${getScoreColor(qualityInfo.freshnesScore)}`}>
                            {qualityInfo.freshnesScore}%
                          </span>
                        </div>
                        <div className="progress mt-1" style={{ height: '6px' }}>
                          <div 
                            className={`progress-bar bg-${getScoreColor(qualityInfo.freshnesScore)}`}
                            style={{ width: `${qualityInfo.freshnesScore}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="col-12">
                        <small className="text-muted d-block">Quality Trend</small>
                        <div className="d-flex align-items-center">
                          <i className={getTrendIcon(qualityInfo.qualityTrend)}></i>
                          <span className="small ms-2 text-capitalize fw-medium">{qualityInfo.qualityTrend}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Traceability */}
              <div className="col-lg-4 mb-3">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-bold">
                      <i className="bi bi-link-45deg me-2 text-info"></i>
                      Traceability
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="small">Traceability Score</span>
                          <span className={`badge bg-${getScoreColor(qualityInfo.traceabilityScore)}`}>
                            {qualityInfo.traceabilityScore}%
                          </span>
                        </div>
                        <div className="progress mt-1" style={{ height: '6px' }}>
                          <div 
                            className={`progress-bar bg-${getScoreColor(qualityInfo.traceabilityScore)}`}
                            style={{ width: `${qualityInfo.traceabilityScore}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="col-12">
                        <button 
                          className="btn btn-sm btn-outline-primary w-100"
                          onClick={() => navigate(`/trace/${productId}`)}
                        >
                          <i className="bi bi-eye me-2"></i>
                          View Full Journey
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Warnings */}
            {qualityInfo.warnings.length > 0 && (
              <div className="row mb-4">
                <div className="col-12">
                  <div className="card border-warning">
                    <div className="card-header bg-warning text-dark">
                      <h6 className="mb-0 fw-bold">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        Quality Warnings
                      </h6>
                    </div>
                    <div className="card-body">
                      <ul className="mb-0">
                        {qualityInfo.warnings.map((warning, index) => (
                          <li key={index} className="text-warning">{warning}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="row">
              <div className="col-12 text-center">
                <div className="d-flex gap-2 justify-content-center">
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate(`/trace/${productId}`)}
                  >
                    <i className="bi bi-map me-2"></i>
                    View Complete Journey
                  </button>
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setQualityInfo(null);
                      setProductId('');
                    }}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Scan Another Product
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScanner;