import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store';
import { 
  QualityInspectionType, 
  QualityScore, 
  QualityGrade,
  IDetailedQualityMetrics,
  IQualityInspection 
} from '../../types';
import { createQualityInspection } from '../../store/slices/qualitySlice';
import { fetchHarvests } from '../../store/slices/harvestSlice';
import { SimpleQualityAssessment, QualityAssessmentRef } from './SimpleQualityAssessment';
import { toast } from 'react-toastify';
import '../../styles/SimpleFarmerQuality.css';

interface QualityInspectionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  triggerNewInspection?: boolean;
}

export const QualityInspectionForm: React.FC<QualityInspectionFormProps> = ({
  onSuccess,
  onCancel,
  triggerNewInspection = false
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const { harvests } = useSelector((state: RootState) => state.harvests);
  const { isLoading } = useSelector((state: RootState) => state.quality);

  const preSelectedHarvestId = searchParams.get('harvest');

  const [formData, setFormData] = useState({
    harvestId: preSelectedHarvestId || '',
    productType: '' as '' | 'fruits' | 'vegetables',
    batchId: '',
    inspectionType: QualityInspectionType.HARVEST,
    notes: '',
    images: [] as File[]
  });

  const [qualityScores, setQualityScores] = useState<Record<string, QualityScore>>({});
  const [currentGrade, setCurrentGrade] = useState<QualityGrade>(QualityGrade.B);
  const [clearForNewInspection, setClearForNewInspection] = useState(false);
  const [additionalQualityDetails, setAdditionalQualityDetails] = useState({
    defectPercentage: 0,
    pesticideResidues: false,
    organicCertified: false
  });
  const qualityAssessmentRef = useRef<QualityAssessmentRef>(null);

  // Handle external trigger for new inspection
  useEffect(() => {
    if (triggerNewInspection) {
      setClearForNewInspection(true);
      setTimeout(() => setClearForNewInspection(false), 100);
    }
  }, [triggerNewInspection]);

  useEffect(() => {
    dispatch(fetchHarvests({}));
  }, [dispatch]);

  // Update form when harvest parameter changes
  useEffect(() => {
    if (preSelectedHarvestId) {
      setFormData(prev => ({
        ...prev,
        harvestId: preSelectedHarvestId
      }));
    }
  }, [preSelectedHarvestId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleQualityChange = (scores: Record<string, QualityScore>, grade: QualityGrade, additionalDetails?: {
    defectPercentage: number;
    pesticideResidues: boolean;
    organicCertified: boolean;
  }) => {
    setQualityScores(scores);
    setCurrentGrade(grade);
    
    // Store additional details for use in inspection creation
    if (additionalDetails) {
      setAdditionalQualityDetails(additionalDetails);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...files]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const generateBatchId = (): string => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 5);
    return `QC-${timestamp}-${random}`.toUpperCase();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Allow submission without harvest selection for quality testing
    // if (!formData.harvestId) {
    //   toast.error('Please select a harvest');
    //   return;
    // }

    if (!user) {
      toast.error('User not authenticated');
      return;
    }

    const batchId = formData.batchId || generateBatchId();

    // Get current additional quality details from the ref to ensure latest values
    const currentAdditionalDetails = qualityAssessmentRef.current?.getCurrentValues() || {
      defectPercentage: 0,
      pesticideResidues: false,
      organicCertified: false
    };

    console.log('🔍 Form submission - current additional details from ref:', currentAdditionalDetails);
    console.log('🔍 Form submission - state additional details:', additionalQualityDetails);

    const inspectionData: Partial<IQualityInspection> = {
      harvestId: formData.harvestId || 'demo-harvest-' + Date.now(),
      batchId: batchId,
      inspectorId: user.id,
      inspectionDate: new Date().toISOString(),
      inspectionType: formData.inspectionType,
      metrics: {
        ...qualityScores,
        overallGrade: currentGrade,
        defectPercentage: currentAdditionalDetails.defectPercentage,
        moistureContent: 0,
        sugarContent: 0,
        pesticideResidues: currentAdditionalDetails.pesticideResidues,
        organicCertified: currentAdditionalDetails.organicCertified
      } as any,
      notes: formData.notes,
      images: [], // Will be populated after upload
    };

    console.log('✅ Creating inspection with additional details:', {
      defectPercentage: additionalQualityDetails.defectPercentage,
      pesticideResidues: additionalQualityDetails.pesticideResidues,
      organicCertified: additionalQualityDetails.organicCertified
    });

    try {
      // Create inspection record directly with quality data
      await dispatch(createQualityInspection(inspectionData)).unwrap();
      toast.success('✅ Quality inspection created successfully! Check Records tab to view.');
      
      // Trigger clearing for new inspection
      setClearForNewInspection(true);
      
      // Reset form
      setFormData({
        harvestId: '',
        productType: 'fruits',
        batchId: '',
        inspectionType: QualityInspectionType.HARVEST,
        notes: '',
        images: []
      });
      
      setQualityScores({});
      setCurrentGrade(QualityGrade.B);
      setAdditionalQualityDetails({
        defectPercentage: 0,
        pesticideResidues: false,
        organicCertified: false
      });
      
      // Reset the clear flag after a brief moment
      setTimeout(() => setClearForNewInspection(false), 100);
      
      if (onSuccess) onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create quality inspection');
    }
  };

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-header bg-success text-white">
        <h5 className="mb-0">
          <i className="bi bi-clipboard-plus me-2"></i>
          Quality Inspection Form
        </h5>
      </div>
      
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          {/* Basic Information */}
          <div className="row mb-4">
            <div className="col-md-6">
              <label className="form-label fw-bold">Select Harvest *</label>
              <select
                name="harvestId"
                value={formData.harvestId}
                onChange={handleInputChange}
                className="form-select"
                required
              >
                <option value="">Choose harvest...</option>
                {harvests.map((harvest) => (
                  <option key={harvest.id} value={harvest.id}>
                    {harvest.cropType} - {harvest.fieldName} ({harvest.status})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-bold">Inspection Type</label>
              <select
                name="inspectionType"
                value={formData.inspectionType}
                onChange={handleInputChange}
                className="form-select"
              >
                {Object.values(QualityInspectionType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold">Product Type</label>
              <select
                name="productType"
                value={formData.productType}
                onChange={handleInputChange}
                className="form-select"
                required
              >
                <option value="">Choose product type...</option>
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
              </select>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-6">
              <label className="form-label fw-bold">Batch ID</label>
              <input
                type="text"
                name="batchId"
                value={formData.batchId}
                onChange={handleInputChange}
                className="form-control"
                placeholder="Auto-generated if empty"
              />
              <small className="text-muted">Leave empty to auto-generate</small>
            </div>
          </div>

          {/* Quality Assessment */}
          <div className="mb-4">
            <SimpleQualityAssessment
              ref={qualityAssessmentRef}
              productType={formData.productType}
              onMetricsChange={handleQualityChange}
              showConfigurator={true}
              clearForNewInspection={clearForNewInspection}
              />
          </div>

          {/* Notes */}
          <div className="mb-4">
            <label className="form-label fw-bold">Inspection Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              className="form-control"
              rows={4}
              placeholder="Additional observations, recommendations, or concerns..."
            />
          </div>

          {/* Image Upload */}
          <div className="mb-4">
            <label className="form-label fw-bold">Upload Images</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="form-control"
            />
            
            {formData.images.length > 0 && (
              <div className="mt-3">
                <div className="row">
                  {formData.images.map((file, index) => (
                    <div key={index} className="col-auto mb-2">
                      <div className="position-relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className="img-thumbnail"
                          style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="btn btn-sm btn-danger position-absolute top-0 end-0"
                          style={{ transform: 'translate(50%, -50%)' }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Blockchain Notice */}
          <div className="alert alert-warning">
            <i className="bi bi-info-circle me-2"></i>
            <strong>Blockchain Notice:</strong> This inspection will be recorded on the blockchain for immutable transparency. 
            Ensure all information is accurate before submitting.
          </div>

          {/* Action Buttons */}
          <div className="d-flex justify-content-end gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="btn btn-outline-secondary"
                disabled={isLoading}
              >
                Cancel
              </button>
            )}
            
            <button
              type="submit"
              className="btn btn-success"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Creating...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>
                  Create Inspection
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};