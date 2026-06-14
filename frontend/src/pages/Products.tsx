import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchProducts, setFilters, resetFilters, setPage, updateProduct } from '../store/slices/productSlice';
import { ProductType, ProductStatus } from '../types';

const Products: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { 
    products, 
    isLoading, 
    error, 
    filters, 
    pagination 
  } = useSelector((state: RootState) => state.products);
  
  // Remember user's preferred view mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    const savedViewMode = localStorage.getItem('productsViewMode');
    return (savedViewMode as 'grid' | 'list') || 'list';
  });

  // Handle view mode change and save to localStorage
  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('productsViewMode', mode);
  };

  // Fetch products on mount and when returning from other pages
  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch, location.pathname]);

  // Also refetch when the component gains focus (user returns from edit)
  useEffect(() => {
    const handleFocus = () => {
      dispatch(fetchProducts({}));
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [dispatch]);

  const handleSearch = (searchTerm: string) => {
    dispatch(setFilters({ searchTerm }));
  };

  // Filter products based on current filters
  const filteredProducts = products.filter((product) => {
    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesSearch = 
        product.name.toLowerCase().includes(searchLower) ||
        product.description?.toLowerCase().includes(searchLower) ||
        product.origin.farmName.toLowerCase().includes(searchLower) ||
        product.origin.farmerName.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Type filter
    if (filters.type && product.type !== filters.type) {
      return false;
    }

    // Status filter
    if (filters.status && product.status !== filters.status) {
      return false;
    }

    return true;
  });

  const handleFilterChange = (filterKey: string, value: any) => {
    dispatch(setFilters({ [filterKey]: value }));
  };

  const handleAddProduct = () => {
    navigate('/app/products/create');
  };

  const handleProductClick = (productId: string) => {
    navigate(`/app/products/${productId}`);
  };



  const getStatusColor = (status: ProductStatus) => {
    switch (status) {
      case ProductStatus.READY_PRODUCT: return 'success';
      case ProductStatus.PACKAGED: return 'info';
      case ProductStatus.IN_TRANSIT: return 'primary';
      case ProductStatus.DISTRIBUTED: return 'secondary';
      case ProductStatus.RETAIL_READY: return 'success';
      case ProductStatus.SOLD: return 'dark';
      case ProductStatus.RECALLED: return 'danger';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: ProductStatus) => {
    switch (status) {
      case ProductStatus.READY_PRODUCT: return 'READY PRODUCT';
      default: return status.replace(/_/g, ' ').toUpperCase();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading && products.length === 0) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-success mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading your products...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2 className="mb-1 text-dark fw-bold">My Products</h2>
              <p className="text-muted mb-0">Manage your agricultural products and track their journey</p>
            </div>
            <button 
              className="btn btn-success d-flex align-items-center gap-2"
              onClick={handleAddProduct}
            >
              <i className="bi bi-plus-lg"></i>
              Add New Product
            </button>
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
                      placeholder="Search products..."
                      value={filters.searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                    />
                  </div>
                </div>

                {/* Product Type Filter */}
                <div className="col-lg-2 col-md-3">
                  <select
                    className="form-select"
                    value={filters.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                  >
                    <option value="">All Types</option>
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
                    {Object.values(ProductStatus).map(status => (
                      <option key={status} value={status}>
                        {getStatusText(status)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div className="col-lg-3 col-md-6">
                  <div className="d-flex align-items-center justify-content-lg-center">
                    <small className="text-muted me-2 fw-medium">View:</small>
                    <div className="btn-group flex-fill" role="group" aria-label="View mode toggle">
                      <button
                        type="button"
                        className={`btn d-flex align-items-center justify-content-center gap-1 ${
                          viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'
                        }`}
                        onClick={() => handleViewModeChange('grid')}
                        title="Grid View - Show products as cards"
                      >
                        <i className="bi bi-grid-3x3-gap"></i>
                        <span className="d-none d-sm-inline">Grid</span>
                      </button>
                      <button
                        type="button"
                        className={`btn d-flex align-items-center justify-content-center gap-1 ${
                          viewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'
                        }`}
                        onClick={() => handleViewModeChange('list')}
                        title="List View - Show products in detailed table"
                      >
                        <i className="bi bi-list-ul"></i>
                        <span className="d-none d-sm-inline">List</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reset Filters */}
                <div className="col-lg-2 col-md-6">
                  <button
                    className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-1"
                    onClick={() => dispatch(resetFilters())}
                    title="Clear all search and filter criteria"
                  >
                    <i className="bi bi-arrow-clockwise"></i>
                    <span className="d-none d-sm-inline">Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Display */}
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

      {filteredProducts.length === 0 ? (
        <div className="row">
          <div className="col-12">
            <div className="text-center py-5">
              <i className="bi bi-box-seam display-1 text-muted mb-3"></i>
              <h4 className="text-muted">
                {products.length === 0 ? 'No Products Found' : 'No Matching Products'}
              </h4>
              <p className="text-muted mb-4">
                {products.length === 0
                  ? 'You haven\'t added any products yet. Start by adding your first product.'
                  : 'No products match your current filters. Try adjusting your search criteria.'
                }
              </p>
              {products.length === 0 ? (
                <button 
                  className="btn btn-success"
                  onClick={handleAddProduct}
                >
                  <i className="bi bi-plus-lg me-2"></i>
                  Add Your First Product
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
                    onClick={handleAddProduct}
                  >
                    <i className="bi bi-plus-lg me-2"></i>
                    Add New Product
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Products Count */}
          <div className="row mb-3">
            <div className="col-12">
              <p className="text-muted mb-0">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            </div>
          </div>

          {/* Products Grid/List */}
          {viewMode === 'grid' ? (
            <div className="row g-4">
              {filteredProducts.map((product) => (
                <div key={product.id} className="col-lg-4 col-md-6">
                  <div 
                    className="card h-100 border-0 shadow-sm hover-shadow cursor-pointer"
                    onClick={() => handleProductClick(product.id)}
                    style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="position-relative">
                      {product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="card-img-top"
                          style={{ height: '200px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div 
                          className="card-img-top d-flex align-items-center justify-content-center bg-light"
                          style={{ height: '200px' }}
                        >
                          <i className="bi bi-image text-muted" style={{ fontSize: '3rem' }}></i>
                        </div>
                      )}
                      <span className={`position-absolute top-0 end-0 m-2 badge bg-${getStatusColor(product.status)}`}>
                        {getStatusText(product.status)}
                      </span>
                    </div>
                    
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="card-title mb-0 fw-bold">{product.name}</h5>
                        <small className="text-muted">{product.type.charAt(0).toUpperCase() + product.type.slice(1)}</small>
                      </div>
                      
                      <p className="card-text text-muted small mb-2">
                        Batch: <span className="fw-medium">{product.batchNumber}</span>
                      </p>
                      
                      <p className="card-text flex-grow-1">
                        {product.description && product.description.length > 80
                          ? `${product.description.substring(0, 80)}...`
                          : product.description || 'No description available'
                        }
                      </p>
                      
                      <div className="mt-auto">
                        <div className="d-flex justify-content-between align-items-center text-muted small">
                          <span>
                            <i className="bi bi-geo-alt me-1"></i>
                            {product.origin.farmName}
                          </span>
                          <span>
                            <i className="bi bi-calendar me-1"></i>
                            {formatDate(product.origin.harvestDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="row">
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-0">
                    <div className="table-responsive">
                      <table className="table table-hover mb-0">
                        <thead className="bg-light">
                          <tr>
                            <th className="border-0 px-4 py-3">Product</th>
                            <th className="border-0 py-3">Type</th>
                            <th className="border-0 py-3">Batch</th>
                            <th className="border-0 py-3">Status</th>
                            <th className="border-0 py-3">Farm</th>
                            <th className="border-0 py-3">Harvest Date</th>
                            <th className="border-0 py-3">
                              <i className="bi bi-gear me-1"></i>
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProducts.map((product) => (
                            <tr 
                              key={product.id}
                              className="cursor-pointer"
                              onClick={() => handleProductClick(product.id)}
                              style={{ cursor: 'pointer' }}
                            >
                              <td className="px-4 py-3">
                                <div className="d-flex align-items-center">
                                  {product.images.length > 0 ? (
                                    <img
                                      src={product.images[0]}
                                      alt={product.name}
                                      className="rounded me-3"
                                      style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                    />
                                  ) : (
                                    <div 
                                      className="bg-light rounded me-3 d-flex align-items-center justify-content-center"
                                      style={{ width: '50px', height: '50px' }}
                                    >
                                      <i className="bi bi-image text-muted"></i>
                                    </div>
                                  )}
                                  <div className="text-start">
                                    <div className="fw-medium text-start">{product.name}</div>
                                    <small className="text-muted text-start">
                                      {product.description && product.description.length > 50
                                        ? `${product.description.substring(0, 50)}...`
                                        : product.description || 'No description'
                                      }
                                    </small>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3">
                                <span className="badge bg-light text-dark">
                                  {product.type.charAt(0).toUpperCase() + product.type.slice(1).replace('_', ' ')}
                                </span>
                              </td>
                              <td className="py-3">
                                <code className="bg-light px-2 py-1 rounded">{product.batchNumber}</code>
                              </td>
                              <td className="py-3">
                                <span className={`badge bg-${getStatusColor(product.status)}`}>
                                  {getStatusText(product.status)}
                                </span>
                              </td>
                              <td className="py-3">{product.origin.farmName}</td>
                              <td className="py-3">{formatDate(product.origin.harvestDate)}</td>
                              <td className="py-3">
                                <div className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
                                  <button 
                                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/app/products/${product.id}/edit`);
                                    }}
                                    title="Edit Product Details"
                                  >
                                    <i className="bi bi-pencil-square"></i>
                                    <span className="d-none d-lg-inline">Edit</span>
                                  </button>
                                  
                                  <button 
                                    className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      // TODO: Generate QR code
                                      console.log('Generate QR for:', product.id);
                                    }}
                                    title="Generate QR Code for Traceability"
                                  >
                                    <i className="bi bi-qr-code-scan"></i>
                                    <span className="d-none d-lg-inline">QR</span>
                                  </button>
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
          )}
        </>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="row mt-4">
          <div className="col-12">
            <nav aria-label="Products pagination">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${pagination.currentPage === 1 ? 'disabled' : ''}`}>
                  <button 
                    className="page-link"
                    onClick={() => dispatch(setPage(pagination.currentPage - 1))}
                    disabled={pagination.currentPage === 1}
                  >
                    Previous
                  </button>
                </li>
                {[...Array(pagination.totalPages)].map((_, index) => (
                  <li 
                    key={index + 1} 
                    className={`page-item ${pagination.currentPage === index + 1 ? 'active' : ''}`}
                  >
                    <button 
                      className="page-link"
                      onClick={() => dispatch(setPage(index + 1))}
                    >
                      {index + 1}
                    </button>
                  </li>
                ))}
                <li className={`page-item ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''}`}>
                  <button 
                    className="page-link"
                    onClick={() => dispatch(setPage(pagination.currentPage + 1))}
                    disabled={pagination.currentPage === pagination.totalPages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;