import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchProductById } from '../store/slices/productSlice';
import { toast } from 'react-toastify';
import QRCodeDisplay from '../components/quality/QRCodeDisplay';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  const { currentProduct, isLoading } = useSelector((state: RootState) => state.products);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
    }
  }, [id, dispatch]);

  const handleNavigateToTraceability = () => {
    if (id) {
      navigate(`/trace/${id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading">Product Not Found</h4>
          <p>The requested product could not be found.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/app/products')}
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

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
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item">
                    <button 
                      className="btn btn-link p-0 text-decoration-none"
                      onClick={() => navigate('/app/products')}
                    >
                      Products
                    </button>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    {currentProduct.name}
                  </li>
                </ol>
              </nav>
              <h2 className="mb-1 fw-bold text-dark">Product Details</h2>
              <p className="text-muted mb-0">Complete information and traceability</p>
            </div>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => navigate(`/app/products/${id}/edit`)}
              >
                <i className="bi bi-pencil me-2"></i>
                Edit Product
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleNavigateToTraceability}
              >
                <i className="bi bi-diagram-3 me-2"></i>
                View Traceability
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Main Product Information */}
        <div className="col-lg-8">
          {/* Product Overview */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-box-seam me-2"></i>
                Product Overview
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-4">
                <div className="col-md-8">
                  <h3 className="fw-bold text-dark mb-3">{currentProduct.name}</h3>
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Product Type</small>
                      <span className="fw-medium text-capitalize">{currentProduct.type}</span>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Batch Number</small>
                      <code className="text-primary">{currentProduct.batchNumber}</code>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Current Owner</small>
                      <span className="fw-medium">{currentProduct.currentOwner}</span>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted d-block">Created</small>
                      <span className="fw-medium">{formatDate(currentProduct.createdAt)}</span>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block">Description</small>
                      <p className="mb-0">{currentProduct.description || 'No description provided'}</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  {currentProduct.images && currentProduct.images.length > 0 ? (
                    <div className="text-center">
                      <img 
                        src={currentProduct.images[0]} 
                        alt={currentProduct.name}
                        className="img-fluid rounded border"
                        style={{ maxHeight: '200px', objectFit: 'cover' }}
                      />
                      {currentProduct.images.length > 1 && (
                        <small className="text-muted d-block mt-2">
                          +{currentProduct.images.length - 1} more images
                        </small>
                      )}
                    </div>
                  ) : (
                    <div className="text-center bg-light border rounded p-4">
                      <i className="bi bi-image display-4 text-muted"></i>
                      <p className="text-muted mb-0 mt-2">No images available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Origin Information */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-geo-alt me-2"></i>
                Origin & Farm Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <small className="text-muted d-block">Farm Name</small>
                  <span className="fw-medium">{currentProduct.origin.farmName}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Farmer</small>
                  <span className="fw-medium">{currentProduct.origin.farmerName}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Harvest Date</small>
                  <span className="fw-medium">{formatDate(currentProduct.origin.harvestDate)}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Farming Method</small>
                  <span className={`badge bg-${currentProduct.origin.farmingMethod === 'organic' ? 'success' : 'info'}`}>
                    {currentProduct.origin.farmingMethod}
                  </span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Coordinates</small>
                  <span className="small font-monospace">
                    {currentProduct.origin.coordinates.latitude.toFixed(6)}, {currentProduct.origin.coordinates.longitude.toFixed(6)}
                  </span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Certifications</small>
                  <div className="d-flex flex-wrap gap-1">
                    {currentProduct.origin.certifications.length > 0 ? (
                      currentProduct.origin.certifications.map((cert, index) => (
                        <span key={index} className="badge bg-warning text-dark">
                          {cert}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">No certifications</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Images Gallery */}
          {currentProduct.images && currentProduct.images.length > 1 && (
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-light">
                <h5 className="mb-0">
                  <i className="bi bi-images me-2"></i>
                  Product Gallery
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {currentProduct.images.map((image, index) => (
                    <div key={index} className="col-md-4 col-sm-6">
                      <img 
                        src={image} 
                        alt={`${currentProduct.name} - Image ${index + 1}`}
                        className="img-fluid rounded border"
                        style={{ height: '150px', width: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* QR Code and Actions Sidebar */}
        <div className="col-lg-4">
          {/* QR Code Section */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-info text-white">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className="bi bi-qr-code me-2"></i>
                  Product QR Code
                </h5>
                <button 
                  className="btn btn-sm btn-light"
                  onClick={() => setShowQRCode(!showQRCode)}
                >
                  {showQRCode ? (
                    <i className="bi bi-eye-slash"></i>
                  ) : (
                    <i className="bi bi-eye"></i>
                  )}
                </button>
              </div>
            </div>
            <div className="card-body text-center">
              {showQRCode ? (
                <QRCodeDisplay 
                  productId={currentProduct.id}
                  productName={currentProduct.name}
                  size={200}
                  showActions={true}
                />
              ) : (
                <div className="py-4">
                  <i className="bi bi-qr-code display-1 text-muted mb-3"></i>
                  <p className="text-muted mb-3">
                    Generate and view QR code for product traceability
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowQRCode(true)}
                  >
                    <i className="bi bi-qr-code-scan me-2"></i>
                    Show QR Code
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-warning text-dark">
              <h5 className="mb-0">
                <i className="bi bi-lightning me-2"></i>
                Quick Actions
              </h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <button 
                  className="btn btn-primary"
                  onClick={handleNavigateToTraceability}
                >
                  <i className="bi bi-diagram-3 me-2"></i>
                  Complete Traceability
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={() => navigate(`/app/products/${id}/edit`)}
                >
                  <i className="bi bi-pencil me-2"></i>
                  Edit Product
                </button>
                <button 
                  className="btn btn-outline-success"
                  onClick={() => navigate(`/app/quality-control?productId=${id}`)}
                >
                  <i className="bi bi-shield-check me-2"></i>
                  Quality Control
                </button>
                <button 
                  className="btn btn-outline-info"
                  onClick={() => navigate('/app/qr-scanner')}
                >
                  <i className="bi bi-qr-code-scan me-2"></i>
                  QR Scanner
                </button>
              </div>
            </div>
          </div>

          {/* Product Statistics */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="mb-0">
                <i className="bi bi-graph-up me-2"></i>
                Product Statistics
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-6">
                  <div className="text-center">
                    <div className="fw-bold text-primary h4">1</div>
                    <small className="text-muted">Total Products</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-center">
                    <div className="fw-bold text-success h4">
                      {Math.floor((Date.now() - new Date(currentProduct.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
                    </div>
                    <small className="text-muted">Days Old</small>
                  </div>
                </div>
                <div className="col-12">
                  <div className="text-center pt-2 border-top">
                    <small className="text-muted">
                      Created: {formatDate(currentProduct.createdAt)}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;