import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '../store';
import { createProduct, updateProduct, fetchProductById, fetchProducts } from '../store/slices/productSlice';
import { ProductType } from '../types';

interface ProductFormData {
  name: string;
  type: ProductType | '';
  description: string;
  images: string[];
  origin: {
    farmName: string;
    farmerName: string;
    harvestDate: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    farmingMethod: 'organic' | 'conventional' | 'hydroponic' | 'greenhouse' | '';
    certifications: string[];
  };
}

const ProductForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { currentProduct, isLoading } = useSelector((state: RootState) => state.products);
  const { user } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    type: '',
    description: '',
    images: [],
    origin: {
      farmName: '',
      farmerName: '',
      harvestDate: '',
      coordinates: { latitude: 0, longitude: 0 },
      farmingMethod: '',
      certifications: []
    }
  });

  const [imageUrls, setImageUrls] = useState<string[]>(['']);
  const [newCertification, setNewCertification] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      // Clear current product and reset form when editing different product
      dispatch({ type: 'products/setCurrentProduct', payload: null });
      setFormData({
        name: '',
        type: '',
        description: '',
        images: [],
        origin: {
          farmName: '',
          farmerName: '',
          harvestDate: '',
          coordinates: { latitude: 0, longitude: 0 },
          farmingMethod: '',
          certifications: []
        }
      });
      setImageUrls(['']);
      dispatch(fetchProductById(id));
    }
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && currentProduct && currentProduct.id === id) {
      // Only populate form if current product matches the requested ID
      setFormData({
        name: currentProduct.name,
        type: currentProduct.type,
        description: currentProduct.description || '',
        images: currentProduct.images,
        origin: currentProduct.origin
      });
      setImageUrls(currentProduct.images.length > 0 ? currentProduct.images : ['']);
    }
  }, [currentProduct, isEdit, id]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }

    if (!formData.type) {
      newErrors.type = 'Product type is required';
    }

    if (!formData.origin.farmName.trim()) {
      newErrors.farmName = 'Farm name is required';
    }

    if (!formData.origin.farmerName.trim()) {
      newErrors.farmerName = 'Farmer name is required';
    }

    if (!formData.origin.harvestDate) {
      newErrors.harvestDate = 'Harvest date is required';
    }

    if (!formData.origin.farmingMethod) {
      newErrors.farmingMethod = 'Farming method is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateBatchNumber = () => {
    const typePrefix = formData.type ? formData.type.substring(0, 3).toUpperCase() : 'PRD';
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${typePrefix}-${year}-${random}`;
  };

  const handleInputChange = (field: string, value: any) => {
    const keys = field.split('.');
    if (keys.length === 1) {
      setFormData(prev => ({ ...prev, [field]: value }));
    } else if (keys[0] === 'origin') {
      setFormData(prev => ({
        ...prev,
        origin: { ...prev.origin, [keys[1]]: value }
      }));
    } else if (keys[0] === 'coordinates') {
      setFormData(prev => ({
        ...prev,
        origin: {
          ...prev.origin,
          coordinates: { ...prev.origin.coordinates, [keys[1]]: value }
        }
      }));
    }
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleImageUrlChange = (index: number, url: string) => {
    console.log('Image URL changing:', { index, url, currentUrls: imageUrls });
    const newUrls = [...imageUrls];
    newUrls[index] = url;
    setImageUrls(newUrls);
    
    // Update formData with all URLs (including empty ones for UI consistency)
    // Filter only when submitting the form
    const updatedFormData = { ...formData, images: newUrls };
    console.log('Updating formData images:', { oldImages: formData.images, newImages: newUrls });
    setFormData(prev => ({ ...prev, images: newUrls }));
  };

  const addImageUrl = () => {
    const newUrls = [...imageUrls, ''];
    setImageUrls(newUrls);
    setFormData(prev => ({ ...prev, images: newUrls }));
  };

  const removeImageUrl = (index: number) => {
    if (imageUrls.length > 1) {
      const newUrls = imageUrls.filter((_, i) => i !== index);
      setImageUrls(newUrls);
      setFormData(prev => ({ ...prev, images: newUrls }));
    }
  };

  const addCertification = () => {
    if (newCertification.trim()) {
      setFormData(prev => ({
        ...prev,
        origin: {
          ...prev.origin,
          certifications: [...prev.origin.certifications, newCertification.trim()]
        }
      }));
      setNewCertification('');
    }
  };

  const removeCertification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      origin: {
        ...prev.origin,
        certifications: prev.origin.certifications.filter((_, i) => i !== index)
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Filter out empty image URLs before submitting
      const validImages = formData.images.filter(url => url.trim() !== '');
      console.log('Submitting form with images:', { formDataImages: formData.images, validImages });
      
      const productData = {
        ...formData,
        images: validImages,
        batchNumber: isEdit ? currentProduct?.batchNumber : generateBatchNumber(),
        currentOwner: user?.id || 'user-001',
      };
      
      console.log('Final product data being submitted:', productData);

      if (isEdit && id) {
        const result = await dispatch(updateProduct({ id, data: productData })).unwrap();
        console.log('Update product result:', result);
        // Refetch all products to ensure the list is up to date
        await dispatch(fetchProducts({}));
        toast.success('Product updated successfully!');
      } else {
        const result = await dispatch(createProduct(productData)).unwrap();
        console.log('Create product result:', result);
        // Refetch all products to ensure the list is up to date
        await dispatch(fetchProducts({}));
        toast.success('Product created successfully!');
      }
      
      navigate('/app/products');
    } catch (error) {
      toast.error(isEdit ? 'Failed to update product' : 'Failed to create product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEdit && isLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-success mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading product details...</p>
          </div>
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
              <h2 className="mb-1 text-dark fw-bold">
                {isEdit ? 'Edit Product' : 'Add New Product'}
              </h2>
              <p className="text-muted mb-0">
                {isEdit ? 'Update your product information' : 'Add a new product to your inventory'}
              </p>
            </div>
            <button 
              className="btn btn-outline-secondary"
              onClick={() => navigate('/app/products')}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Back to Products
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row">
          {/* Basic Information */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 py-3">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-info-circle me-2 text-success"></i>
                  Basic Information
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label fw-medium">Product Name *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      placeholder="e.g., Organic Tomatoes"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  
                  <div className="col-md-4">
                    <label className="form-label fw-medium">Product Type *</label>
                    <select
                      className={`form-select ${errors.type ? 'is-invalid' : ''}`}
                      value={formData.type}
                      onChange={(e) => handleInputChange('type', e.target.value)}
                    >
                      <option value="">Select Type</option>
                      {Object.values(ProductType).map(type => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                    {errors.type && <div className="invalid-feedback">{errors.type}</div>}
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-medium">Description</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Describe your product..."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Origin Information */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 py-3">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-geo-alt me-2 text-success"></i>
                  Origin Information
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-medium">Farm Name *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.farmName ? 'is-invalid' : ''}`}
                      placeholder="e.g., Green Valley Farm"
                      value={formData.origin.farmName}
                      onChange={(e) => handleInputChange('origin.farmName', e.target.value)}
                    />
                    {errors.farmName && <div className="invalid-feedback">{errors.farmName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium">Farmer Name *</label>
                    <input
                      type="text"
                      className={`form-control ${errors.farmerName ? 'is-invalid' : ''}`}
                      placeholder="e.g., John Smith"
                      value={formData.origin.farmerName}
                      onChange={(e) => handleInputChange('origin.farmerName', e.target.value)}
                    />
                    {errors.farmerName && <div className="invalid-feedback">{errors.farmerName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium">Harvest Date *</label>
                    <input
                      type="date"
                      className={`form-control ${errors.harvestDate ? 'is-invalid' : ''}`}
                      value={formData.origin.harvestDate}
                      onChange={(e) => handleInputChange('origin.harvestDate', e.target.value)}
                    />
                    {errors.harvestDate && <div className="invalid-feedback">{errors.harvestDate}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium">Farming Method *</label>
                    <select
                      className={`form-select ${errors.farmingMethod ? 'is-invalid' : ''}`}
                      value={formData.origin.farmingMethod}
                      onChange={(e) => handleInputChange('origin.farmingMethod', e.target.value)}
                    >
                      <option value="">Select Method</option>
                      <option value="organic">Organic</option>
                      <option value="conventional">Conventional</option>
                      <option value="hydroponic">Hydroponic</option>
                      <option value="greenhouse">Greenhouse</option>
                    </select>
                    {errors.farmingMethod && <div className="invalid-feedback">{errors.farmingMethod}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      placeholder="e.g., 40.7128"
                      value={formData.origin.coordinates.latitude || ''}
                      onChange={(e) => handleInputChange('coordinates.latitude', parseFloat(e.target.value) || 0)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      placeholder="e.g., -74.0060"
                      value={formData.origin.coordinates.longitude || ''}
                      onChange={(e) => handleInputChange('coordinates.longitude', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Images */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 py-3">
                <h6 className="mb-0 fw-bold">
                  <i className="bi bi-image me-2 text-success"></i>
                  Product Images
                </h6>
              </div>
              <div className="card-body">
                {imageUrls.map((url, index) => (
                  <div key={index} className="mb-3">
                    <div className="input-group">
                      <input
                        type="url"
                        className="form-control"
                        placeholder="Image URL"
                        value={url}
                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                      />
                      {imageUrls.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => removeImageUrl(index)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>
                    {url && url.trim() !== '' && (
                      <div className="mt-2">
                        <div className="position-relative">
                          <img
                            src={url}
                            alt={`Product preview ${index + 1}`}
                            className="img-thumbnail w-100"
                            style={{ height: '120px', objectFit: 'cover' }}
                            onLoad={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'block';
                            }}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              // Show error message
                              const errorDiv = target.parentElement?.querySelector('.image-error');
                              if (errorDiv) {
                                errorDiv.classList.remove('d-none');
                              }
                            }}
                          />
                          <div className="image-error d-none">
                            <div className="alert alert-danger alert-sm p-2 mt-1">
                              <small><i className="bi bi-exclamation-triangle me-1"></i>Invalid image URL</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-outline-success btn-sm w-100"
                  onClick={addImageUrl}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Add Another Image
                </button>
              </div>
            </div>

            {/* Certifications */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0 py-3">
                <h6 className="mb-0 fw-bold">
                  <i className="bi bi-award me-2 text-success"></i>
                  Certifications
                </h6>
              </div>
              <div className="card-body">
                <div className="input-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Add certification"
                    value={newCertification}
                    onChange={(e) => setNewCertification(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCertification())}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-success"
                    onClick={addCertification}
                  >
                    <i className="bi bi-plus-lg"></i>
                  </button>
                </div>
                
                {formData.origin.certifications.map((cert, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-success flex-grow-1 text-start me-2">{cert}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeCertification(index)}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-success btn-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="spinner-border spinner-border-sm me-2" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        {isEdit ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      <>
                        <i className={`bi ${isEdit ? 'bi-check-lg' : 'bi-plus-lg'} me-2`}></i>
                        {isEdit ? 'Update Product' : 'Create Product'}
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/app/products')}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                </div>

                {isEdit && (
                  <div className="mt-3 pt-3 border-top">
                    <small className="text-muted">
                      <i className="bi bi-info-circle me-1"></i>
                      Batch Number: <code>{currentProduct?.batchNumber}</code>
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;