import React, { useState, useEffect } from 'react';
import { Modal, Form, Table, Alert, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { batchService, ProductBatch } from '../../services/batchService';

interface ReadyToShipManagerProps {
  show: boolean;
  onHide: () => void;
  onBatchMarkedReady?: (batch: ProductBatch) => void;
}

const ReadyToShipManager: React.FC<ReadyToShipManagerProps> = ({
  show,
  onHide,
  onBatchMarkedReady
}) => {
  const [registeredBatches, setRegisteredBatches] = useState<ProductBatch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<ProductBatch | null>(null);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);
  
  // Shipping form data
  const [shippingData, setShippingData] = useState({
    destinationType: 'retail' as ProductBatch['destinationType'],
    destination: {
      name: '',
      address: '',
      contactPerson: '',
      phone: '',
      email: ''
    },
    shippingMethod: 'ground' as ProductBatch['shippingMethod'],
    estimatedShipDate: ''
  });

  useEffect(() => {
    if (show) {
      loadRegisteredBatches();
    }
  }, [show]);

  const loadRegisteredBatches = async () => {
    setLoading(true);
    try {
      const batches = batchService.getRegisteredBatches();
      setRegisteredBatches(batches);
    } catch (error) {
      console.error('Error loading registered batches:', error);
      toast.error('Failed to load batches');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchSelection = (batch: ProductBatch) => {
    setSelectedBatch(batch);
    // Reset shipping data when selecting a new batch
    setShippingData({
      destinationType: 'retail',
      destination: {
        name: '',
        address: '',
        contactPerson: '',
        phone: '',
        email: ''
      },
      shippingMethod: 'ground',
      estimatedShipDate: ''
    });
  };

  const handleShippingDataChange = (field: string, value: any) => {
    if (field.startsWith('destination.')) {
      const destinationField = field.split('.')[1];
      setShippingData(prev => ({
        ...prev,
        destination: {
          ...prev.destination,
          [destinationField]: value
        }
      }));
    } else {
      setShippingData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleMarkReady = async () => {
    if (!selectedBatch) return;

    // Validate required fields
    if (!shippingData.destination.name || !shippingData.destination.address || 
        !shippingData.destination.contactPerson || !shippingData.destination.phone ||
        !shippingData.estimatedShipDate) {
      toast.warning('Please fill in all required shipping information');
      return;
    }

    setMarking(true);
    try {
      const response = await batchService.markBatchReadyForShipment(
        selectedBatch.id,
        shippingData
      );

      if (response.success && response.data) {
        toast.success(`Batch ${response.data.batchNumber} marked ready for shipment!`);
        onBatchMarkedReady?.(response.data);
        handleClose();
        loadRegisteredBatches(); // Refresh the list
      } else {
        toast.error(response.error || 'Failed to mark batch ready');
      }
    } catch (error) {
      console.error('Error marking batch ready:', error);
      toast.error('Failed to mark batch ready');
    } finally {
      setMarking(false);
    }
  };

  const handleClose = () => {
    setSelectedBatch(null);
    setShippingData({
      destinationType: 'retail',
      destination: {
        name: '',
        address: '',
        contactPerson: '',
        phone: '',
        email: ''
      },
      shippingMethod: 'ground',
      estimatedShipDate: ''
    });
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

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal show={show} onHide={handleClose} size="xl" backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-check-circle me-2 text-success"></i>
          Mark Batches Ready for Shipment
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" className="me-2" />
            Loading registered batches...
          </div>
        ) : (
          <div className="row">
            {/* Batch Selection */}
            <div className={selectedBatch ? "col-md-6" : "col-12"}>
              <h6 className="fw-bold mb-3">
                <i className="bi bi-list-check me-2"></i>
                Select Batch to Mark Ready
              </h6>
              
              {registeredBatches.length === 0 ? (
                <Alert variant="info">
                  <i className="bi bi-info-circle me-2"></i>
                  <strong>No Registered Batches</strong>
                  <p className="mb-0 mt-2">
                    Create product batches first using the "Add Product Batch" button.
                  </p>
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table striped hover size="sm">
                    <thead className="table-dark">
                      <tr>
                        <th>Select</th>
                        <th>Batch Number</th>
                        <th>Products</th>
                        <th>Avg. Grade</th>
                        <th>Total Value</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registeredBatches.map((batch) => (
                        <tr
                          key={batch.id}
                          className={selectedBatch?.id === batch.id ? 'table-active' : ''}
                        >
                          <td>
                            <Form.Check
                              type="radio"
                              name="selectedBatch"
                              checked={selectedBatch?.id === batch.id}
                              onChange={() => handleBatchSelection(batch)}
                            />
                          </td>
                          <td>
                            <strong>{batch.batchNumber}</strong>
                            {batch.notes && (
                              <div className="text-muted small">{batch.notes}</div>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-primary">
                              {batch.products.length} products
                            </span>
                            <div className="text-muted small">
                              Qty: {batch.totalQuantity}
                            </div>
                          </td>
                          <td>
                            <span className={`badge bg-${getGradeBadgeVariant(batch.averageQualityGrade)}`}>
                              Grade {batch.averageQualityGrade}
                            </span>
                          </td>
                          <td>
                            <div className="fw-bold text-success">
                              ₹{(batch.totalValue || 0).toFixed(2)}
                            </div>
                            <div className="text-muted small">
                              Avg: ₹{(batch.averageUnitPrice || 0).toFixed(2)}/kg
                            </div>
                          </td>
                          <td className="text-muted small">
                            {new Date(batch.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>

            {/* Shipping Information Form */}
            {selectedBatch && (
              <div className="col-md-6">
                <h6 className="fw-bold mb-3">
                  <i className="bi bi-truck me-2"></i>
                  Shipping Information
                </h6>
                
                <div className="card border-primary">
                  <div className="card-header bg-light">
                    <strong>Batch: {selectedBatch.batchNumber}</strong>
                  </div>
                  <div className="card-body">
                    <Form>
                      {/* Destination Type */}
                      <Form.Group className="mb-3">
                        <Form.Label>Destination Type *</Form.Label>
                        <Form.Select
                          value={shippingData.destinationType}
                          onChange={(e) => handleShippingDataChange('destinationType', e.target.value)}
                        >
                          <option value="retail">Retail Store</option>
                          <option value="distributor">Distributor</option>
                          <option value="direct_consumer">Direct to Consumer</option>
                          <option value="wholesale">Wholesale Market</option>
                        </Form.Select>
                      </Form.Group>

                      {/* Destination Details */}
                      <Form.Group className="mb-3">
                        <Form.Label>Destination Name *</Form.Label>
                        <Form.Control
                          type="text"
                          value={shippingData.destination.name}
                          onChange={(e) => handleShippingDataChange('destination.name', e.target.value)}
                          placeholder="e.g., Fresh Market Store"
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-3">
                        <Form.Label>Address *</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          value={shippingData.destination.address}
                          onChange={(e) => handleShippingDataChange('destination.address', e.target.value)}
                          placeholder="Full delivery address"
                          required
                        />
                      </Form.Group>

                      <div className="row">
                        <div className="col-md-6">
                          <Form.Group className="mb-3">
                            <Form.Label>Contact Person *</Form.Label>
                            <Form.Control
                              type="text"
                              value={shippingData.destination.contactPerson}
                              onChange={(e) => handleShippingDataChange('destination.contactPerson', e.target.value)}
                              placeholder="Contact name"
                              required
                            />
                          </Form.Group>
                        </div>
                        <div className="col-md-6">
                          <Form.Group className="mb-3">
                            <Form.Label>Phone *</Form.Label>
                            <Form.Control
                              type="tel"
                              value={shippingData.destination.phone}
                              onChange={(e) => handleShippingDataChange('destination.phone', e.target.value)}
                              placeholder="Contact phone"
                              required
                            />
                          </Form.Group>
                        </div>
                      </div>

                      <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          value={shippingData.destination.email}
                          onChange={(e) => handleShippingDataChange('destination.email', e.target.value)}
                          placeholder="contact@email.com"
                        />
                      </Form.Group>

                      {/* Shipping Method */}
                      <Form.Group className="mb-3">
                        <Form.Label>Shipping Method</Form.Label>
                        <Form.Select
                          value={shippingData.shippingMethod}
                          onChange={(e) => handleShippingDataChange('shippingMethod', e.target.value)}
                        >
                          <option value="ground">Ground Shipping</option>
                          <option value="air">Air Shipping</option>
                          <option value="express">Express Delivery</option>
                          <option value="local_delivery">Local Delivery</option>
                        </Form.Select>
                      </Form.Group>

                      {/* Estimated Ship Date */}
                      <Form.Group className="mb-3">
                        <Form.Label>Estimated Ship Date *</Form.Label>
                        <Form.Control
                          type="date"
                          value={shippingData.estimatedShipDate}
                          onChange={(e) => handleShippingDataChange('estimatedShipDate', e.target.value)}
                          min={today}
                          required
                        />
                      </Form.Group>
                    </Form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <div className="text-muted">
            {selectedBatch && (
              <span>
                <i className="bi bi-info-circle me-1"></i>
                {selectedBatch.products.length} products in selected batch
              </span>
            )}
          </div>
          <div>
            <button
              type="button"
              className="btn btn-outline-secondary me-2"
              onClick={handleClose}
              disabled={marking}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={handleMarkReady}
              disabled={marking || !selectedBatch || loading}
            >
              {marking ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Marking Ready...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>
                  Mark Ready for Shipment
                </>
              )}
            </button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default ReadyToShipManager;