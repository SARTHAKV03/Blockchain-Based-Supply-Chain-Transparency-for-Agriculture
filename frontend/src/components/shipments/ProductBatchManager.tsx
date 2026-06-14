import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Modal, Form, Table, Alert, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { RootState } from '../../store';
import { batchService, EligibleProduct, ProductBatch } from '../../services/batchService';

interface ProductBatchManagerProps {
  show: boolean;
  onHide: () => void;
  onBatchCreated?: (batch: ProductBatch) => void;
}

const ProductBatchManager: React.FC<ProductBatchManagerProps> = ({
  show,
  onHide,
  onBatchCreated
}) => {
  const { products } = useSelector((state: RootState) => state.products);
  const { harvests } = useSelector((state: RootState) => state.harvests);
  const [eligibleProducts, setEligibleProducts] = useState<EligibleProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [productPrices, setProductPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (show) {
      loadEligibleProducts();
    }
  }, [show]);

  const loadEligibleProducts = async () => {
    setLoading(true);
    console.log('🔄 Loading eligible products...');
    console.log(`📦 Products from Redux store: ${products.length}`);
    console.log(`🌾 Harvests from Redux store: ${harvests.length}`);
    
    // Debug storage contents
    batchService.debugStorage();
    
    try {
      // Pass both products and harvests from Redux store to the batch service
      const eligibleProducts = await batchService.getEligibleProducts(products, harvests);
      console.log(`📦 Loaded ${eligibleProducts.length} eligible products:`, eligibleProducts.map(p => ({ id: p.id, name: p.name, harvestId: p.harvestId })));
      setEligibleProducts(eligibleProducts);
      setSelectedProducts(new Set());
    } catch (error) {
      console.error('Error loading eligible products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelection = (productId: string, isSelected: boolean) => {
    const newSelection = new Set(selectedProducts);
    if (isSelected) {
      newSelection.add(productId);
    } else {
      newSelection.delete(productId);
    }
    setSelectedProducts(newSelection);
  };

  const handlePriceChange = (productId: string, price: number) => {
    setProductPrices(prev => ({
      ...prev,
      [productId]: price
    }));
  };

  const calculateBatchSummary = () => {
    const selectedProductData = eligibleProducts.filter(p => selectedProducts.has(p.id));
    let totalQuantity = 0;
    let totalValue = 0;

    selectedProductData.forEach(product => {
      const price = Number(productPrices[product.id]) || 0;
      const quantity = Number(product.quantity) || 0;
      totalQuantity += quantity;
      totalValue += price * quantity;
    });

    const averageUnitPrice = totalQuantity > 0 ? totalValue / totalQuantity : 0;

    return {
      totalQuantity,
      totalValue,
      averageUnitPrice,
      productCount: selectedProductData.length
    };
  };

  const handleSelectAll = () => {
    if (selectedProducts.size === eligibleProducts.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(eligibleProducts.map(p => p.id)));
    }
  };

  const handleCreateBatch = async () => {
    if (selectedProducts.size === 0) {
      toast.warning('Please select at least one product');
      return;
    }

    // Validate that all selected products have prices
    const selectedProductIds = Array.from(selectedProducts);
    const missingPrices = selectedProductIds.filter(id => !productPrices[id] || productPrices[id] <= 0);
    
    if (missingPrices.length > 0) {
      toast.warning('Please set prices for all selected products');
      return;
    }

    setCreating(true);
    try {
      const selectedProductData = eligibleProducts.filter(p => 
        selectedProducts.has(p.id)
      );

      const summary = calculateBatchSummary();

      // Add pricing information to each product
      const productsWithPricing = selectedProductData.map(product => ({
        ...product,
        unitPrice: Number(productPrices[product.id]),
        totalValue: Number(productPrices[product.id]) * (Number(product.quantity) || 0)
      }));

      const response = await batchService.createBatch(productsWithPricing, notes);

      if (response.success && response.data) {
        toast.success(`Batch ${response.data.batchNumber} created successfully! Total value: ₹${summary.totalValue.toFixed(2)}`);
        onBatchCreated?.(response.data);
        handleClose();
      } else {
        toast.error(response.error || 'Failed to create batch');
      }
    } catch (error) {
      console.error('Error creating batch:', error);
      toast.error('Failed to create batch');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setSelectedProducts(new Set());
    setNotes('');
    setProductPrices({});
    onHide();
  };

  const getGradeBadgeVariant = (grade: string) => {
    switch (grade) {
      case 'A': return 'success';
      case 'B': return 'warning';
      case 'C': return 'danger';
      default: return 'secondary';
    }
  };

  const selectedCount = selectedProducts.size;
  const totalProducts = eligibleProducts.length;

  return (
    <Modal show={show} onHide={handleClose} size="xl" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-box-seam me-2 text-primary"></i>
          Add Product Batch
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" className="me-2" />
            Loading eligible products...
          </div>
        ) : (
          <>
            {/* Header Info */}
            <div className="row mb-3">
              <div className="col-md-8">
                <Alert variant="info" className="mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  <strong>Eligible Products:</strong> Only products that are both quality-inspected 
                  AND harvest-converted are shown below.
                </Alert>
              </div>
              <div className="col-md-4">
                <div className="card border-primary">
                  <div className="card-body text-center py-2">
                    <h5 className="card-title mb-1">Selection Summary</h5>
                    <p className="card-text">
                      <span className="fw-bold text-primary">{selectedCount}</span> of{' '}
                      <span className="fw-bold">{totalProducts}</span> products selected
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {eligibleProducts.length === 0 ? (
              <Alert variant="warning" className="text-center">
                <i className="bi bi-exclamation-triangle me-2"></i>
                <strong>No Eligible Products Found</strong>
                <p className="mb-0 mt-2">
                  Products must be both quality-inspected and harvest-converted to be eligible for batching.
                </p>
              </Alert>
            ) : (
              <>
                {/* Product Selection Table */}
                <div className="table-responsive">
                  <Table striped hover>
                    <thead className="table-dark">
                      <tr>
                        <th>
                          <Form.Check
                            type="checkbox"
                            checked={selectedProducts.size === eligibleProducts.length && eligibleProducts.length > 0}
                            onChange={handleSelectAll}
                            label="Select All"
                          />
                        </th>
                        <th>Product Name</th>
                        <th>Type</th>
                        <th>Quality Grade</th>
                        <th>Price per Unit</th>
                        <th>Farm Info</th>
                        <th>Last Inspection</th>
                        <th>Batch Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      {eligibleProducts.map((product) => (
                        <tr
                          key={product.id}
                          className={selectedProducts.has(product.id) ? 'table-active' : ''}
                        >
                          <td>
                            <Form.Check
                              type="checkbox"
                              checked={selectedProducts.has(product.id)}
                              onChange={(e) => handleProductSelection(product.id, e.target.checked)}
                            />
                          </td>
                          <td>
                            <strong>{product.name}</strong>
                            {product.description && (
                              <div className="text-muted small">{product.description}</div>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-info text-capitalize">
                              {product.type}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${getGradeBadgeVariant(product.qualityGrade)}`}>
                              Grade {product.qualityGrade}
                            </span>
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              placeholder="0.00"
                              min="0"
                              step="0.01"
                              value={productPrices[product.id] || ''}
                              onChange={(e) => handlePriceChange(product.id, parseFloat(e.target.value) || 0)}
                              disabled={!selectedProducts.has(product.id)}
                              style={{ width: '100px' }}
                            />
                          </td>
                          <td>
                            {product.harvestInfo && (
                              <div>
                                <div className="fw-bold">{product.harvestInfo.farmName}</div>
                                <div className="text-muted small">{product.harvestInfo.farmerName}</div>
                              </div>
                            )}
                          </td>
                          <td>
                            {product.lastInspectionDate && (
                              <span className="text-muted small">
                                {new Date(product.lastInspectionDate).toLocaleDateString()}
                              </span>
                            )}
                          </td>
                          <td>
                            <code className="small">{product.batchNumber}</code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>

                {/* Batch Summary */}
                {selectedProducts.size > 0 && (
                  <div className="mt-3 p-3 bg-light rounded">
                    <h6 className="mb-2">
                      <i className="bi bi-calculator me-2"></i>
                      Batch Summary
                    </h6>
                    {(() => {
                      const summary = calculateBatchSummary();
                      return (
                        <div className="row">
                          <div className="col-md-3">
                            <div className="text-center">
                              <div className="h5 text-primary mb-0">{summary.productCount}</div>
                              <div className="small text-muted">Products</div>
                            </div>
                          </div>
                          <div className="col-md-3">
                            <div className="text-center">
                              <div className="h5 text-info mb-0">{summary.totalQuantity.toFixed(1)} kg</div>
                              <div className="small text-muted">Total Quantity</div>
                            </div>
                          </div>
                          <div className="col-md-3">
                            <div className="text-center">
                              <div className="h5 text-success mb-0">₹{summary.totalValue.toFixed(2)}</div>
                              <div className="small text-muted">Total Value</div>
                            </div>
                          </div>
                          <div className="col-md-3">
                            <div className="text-center">
                              <div className="h5 text-warning mb-0">₹{summary.averageUnitPrice.toFixed(2)}/kg</div>
                              <div className="small text-muted">Avg. Price</div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Batch Notes */}
                <div className="mt-3">
                  <Form.Group>
                    <Form.Label>
                      <i className="bi bi-sticky me-2"></i>
                      Batch Notes (Optional)
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any notes about this batch (quality observations, special handling instructions, etc.)"
                    />
                  </Form.Group>
                </div>
              </>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <div className="text-muted">
            {selectedCount > 0 && (
              <span>
                <i className="bi bi-check-circle me-1 text-success"></i>
                {selectedCount} product{selectedCount !== 1 ? 's' : ''} selected
              </span>
            )}
          </div>
          <div>
            <button
              type="button"
              className="btn btn-outline-secondary me-2"
              onClick={handleClose}
              disabled={creating}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreateBatch}
              disabled={creating || selectedCount === 0 || loading}
            >
              {creating ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Creating Batch...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle me-2"></i>
                  Create Batch ({selectedCount} product{selectedCount !== 1 ? 's' : ''})
                </>
              )}
            </button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default ProductBatchManager;