import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '../store';
import { fetchHarvestById, updateHarvest, fetchHarvests, setCurrentHarvest } from '../store/slices/harvestSlice';
import { createProduct } from '../store/slices/productSlice';
import { 
  IHarvest, 
  HarvestStatus, 
  ProductType, 
  ProductStatus, 
  QualityGrade 
} from '../types';

const HarvestConverter: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();

  const { currentHarvest, isLoading: harvestLoading, harvests } = useSelector((state: RootState) => state.harvests);
  const { isLoading: productLoading } = useSelector((state: RootState) => state.products);
  const { user } = useSelector((state: RootState) => state.auth);

  const [conversionData, setConversionData] = useState({
    productName: '',
    description: '',
    quantityToConvert: '',
    images: ['']
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      // First, try to find harvest in existing data to avoid loading delay
      const existingHarvest = harvests.find(h => h.id === id);
      if (existingHarvest && !currentHarvest) {
        // Set current harvest directly from existing data
        dispatch(setCurrentHarvest(existingHarvest));
      } else if (!existingHarvest && !currentHarvest) {
        // Only fetch if not found in existing data and not already current
        dispatch(fetchHarvestById(id));
      }
    }
  }, [dispatch, id, harvests, currentHarvest]);

  useEffect(() => {
    if (currentHarvest) {
      // Auto-populate product name based on harvest data
      const productName = `${currentHarvest.cropType.charAt(0).toUpperCase() + currentHarvest.cropType.slice(1)} - ${currentHarvest.fieldName}`;
      const description = `Premium ${currentHarvest.cropType} harvested from ${currentHarvest.fieldName} on ${new Date(currentHarvest.harvestDate).toLocaleDateString()}. Quality Grade: ${currentHarvest.qualityGrade}${currentHarvest.notes ? `. ${currentHarvest.notes}` : ''}`;
      
      setConversionData({
        productName,
        description,
        quantityToConvert: currentHarvest.quantity.toString(),
        images: ['']
      });
    }
  }, [currentHarvest]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!conversionData.productName.trim()) {
      newErrors.productName = 'Product name is required';
    }

    if (!conversionData.description.trim()) {
      newErrors.description = 'Product description is required';
    }

    const quantity = Number(conversionData.quantityToConvert);
    if (!conversionData.quantityToConvert || quantity <= 0) {
      newErrors.quantityToConvert = 'Quantity must be greater than 0';
    }

    if (currentHarvest && quantity > currentHarvest.quantity) {
      newErrors.quantityToConvert = `Quantity cannot exceed available harvest (${currentHarvest.quantity} ${currentHarvest.unit})`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: any) => {
    setConversionData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };



  const generateBatchNumber = (harvest: IHarvest) => {
    const typePrefix = harvest.cropType.substring(0, 3).toUpperCase();
    const datePrefix = new Date(harvest.harvestDate).toISOString().slice(0, 10).replace(/-/g, '');
    const qualityPrefix = harvest.qualityGrade;
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${typePrefix}-${datePrefix}-${qualityPrefix}-${random}`;
  };

  const handleConvert = async () => {
    if (!validateForm() || !currentHarvest || !user) {
      toast.error('Please fix the errors before converting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Map cropType to valid ProductType category
      const cropTypeMap: Record<string, string> = {
        'fruits': 'FRUITS',
        'vegetables': 'VEGETABLES',
        'grains': 'GRAINS',
        'dairy': 'DAIRY',
        'meat': 'MEAT',
        'seafood': 'SEAFOOD',
        'processed_food': 'PROCESSED_FOOD',
        'beverages': 'BEVERAGES',
        // Handle already uppercase values
        'FRUITS': 'FRUITS',
        'VEGETABLES': 'VEGETABLES',
        'GRAINS': 'GRAINS',
        'DAIRY': 'DAIRY',
        'MEAT': 'MEAT',
        'SEAFOOD': 'SEAFOOD',
        'PROCESSED_FOOD': 'PROCESSED_FOOD',
        'BEVERAGES': 'BEVERAGES'
      };

      const category = cropTypeMap[currentHarvest.cropType] || cropTypeMap[currentHarvest.cropType.toUpperCase()] || 'VEGETABLES';
      
      console.log('🔍 Mapping cropType:', currentHarvest.cropType, '→', category);

      // Create product from harvest data
      const productData = {
        harvestId: currentHarvest.id,
        quantity: Number(conversionData.quantityToConvert),
        name: conversionData.productName,
        description: conversionData.description,
        category: category,
        pricePerUnit: 100, // Default price per unit (can be enhanced later with user input)
        images: conversionData.images.filter(url => url.trim() !== ''),
        certifications: []
      };

      console.log('🔄 Converting harvest to product:', productData);

      // Create the product via API - backend handles all the traceability data
      const newProduct = await dispatch(createProduct(productData)).unwrap();

      console.log('✅ Product created:', newProduct);

      // Backend automatically updates the harvest (totalConverted, status)
      // Just refresh the harvest list to show updated data
      await dispatch(fetchHarvests({})).unwrap();
      
      // Clear current harvest to ensure clean state
      dispatch(setCurrentHarvest(null));
      
      toast.success(`Product created successfully from harvest!`);
      
      // Navigate back to harvest list
      setTimeout(() => {
        navigate('/app/harvest');
      }, 100);
      
    } catch (error: any) {
      console.error('Error converting harvest to product:', error);
      toast.error(error.message || 'Failed to convert harvest to product');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't show full loading screen - let the form render with loading states

  if (!currentHarvest) {
    return (
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12 text-center">
            <i className="bi bi-exclamation-triangle display-1 text-warning mb-3"></i>
            <h4 className="text-muted">Harvest Not Found</h4>
            <p className="text-muted mb-4">The harvest record could not be found.</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/app/harvest')}
            >
              Back to Harvests
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentHarvest?.status === HarvestStatus.FARMING) {
    return (
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12 text-center">
            <i className="bi bi-exclamation-triangle display-1 text-warning mb-3"></i>
            <h4 className="text-muted">Crop Still Growing</h4>
            <p className="text-muted mb-4">
              This crop is still in the farming stage. Please wait for harvest before conversion.
            </p>
            <div className="d-flex gap-2 justify-content-center">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => navigate('/app/harvest')}
              >
                Back to Harvests
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Allow conversion of already converted harvests (for creating multiple product batches)

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 fw-bold text-dark">Convert Harvest to Product</h2>
              <p className="text-muted mb-0">Transform harvest record into traceable product batch</p>
            </div>
            <button 
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => navigate('/app/harvest')}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Back to Harvests
            </button>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Harvest Information */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-light border-0">
              <h5 className="mb-0 fw-bold text-dark">
                <i className="bi bi-clipboard-data me-2 text-success"></i>
                Source Harvest Record
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <small className="text-muted d-block">Crop Type</small>
                  <span className="fw-medium text-capitalize">{currentHarvest?.cropType || 'Loading...'}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Quality Grade</small>
                  <span className={`badge ${
                    currentHarvest?.qualityGrade === QualityGrade.A ? 'bg-success' :
                    currentHarvest?.qualityGrade === QualityGrade.B ? 'bg-warning' : 'bg-info'
                  }`}>
                    Grade {currentHarvest?.qualityGrade || 'Loading'}
                  </span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Harvest Date</small>
                  <span className="fw-medium">{currentHarvest?.harvestDate ? new Date(currentHarvest.harvestDate).toLocaleDateString() : 'Loading...'}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Available Quantity</small>
                  <span className="fw-medium">{currentHarvest?.quantity || 'Loading'} {currentHarvest?.unit || ''}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Field/Plot</small>
                  <span className="fw-medium">{currentHarvest?.fieldName || 'Loading...'}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block">Farm</small>
                  <span className="fw-medium">{currentHarvest.farmName}</span>
                </div>
                {currentHarvest.notes && (
                  <div className="col-12">
                    <small className="text-muted d-block">Harvest Notes</small>
                    <p className="mb-0 text-sm">{currentHarvest.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Traceability Chain */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light border-0">
              <h6 className="mb-0 fw-bold text-dark">
                <i className="bi bi-link-45deg me-2 text-info"></i>
                Traceability Chain
              </h6>
            </div>
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-success p-2 rounded me-3">
                  <i className="bi bi-check text-white"></i>
                </div>
                <div>
                  <div className="fw-medium">Harvest Recorded</div>
                  <small className="text-muted">Completed</small>
                </div>
              </div>
              <div className="d-flex align-items-center mb-3">
                <div className="bg-primary p-2 rounded me-3">
                  <i className="bi bi-arrow-right text-white"></i>
                </div>
                <div>
                  <div className="fw-medium">Convert to Product</div>
                  <small className="text-muted">In progress</small>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="bg-light p-2 rounded me-3">
                  <i className="bi bi-qr-code text-muted"></i>
                </div>
                <div>
                  <div className="text-muted">Generate QR Code</div>
                  <small className="text-muted">Next step</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Conversion Form */}
        <div className="col-lg-7">
          {/* Existing Products Info (if any) */}
          {currentHarvest?.convertedToProducts && currentHarvest.convertedToProducts.length > 0 && (
            <div className="alert alert-info border-0 mb-3">
              <div className="d-flex align-items-center">
                <i className="bi bi-info-circle-fill me-2"></i>
                <div>
                  <strong>Previous Conversions:</strong> This harvest has already been converted to {currentHarvest.convertedToProducts.length} product batch(es). 
                  Total converted: {currentHarvest.totalConverted || 0} {currentHarvest.unit}. 
                  <span className="text-muted">You can create additional product batches below.</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light border-0">
              <h5 className="mb-0 fw-bold text-dark">
                <i className="bi bi-box-seam me-2 text-primary"></i>
                Product Details
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                {/* Product Name */}
                <div className="col-12">
                  <label className="form-label fw-medium text-dark">
                    Product Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.productName ? 'is-invalid' : ''}`}
                    placeholder="Enter product name"
                    value={conversionData.productName}
                    onChange={(e) => handleInputChange('productName', e.target.value)}
                  />
                  {errors.productName && (
                    <div className="invalid-feedback">{errors.productName}</div>
                  )}
                </div>

                {/* Product Description */}
                <div className="col-12">
                  <label className="form-label fw-medium text-dark">
                    Product Description <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                    rows={4}
                    placeholder="Describe the product, including quality, origin, and special characteristics..."
                    value={conversionData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                  />
                  {errors.description && (
                    <div className="invalid-feedback">{errors.description}</div>
                  )}
                </div>



                {/* Quantity to Convert */}
                <div className="col-md-6">
                  <label className="form-label fw-medium text-dark">
                    Quantity to Convert <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <input
                      type="number"
                      className={`form-control ${errors.quantityToConvert ? 'is-invalid' : ''}`}
                      placeholder="Enter quantity"
                      value={conversionData.quantityToConvert}
                      onChange={(e) => handleInputChange('quantityToConvert', e.target.value)}
                      min="0"
                      max={currentHarvest.quantity}
                      step="0.1"
                    />
                    <span className="input-group-text">{currentHarvest.unit}</span>
                    {errors.quantityToConvert && (
                      <div className="invalid-feedback">{errors.quantityToConvert}</div>
                    )}
                  </div>
                  <div className="form-text">
                    Available: {currentHarvest.quantity} {currentHarvest.unit}
                  </div>
                </div>

                {/* Auto-Generated Batch Number */}
                <div className="col-md-6">
                  <label className="form-label fw-medium text-dark">
                    Batch Number
                  </label>
                  <input
                    type="text"
                    className="form-control bg-light"
                    value={generateBatchNumber(currentHarvest)}
                    readOnly
                  />
                  <div className="form-text">
                    Auto-generated from harvest data
                  </div>
                </div>

                {/* Product Images */}
                <div className="col-12">
                  <label className="form-label fw-medium text-dark">
                    Product Images
                    <small className="text-muted ms-1">(Optional)</small>
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="Enter product image URL"
                    value={conversionData.images[0]}
                    onChange={(e) => handleInputChange('images', [e.target.value])}
                  />
                  <div className="form-text">
                    Add high-quality product images for better traceability
                  </div>
                </div>
              </div>

              {/* Auto-Populated Origin Information Preview */}
              <div className="mt-4 p-3 bg-light rounded">
                <h6 className="fw-bold text-dark mb-2">
                  <i className="bi bi-info-circle me-2 text-info"></i>
                  Origin Information (Auto-Populated)
                </h6>
                <div className="row g-2">
                  <div className="col-md-6">
                    <small className="text-muted d-block">Farm Name</small>
                    <span className="small fw-medium">{currentHarvest.farmName}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block">Farmer</small>
                    <span className="small fw-medium">{currentHarvest.farmerName}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block">Harvest Date</small>
                    <span className="small fw-medium">{new Date(currentHarvest.harvestDate).toLocaleDateString()}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block">Quality Grade</small>
                    <span className="small fw-medium">Grade {currentHarvest.qualityGrade}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex justify-content-end gap-3 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary px-4"
                  onClick={() => navigate('/app/harvest')}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success px-4"
                  onClick={handleConvert}
                  disabled={isSubmitting || productLoading}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Converting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-right-circle me-2"></i>
                      Convert to Product
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HarvestConverter;