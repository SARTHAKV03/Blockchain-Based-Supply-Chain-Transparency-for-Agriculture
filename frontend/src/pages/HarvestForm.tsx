import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppDispatch, RootState } from '../store';
import { 
  createHarvest, 
  updateHarvest, 
  fetchHarvestById, 
  fetchHarvests 
} from '../store/slices/harvestSlice';
import { ProductType, QualityGrade, HarvestStatus, HarvestFormData } from '../types';

const HarvestForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { currentHarvest, isLoading } = useSelector((state: RootState) => state.harvests);
  const { user } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState<HarvestFormData>({
    cropType: '',
    harvestDate: '',
    quantity: '',
    unit: 'kg',
    fieldName: '',
    plotLocation: '',
    qualityGrade: '',
    status: '',
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      // Clear current harvest and reset form when editing different harvest
      dispatch({ type: 'harvests/setCurrentHarvest', payload: null });
      setFormData({
        cropType: '',
        harvestDate: '',
        quantity: '',
        unit: 'kg',
        fieldName: '',
        plotLocation: '',
        qualityGrade: '',
        status: '',
        notes: ''
      });
      dispatch(fetchHarvestById(id));
    }
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && currentHarvest && currentHarvest.id === id) {
      setFormData({
        cropType: currentHarvest.cropType,
        harvestDate: currentHarvest.harvestDate,
        quantity: currentHarvest.quantity.toString(),
        unit: currentHarvest.unit,
        fieldName: currentHarvest.fieldName,
        plotLocation: currentHarvest.plotLocation || '',
        qualityGrade: currentHarvest.qualityGrade,
        status: currentHarvest.status,
        notes: currentHarvest.notes || ''
      });
    }
  }, [currentHarvest, isEdit, id]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.cropType.trim()) {
      newErrors.cropType = 'Crop type is required';
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = 'Harvest date is required';
    } else {
      const harvestDate = new Date(formData.harvestDate);
      const today = new Date();
      if (harvestDate > today) {
        newErrors.harvestDate = 'Harvest date cannot be in the future';
      }
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      newErrors.quantity = 'Quantity must be greater than 0';
    }

    if (!formData.unit.trim()) {
      newErrors.unit = 'Unit is required';
    }

    if (!formData.fieldName.trim()) {
      newErrors.fieldName = 'Field name is required';
    }

    if (!formData.qualityGrade) {
      newErrors.qualityGrade = 'Quality grade is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    if (!user) {
      toast.error('User information not available');
      return;
    }

    setIsSubmitting(true);

    try {
      const harvestData = {
        cropType: formData.cropType,
        harvestDate: formData.harvestDate,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        fieldName: formData.fieldName,
        plotLocation: formData.plotLocation,
        qualityGrade: formData.qualityGrade as QualityGrade,
        notes: formData.notes,
        status: (formData.status as HarvestStatus) || HarvestStatus.HARVESTED,
        farmerId: user.id,
        farmerName: `${user.profile.firstName} ${user.profile.lastName}`,
        farmName: user.organization?.name || 'Unknown Farm'
      };

      if (isEdit && currentHarvest) {
        await dispatch(updateHarvest({ 
          id: currentHarvest.id, 
          updates: harvestData 
        })).unwrap();
        
        toast.success('Harvest record updated successfully!');
      } else {
        await dispatch(createHarvest(harvestData)).unwrap();
        toast.success('Harvest recorded successfully!');
      }

      // Refresh harvest list and navigate back
      dispatch(fetchHarvests({}));
      navigate('/app/harvest');
      
    } catch (error: any) {
      console.error('Error saving harvest:', error);
      toast.error(error.message || 'Failed to save harvest record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFormTitle = () => {
    if (isEdit) {
      return 'Edit Harvest Record';
    }
    return 'Record New Harvest';
  };

  const getFormSubtitle = () => {
    if (isEdit) {
      return 'Update harvest information for traceability records';
    }
    return 'Enter harvest details to create traceable product origin data';
  };

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 fw-bold text-dark">{getFormTitle()}</h2>
              <p className="text-muted mb-0">{getFormSubtitle()}</p>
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

      <form onSubmit={handleSubmit}>
        <div className="row">
          {/* Main Form */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-transparent border-0 pb-0">
                <h5 className="mb-0 fw-bold text-dark">
                  <i className="bi bi-clipboard-data me-2 text-success"></i>
                  Harvest Information
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {/* Crop Type */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Crop Type <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select ${errors.cropType ? 'is-invalid' : ''}`}
                      value={formData.cropType}
                      onChange={(e) => handleInputChange('cropType', e.target.value)}
                      required
                    >
                      <option value="">Select crop type</option>
                      {Object.values(ProductType).map(type => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                    {errors.cropType && (
                      <div className="invalid-feedback">{errors.cropType}</div>
                    )}
                  </div>

                  {/* Harvest Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Harvest Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control ${errors.harvestDate ? 'is-invalid' : ''}`}
                      value={formData.harvestDate}
                      onChange={(e) => handleInputChange('harvestDate', e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      required
                    />
                    {errors.harvestDate && (
                      <div className="invalid-feedback">{errors.harvestDate}</div>
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Quantity Harvested <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
                      placeholder="Enter quantity"
                      value={formData.quantity}
                      onChange={(e) => handleInputChange('quantity', e.target.value)}
                      min="0"
                      step="0.1"
                      required
                    />
                    {errors.quantity && (
                      <div className="invalid-feedback">{errors.quantity}</div>
                    )}
                  </div>

                  {/* Unit */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Unit <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select ${errors.unit ? 'is-invalid' : ''}`}
                      value={formData.unit}
                      onChange={(e) => handleInputChange('unit', e.target.value)}
                      required
                    >
                      <option value="kg">Kilograms (kg)</option>
                      <option value="tons">Tons</option>
                      <option value="pieces">Pieces</option>
                      <option value="boxes">Boxes</option>
                      <option value="bags">Bags</option>
                      <option value="liters">Liters</option>
                    </select>
                    {errors.unit && (
                      <div className="invalid-feedback">{errors.unit}</div>
                    )}
                  </div>

                  {/* Field Name */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Field/Plot Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.fieldName ? 'is-invalid' : ''}`}
                      placeholder="e.g., North Field A1"
                      value={formData.fieldName}
                      onChange={(e) => handleInputChange('fieldName', e.target.value)}
                      required
                    />
                    {errors.fieldName && (
                      <div className="invalid-feedback">{errors.fieldName}</div>
                    )}
                  </div>

                  {/* Quality Grade */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Quality Grade <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select ${errors.qualityGrade ? 'is-invalid' : ''}`}
                      value={formData.qualityGrade}
                      onChange={(e) => handleInputChange('qualityGrade', e.target.value)}
                      required
                    >
                      <option value="">Select quality grade</option>
                      {Object.values(QualityGrade).map(grade => (
                        <option key={grade} value={grade}>
                          Grade {grade} - {
                            grade === QualityGrade.A ? 'Premium Quality' :
                            grade === QualityGrade.B ? 'Good Quality' :
                            'Standard Quality'
                          }
                        </option>
                      ))}
                    </select>
                    {errors.qualityGrade && (
                      <div className="invalid-feedback">{errors.qualityGrade}</div>
                    )}
                  </div>

                  {/* Harvest Status */}
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">
                      Harvest Status
                    </label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      <option value="">Select status</option>
                      {Object.values(HarvestStatus).filter(status => 
                        status !== HarvestStatus.ARCHIVED && status !== HarvestStatus.CONVERTED
                      ).map(status => (
                        <option key={status} value={status}>
                          {status === HarvestStatus.FARMING ? '� Farming - Crop cultivation in progress' :
                           status === HarvestStatus.HARVESTED ? '� Harvested - Crop harvested from field' :
                           status === HarvestStatus.STORAGE ? '🏪 Storage - Stored and ready for processing' :
                           String(status).replace('_', ' ').toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <div className="form-text">
                      Track your crop through 3 stages: Farming → Harvested → Storage. Use Convert button to create product batches.
                    </div>
                  </div>

                  {/* Plot Location */}
                  <div className="col-12">
                    <label className="form-label fw-medium text-dark">
                      Plot Location/GPS Coordinates
                      <small className="text-muted ms-1">(Optional)</small>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., 40.7128,-74.0060 or Section 5, Block B"
                      value={formData.plotLocation}
                      onChange={(e) => handleInputChange('plotLocation', e.target.value)}
                    />
                    <div className="form-text">
                      Provide GPS coordinates or plot description for precise traceability
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="col-12">
                    <label className="form-label fw-medium text-dark">
                      Harvest Notes
                      <small className="text-muted ms-1">(Optional)</small>
                    </label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Additional notes about harvest conditions, quality observations, or special handling..."
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="col-lg-4">
            {/* Traceability Info */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-transparent border-0 pb-0">
                <h6 className="mb-0 fw-bold text-dark">
                  <i className="bi bi-link-45deg me-2 text-info"></i>
                  Traceability Chain
                </h6>
              </div>
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-success bg-opacity-10 p-2 rounded me-3">
                    <i className="bi bi-1-circle text-success"></i>
                  </div>
                  <div>
                    <div className="fw-medium">Record Harvest</div>
                    <small className="text-muted">Current step</small>
                  </div>
                </div>
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-light p-2 rounded me-3">
                    <i className="bi bi-2-circle text-muted"></i>
                  </div>
                  <div>
                    <div className="text-muted">Convert to Product</div>
                    <small className="text-muted">Next step</small>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <div className="bg-light p-2 rounded me-3">
                    <i className="bi bi-3-circle text-muted"></i>
                  </div>
                  <div>
                    <div className="text-muted">Generate QR Code</div>
                    <small className="text-muted">Final step</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Farm Information */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-transparent border-0 pb-0">
                <h6 className="mb-0 fw-bold text-dark">
                  <i className="bi bi-geo-alt me-2 text-primary"></i>
                  Farm Information
                </h6>
              </div>
              <div className="card-body">
                <div className="mb-2">
                  <small className="text-muted d-block">Farm Name</small>
                  <span className="fw-medium">{user?.organization?.name || 'Unknown Farm'}</span>
                </div>
                <div className="mb-2">
                  <small className="text-muted d-block">Farmer</small>
                  <span className="fw-medium">
                    {user ? `${user.profile.firstName} ${user.profile.lastName}` : 'Unknown Farmer'}
                  </span>
                </div>
                <div>
                  <small className="text-muted d-block">Record Date</small>
                  <span className="fw-medium">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="row">
          <div className="col-12">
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
                type="submit"
                className="btn btn-success px-4"
                disabled={isSubmitting || isLoading}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    {isEdit ? 'Updating...' : 'Recording...'}
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    {isEdit ? 'Update Harvest' : 'Record Harvest'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default HarvestForm;