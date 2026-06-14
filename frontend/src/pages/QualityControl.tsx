import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchHarvests } from '../store/slices/harvestSlice';
import { QualityInspectionForm } from '../components/quality/QualityInspectionForm';
import QualityRecordsView from '../components/quality/QualityRecordsView';
import QualityMetricsDashboard from '../components/quality/QualityMetricsDashboard';
import { useHarvestQualitySync } from '../hooks/useHarvestQualitySync';

const QualityControl: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  
  const { harvests, isLoading } = useSelector((state: RootState) => state.harvests);
  const { user } = useSelector((state: RootState) => state.auth);

  const urlTab = searchParams.get('tab') as 'dashboard' | 'inspections' | 'records' | null;
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inspections' | 'records'>(urlTab || 'dashboard');
  const [triggerNewInspection, setTriggerNewInspection] = useState(false);

  // Enable real-time harvest quality grade updates
  useHarvestQualitySync();

  useEffect(() => {
    dispatch(fetchHarvests({}));
  }, [dispatch]);

  // Update active tab when URL parameter changes
  useEffect(() => {
    if (urlTab && ['dashboard', 'inspections', 'records'].includes(urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 fw-bold text-dark">
                <i className="bi bi-clipboard-check me-2 text-success"></i>
                Quality Control
              </h2>
              <p className="text-muted mb-0">
                Document quality inspections for blockchain transparency
              </p>
            </div>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-success"
                onClick={() => {
                  setTriggerNewInspection(true);
                  setActiveTab('inspections');
                  setTimeout(() => setTriggerNewInspection(false), 100);
                }}
              >
                <i className="bi bi-plus-circle me-2"></i>
                New Inspection
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="row mb-4">
        <div className="col-12">
          <ul className="nav nav-pills bg-light rounded p-1">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <i className="bi bi-speedometer2 me-2"></i>
                Dashboard
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'inspections' ? 'active' : ''}`}
                onClick={() => setActiveTab('inspections')}
              >
                <i className="bi bi-clipboard-plus me-2"></i>
                Quality Inspection
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'records' ? 'active' : ''}`}
                onClick={() => setActiveTab('records')}
              >
                <i className="bi bi-file-text me-2"></i>
                Inspection Records
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Tab Content */}
      <div className="row">
        <div className="col-12">
          {activeTab === 'dashboard' && (
            <QualityMetricsDashboard />
          )}

          {activeTab === 'inspections' && (
            <QualityInspectionForm 
              onSuccess={() => {
                setActiveTab('records');
              }}
              triggerNewInspection={triggerNewInspection}
            />
          )}

          {activeTab === 'records' && (
            <QualityRecordsView />
          )}
        </div>
      </div>
    </div>
  );
};

export default QualityControl;