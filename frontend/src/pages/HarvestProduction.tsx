import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchHarvests, setFilters, resetFilters } from '../store/slices/harvestSlice';
import { QualityGrade, HarvestStatus, ProductType } from '../types';
import { useHarvestQualitySync } from '../hooks/useHarvestQualitySync';
import { QualityGradeIndicator } from '../components/harvest/QualityGradeIndicator';

const HarvestProduction: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { harvests, isLoading, error, filters } = useSelector((state: RootState) => state.harvests);

  const [viewMode, setViewMode] = useState<'harvest' | 'batch'>('harvest');

  // Enable real-time harvest quality grade updates
  useHarvestQualitySync();

  // Fetch harvests on mount and when returning from other pages
  useEffect(() => {
    dispatch(fetchHarvests({}));
  }, [dispatch, location.pathname]);

  // Also refetch when the component gains focus (user returns from edit)
  useEffect(() => {
    const handleFocus = () => {
      dispatch(fetchHarvests({}));
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [dispatch]);

  const handleSearch = (searchTerm: string) => {
    dispatch(setFilters({ searchTerm }));
  };

  const handleFilterChange = (filterKey: string, value: string) => {
    dispatch(setFilters({ [filterKey]: value }));
  };

  const getStatusText = (status: HarvestStatus) => {
    switch (status) {
      case HarvestStatus.FARMING:
        return 'Farming';
      case HarvestStatus.HARVESTED:
        return 'Harvested';
      case HarvestStatus.STORAGE:
        return 'Storage';
      case HarvestStatus.CONVERTED:
        return 'Converted to Product';
      case HarvestStatus.ARCHIVED:
        return 'Archived';
      default:
        return 'Unknown';
    }
  };

  const getStatusBadgeClass = (status: HarvestStatus) => {
    switch (status) {
      case HarvestStatus.FARMING:
        return 'bg-info';
      case HarvestStatus.HARVESTED:
        return 'bg-success';
      case HarvestStatus.STORAGE:
        return 'bg-warning';
      case HarvestStatus.CONVERTED:
        return 'bg-primary';
      case HarvestStatus.ARCHIVED:
        return 'bg-secondary';
      default:
        return 'bg-light text-dark';
    }
  };

  const getQualityBadgeClass = (grade: QualityGrade) => {
    switch (grade) {
      case QualityGrade.A:
        return 'bg-success';
      case QualityGrade.B:
        return 'bg-warning';
      case QualityGrade.C:
        return 'bg-info';
      default:
        return 'bg-light text-dark';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter harvests based on current filters
  const filteredHarvests = harvests.filter((harvest) => {
    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesSearch = 
        harvest.cropType.toLowerCase().includes(searchLower) ||
        harvest.fieldName.toLowerCase().includes(searchLower) ||
        harvest.notes?.toLowerCase().includes(searchLower) ||
        harvest.farmName.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Crop type filter
    if (filters.cropType && harvest.cropType !== filters.cropType) {
      return false;
    }

    // Status filter
    if (filters.status && harvest.status !== filters.status) {
      return false;
    }

    // Quality grade filter
    if (filters.qualityGrade && harvest.qualityGrade !== filters.qualityGrade) {
      return false;
    }

    return true;
  });

  // Calculate dashboard metrics
  const totalHarvests = harvests.length;
  const farming = harvests.filter(h => h.status === HarvestStatus.FARMING).length;
  const pendingConversion = harvests.filter(h => h.status === HarvestStatus.HARVESTED || h.status === HarvestStatus.STORAGE).length;
  const converted = harvests.filter(h => h.status === HarvestStatus.CONVERTED).length;

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 fw-bold text-dark">Harvest & Production</h2>
              <p className="text-muted mb-0">
                Manage harvest records and convert to traceable product batches
              </p>
            </div>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => navigate('/app/harvest/add')}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Record Harvest
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Metrics */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-success bg-opacity-10 p-3 rounded">
                    <i className="bi bi-clipboard-data text-success fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0 fw-bold">{totalHarvests}</h3>
                  <p className="text-muted mb-0 small">Total Harvests</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-warning bg-opacity-10 p-3 rounded">
                    <i className="bi bi-hourglass-split text-warning fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0 fw-bold">{pendingConversion}</h3>
                  <p className="text-muted mb-0 small">Pending Conversion</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-info bg-opacity-10 p-3 rounded">
                    <i className="bi bi-gear-fill text-info fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0 fw-bold">{farming}</h3>
                  <p className="text-muted mb-0 small">Farming</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-primary bg-opacity-10 p-3 rounded">
                    <i className="bi bi-check2-circle text-primary fs-4"></i>
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h3 className="mb-0 fw-bold">{converted}</h3>
                  <p className="text-muted mb-0 small">Converted to Products</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="row g-3 align-items-center">
                {/* Search */}
                <div className="col-lg-3 col-md-6">
                  <div className="input-group">
                    <span className="input-group-text border-0 bg-light">
                      <i className="bi bi-search text-muted"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      placeholder="Search harvests..."
                      value={filters.searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                    />
                  </div>
                </div>

                {/* Crop Type Filter */}
                <div className="col-lg-2 col-md-3">
                  <select
                    className="form-select"
                    value={filters.cropType}
                    onChange={(e) => handleFilterChange('cropType', e.target.value)}
                  >
                    <option value="">All Crops</option>
                    {Object.values(ProductType).map(type => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div className="col-lg-2 col-md-3">
                  <select
                    className="form-select"
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <option value="">All Status</option>
                    {Object.values(HarvestStatus).map(status => (
                      <option key={status} value={status}>
                        {getStatusText(status)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quality Filter */}
                <div className="col-lg-2 col-md-3">
                  <select
                    className="form-select"
                    value={filters.qualityGrade}
                    onChange={(e) => handleFilterChange('qualityGrade', e.target.value)}
                  >
                    <option value="">All Grades</option>
                    {Object.values(QualityGrade).map(grade => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reset Filters */}
                <div className="col-lg-3 col-md-6">
                  <button
                    className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-1"
                    onClick={() => dispatch(resetFilters())}
                    title="Clear all search and filter criteria"
                  >
                    <i className="bi bi-arrow-clockwise"></i>
                    <span className="d-none d-sm-inline">Reset Filters</span>
                    <span className="d-sm-none">Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {error && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          </div>
        </div>
      )}

      {filteredHarvests.length === 0 ? (
        <div className="row">
          <div className="col-12">
            <div className="text-center py-5">
              <i className="bi bi-clipboard-data display-1 text-muted mb-3"></i>
              <h4 className="text-muted">
                {harvests.length === 0 ? 'No Harvests Recorded' : 'No Matching Harvests'}
              </h4>
              <p className="text-muted mb-4">
                {harvests.length === 0
                  ? 'Start by recording your first harvest to track crop production.'
                  : 'No harvests match your current filters. Try adjusting your search criteria.'
                }
              </p>
              {harvests.length === 0 ? (
                <button 
                  className="btn btn-success"
                  onClick={() => navigate('/app/harvest/add')}
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Record Your First Harvest
                </button>
              ) : (
                <div className="d-flex gap-2 justify-content-center">
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => dispatch(resetFilters())}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Clear Filters
                  </button>
                  <button 
                    className="btn btn-success"
                    onClick={() => navigate('/app/harvest/add')}
                  >
                    <i className="bi bi-plus-lg me-2"></i>
                    Add New Harvest
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Harvest Count */}
          <div className="row mb-3">
            <div className="col-12">
              <p className="text-muted mb-0">
                Showing {filteredHarvests.length} of {harvests.length} harvests
              </p>
            </div>
          </div>

          {/* Harvests Table */}
          <div className="row">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead className="bg-light">
                        <tr>
                          <th className="border-0 px-4 py-3">Crop & Details</th>
                          <th className="border-0 py-3">Quantity</th>
                          <th className="border-0 py-3">Quality</th>
                          <th className="border-0 py-3">Field</th>
                          <th className="border-0 py-3">Harvest Date</th>
                          <th className="border-0 py-3">Status</th>
                          <th className="border-0 py-3">
                            <i className="bi bi-gear me-1"></i>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHarvests.map((harvest) => (
                          <tr key={harvest.id} className="cursor-pointer">
                            <td className="px-4 py-3">
                              <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                  <div className="text-start">
                                    <div className="fw-medium text-start">
                                      {harvest.cropType.charAt(0).toUpperCase() + harvest.cropType.slice(1)}
                                    </div>
                                    <small className="text-muted text-start">
                                      {harvest.notes && harvest.notes.length > 50
                                        ? `${harvest.notes.substring(0, 50)}...`
                                        : harvest.notes || 'No notes'
                                      }
                                    </small>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3">
                              <div>
                                <span className="fw-medium">{harvest.quantity}</span>
                                <small className="text-muted ms-1">{harvest.unit}</small>
                              </div>
                            </td>
                            <td className="py-3">
                              <QualityGradeIndicator 
                                harvestId={harvest.id}
                                currentGrade={harvest.qualityGrade}
                              />
                            </td>
                            <td className="py-3">{harvest.fieldName}</td>
                            <td className="py-3">{formatDate(harvest.harvestDate)}</td>
                            <td className="py-3">
                              <div className="d-flex align-items-center gap-2">
                                <span className={`badge ${getStatusBadgeClass(harvest.status)}`}>
                                  {getStatusText(harvest.status)}
                                </span>
                                {harvest.status === HarvestStatus.CONVERTED && harvest.convertedToProducts && (
                                  <span className="text-muted small" title="Linked to Product">
                                    <i className="bi bi-arrow-right me-1"></i>
                                    <i className="bi bi-box-seam text-primary"></i>
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3">
                              <div className="d-flex gap-1">
                                <button 
                                  className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/app/harvest/${harvest.id}`);
                                  }}
                                  title="View Harvest Details & Quality History"
                                >
                                  <i className="bi bi-eye"></i>
                                  <span className="d-none d-lg-inline">Details</span>
                                </button>

                                <button 
                                  className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/app/harvest/${harvest.id}/edit`);
                                  }}
                                  title="Edit Harvest Details & Status"
                                >
                                  <i className="bi bi-pencil-square"></i>
                                  <span className="d-none d-lg-inline">Edit</span>
                                </button>

                                {/* Convert Button - Available for HARVESTED and STORAGE status */}
                                {(harvest.status === HarvestStatus.HARVESTED || harvest.status === HarvestStatus.STORAGE) && (
                                  <button 
                                    className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/app/harvest/${harvest.id}/convert`);
                                    }}
                                    title="Convert to Product Batch"
                                  >
                                    <i className="bi bi-arrow-right-circle"></i>
                                    <span className="d-none d-lg-inline">Convert</span>
                                  </button>
                                )}

                                {/* View Product Button - Only for CONVERTED status */}
                                {harvest.status === HarvestStatus.CONVERTED && harvest.convertedToProducts && harvest.convertedToProducts.length > 0 && (
                                  <button 
                                    className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/app/products/${harvest.convertedToProducts![0]}`);
                                    }}
                                    title="View Created Product"
                                  >
                                    <i className="bi bi-box-seam"></i>
                                    <span className="d-none d-lg-inline">View Product</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default HarvestProduction;