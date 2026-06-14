import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Table, Modal, Form, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { batchService, ProductBatch } from '../services/batchService';

interface ShipmentItem extends ProductBatch {
  estimatedDelivery?: string;
  trackingNumber?: string;
  currentLocation?: string;
  progress?: number; // 0-100
}

const Shipments: React.FC = () => {
  const [shipments, setShipments] = useState<ShipmentItem[]>([]);
  const [readyBatches, setReadyBatches] = useState<ProductBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<ShipmentItem | null>(null);
  const [showStartShipmentModal, setShowStartShipmentModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<ProductBatch | null>(null);
  const [trackingInfo, setTrackingInfo] = useState({
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    estimatedDelivery: ''
  });

  useEffect(() => {
    loadShipmentData();
  }, []);

  const loadShipmentData = async () => {
    setLoading(true);
    try {
      console.log('🚛 Loading shipment data...');
      
      // Get all batches
      const batchStats = await batchService.getBatchStatistics();
      
      // Get ready-for-shipment batches
      const allBatches = await batchService.getAllBatches();
      const readyBatches = allBatches.filter(batch => batch.status === 'ready_for_shipment');
      
      // Get active shipments (batches that are already shipped)
      const activeShipments = allBatches.filter(batch => batch.status === 'shipped').map(batch => ({
        ...batch,
        trackingNumber: `TRK-${batch.batchNumber}`,
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
        currentLocation: 'In Transit',
        progress: Math.floor(Math.random() * 60) + 20 // 20-80% progress
      }));

      setReadyBatches(readyBatches);
      setShipments(activeShipments);
      
      console.log(`📦 Found ${readyBatches.length} ready batches and ${activeShipments.length} active shipments`);
    } catch (error) {
      console.error('Error loading shipment data:', error);
      toast.error('Failed to load shipment data');
    } finally {
      setLoading(false);
    }
  };

  const handleStartShipment = async (batch: ProductBatch) => {
    setSelectedBatch(batch);
    setShowStartShipmentModal(true);
  };

  const confirmStartShipment = async () => {
    if (!selectedBatch || !trackingInfo.vehicleNumber || !trackingInfo.driverName) {
      toast.error('Please fill in all required shipping details');
      return;
    }

    try {
      // Update batch status to shipped
      await batchService.updateBatchStatus(selectedBatch.id, 'shipped', {
        vehicleNumber: trackingInfo.vehicleNumber,
        driverName: trackingInfo.driverName,
        driverPhone: trackingInfo.driverPhone,
        shippingStartDate: new Date().toISOString(),
        estimatedDelivery: trackingInfo.estimatedDelivery
      });

      toast.success(`Shipment started for batch ${selectedBatch.batchNumber}`);
      
      // Reload data
      loadShipmentData();
      
      // Reset modal
      setShowStartShipmentModal(false);
      setSelectedBatch(null);
      setTrackingInfo({ vehicleNumber: '', driverName: '', driverPhone: '', estimatedDelivery: '' });
    } catch (error) {
      console.error('Error starting shipment:', error);
      toast.error('Failed to start shipment');
    }
  };

  const handleTrackShipment = (shipment: ShipmentItem) => {
    setSelectedShipment(shipment);
    setShowTrackingModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready_for_shipment': return 'success';
      case 'shipped': return 'primary';
      case 'delivered': return 'info';
      default: return 'secondary';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress < 30) return 'danger';
    if (progress < 70) return 'warning';
    return 'success';
  };

  if (loading) {
    return (
      <Container fluid className="py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading shipment data...</p>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1 text-dark fw-bold">
                <i className="fas fa-shipping-fast me-2 text-primary"></i>
                Shipment Management
              </h2>
              <p className="text-muted mb-0">Monitor and manage product shipments</p>
            </div>
            <Button 
              variant="primary"
              onClick={loadShipmentData}
              disabled={loading}
            >
              <i className="fas fa-sync-alt me-2"></i>
              Refresh
            </Button>
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-clock fa-2x text-warning mb-2"></i>
              <h3 className="fw-bold text-warning">{readyBatches.length}</h3>
              <p className="text-muted mb-0">Ready for Shipment</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-truck fa-2x text-primary mb-2"></i>
              <h3 className="fw-bold text-primary">{shipments.length}</h3>
              <p className="text-muted mb-0">In Transit</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-check-circle fa-2x text-success mb-2"></i>
              <h3 className="fw-bold text-success">
                {shipments.filter(s => s.progress && s.progress > 90).length}
              </h3>
              <p className="text-muted mb-0">Near Delivery</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="text-center">
              <i className="fas fa-box fa-2x text-info mb-2"></i>
              <h3 className="fw-bold text-info">
                {readyBatches.reduce((total, batch) => total + batch.totalQuantity, 0)} kg
              </h3>
              <p className="text-muted mb-0">Total Ready Quantity</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Ready for Shipment Section */}
        <Col lg={6} className="mb-4">
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">
                <i className="fas fa-box-open me-2"></i>
                Ready for Shipment ({readyBatches.length})
              </h5>
            </Card.Header>
            <Card.Body className="p-0">
              {readyBatches.length === 0 ? (
                <Alert variant="info" className="m-3">
                  <i className="fas fa-info-circle me-2"></i>
                  No batches are currently ready for shipment. Products will appear here after being marked as "Ready to Ship" from the dashboard.
                </Alert>
              ) : (
                <Table responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>Batch Number</th>
                      <th>Products</th>
                      <th>Destination</th>
                      <th>Value</th>
                      <th>Quantity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readyBatches.map(batch => (
                      <tr key={batch.id}>
                        <td>
                          <strong>{batch.batchNumber}</strong>
                          <br />
                          <small className="text-muted">
                            {new Date(batch.createdAt).toLocaleDateString()}
                          </small>
                        </td>
                        <td>
                          <Badge bg="primary">{batch.products.length} items</Badge>
                          <br />
                          <small className="text-muted">Grade: {batch.averageQualityGrade}</small>
                        </td>
                        <td>
                          {batch.destination ? (
                            <div>
                              <strong>{batch.destination.name}</strong>
                              <br />
                              <small className="text-muted">{batch.destinationType}</small>
                            </div>
                          ) : (
                            <small className="text-muted">Not specified</small>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold text-success">
                            ₹{(batch.totalValue || 0).toFixed(2)}
                          </div>
                          <small className="text-muted">
                            Avg: ₹{(batch.averageUnitPrice || 0).toFixed(2)}/kg
                          </small>
                        </td>
                        <td>
                          <strong>{batch.totalQuantity} kg</strong>
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleStartShipment(batch)}
                          >
                            <i className="fas fa-truck me-1"></i>
                            Ship Now
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Active Shipments Section */}
        <Col lg={6} className="mb-4">
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="fas fa-truck me-2"></i>
                Active Shipments ({shipments.length})
              </h5>
            </Card.Header>
            <Card.Body className="p-0">
              {shipments.length === 0 ? (
                <Alert variant="info" className="m-3">
                  <i className="fas fa-info-circle me-2"></i>
                  No active shipments. Start shipping ready batches to see tracking information here.
                </Alert>
              ) : (
                <Table responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>Tracking Number</th>
                      <th>Destination</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map(shipment => (
                      <tr key={shipment.id}>
                        <td>
                          <strong>{shipment.trackingNumber}</strong>
                          <br />
                          <small className="text-muted">{shipment.batchNumber}</small>
                        </td>
                        <td>
                          {shipment.destination ? (
                            <div>
                              <strong>{shipment.destination.name}</strong>
                              <br />
                              <small className="text-muted">{shipment.destination.address}</small>
                            </div>
                          ) : (
                            <small className="text-muted">Not specified</small>
                          )}
                        </td>
                        <td>
                          <div className="progress" style={{height: '20px'}}>
                            <div 
                              className={`progress-bar bg-${getProgressColor(shipment.progress || 0)}`}
                              style={{width: `${shipment.progress || 0}%`}}
                            >
                              {shipment.progress || 0}%
                            </div>
                          </div>
                          <small className="text-muted">{shipment.currentLocation}</small>
                        </td>
                        <td>
                          <Badge bg={getStatusColor(shipment.status)}>
                            {shipment.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => handleTrackShipment(shipment)}
                          >
                            <i className="fas fa-map-marker-alt me-1"></i>
                            Track
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Start Shipment Modal */}
      <Modal show={showStartShipmentModal} onHide={() => setShowStartShipmentModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-truck me-2"></i>
            Start Shipment - {selectedBatch?.batchNumber}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBatch && (
            <>
              <div className="mb-3 p-3 bg-light rounded">
                <h6 className="fw-bold mb-2">Batch Details</h6>
                <Row>
                  <Col md={6}>
                    <p className="mb-1"><strong>Products:</strong> {selectedBatch.products.length} items</p>
                    <p className="mb-1"><strong>Total Quantity:</strong> {selectedBatch.totalQuantity} kg</p>
                    <p className="mb-1"><strong>Total Value:</strong> ₹{(selectedBatch.totalValue || 0).toFixed(2)}</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-1"><strong>Quality Grade:</strong> {selectedBatch.averageQualityGrade}</p>
                    <p className="mb-1"><strong>Avg Price:</strong> ₹{(selectedBatch.averageUnitPrice || 0).toFixed(2)}/kg</p>
                    <p className="mb-1"><strong>Destination:</strong> {selectedBatch.destination?.name || 'Not specified'}</p>
                  </Col>
                </Row>
              </div>

              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Vehicle Number *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., MH-12-AB-1234"
                        value={trackingInfo.vehicleNumber}
                        onChange={(e) => setTrackingInfo(prev => ({...prev, vehicleNumber: e.target.value}))}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Driver Name *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Driver full name"
                        value={trackingInfo.driverName}
                        onChange={(e) => setTrackingInfo(prev => ({...prev, driverName: e.target.value}))}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Driver Phone</Form.Label>
                      <Form.Control
                        type="tel"
                        placeholder="Driver contact number"
                        value={trackingInfo.driverPhone}
                        onChange={(e) => setTrackingInfo(prev => ({...prev, driverPhone: e.target.value}))}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Estimated Delivery</Form.Label>
                      <Form.Control
                        type="date"
                        value={trackingInfo.estimatedDelivery}
                        onChange={(e) => setTrackingInfo(prev => ({...prev, estimatedDelivery: e.target.value}))}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStartShipmentModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={confirmStartShipment}>
            <i className="fas fa-truck me-2"></i>
            Start Shipment
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Tracking Details Modal */}
      <Modal show={showTrackingModal} onHide={() => setShowTrackingModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-map-marker-alt me-2"></i>
            Track Shipment - {selectedShipment?.trackingNumber}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedShipment && (
            <>
              <div className="text-center mb-4">
                <div className="progress mb-2" style={{height: '30px'}}>
                  <div 
                    className={`progress-bar bg-${getProgressColor(selectedShipment.progress || 0)}`}
                    style={{width: `${selectedShipment.progress || 0}%`}}
                  >
                    <strong>{selectedShipment.progress || 0}%</strong>
                  </div>
                </div>
                <h5 className="text-muted">{selectedShipment.currentLocation}</h5>
              </div>

              <Row>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-bold mb-3">Shipment Details</h6>
                      <p className="mb-2"><strong>Batch:</strong> {selectedShipment.batchNumber}</p>
                      <p className="mb-2"><strong>Products:</strong> {selectedShipment.products.length} items</p>
                      <p className="mb-2"><strong>Quantity:</strong> {selectedShipment.totalQuantity} kg</p>
                      <p className="mb-2"><strong>Total Value:</strong> ₹{(selectedShipment.totalValue || 0).toFixed(2)}</p>
                      <p className="mb-0"><strong>Quality Grade:</strong> {selectedShipment.averageQualityGrade}</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-bold mb-3">Destination</h6>
                      {selectedShipment.destination ? (
                        <>
                          <p className="mb-2"><strong>Name:</strong> {selectedShipment.destination.name}</p>
                          <p className="mb-2"><strong>Address:</strong> {selectedShipment.destination.address}</p>
                          <p className="mb-2"><strong>Contact:</strong> {selectedShipment.destination.contactPerson}</p>
                          <p className="mb-0"><strong>Phone:</strong> {selectedShipment.destination.phone}</p>
                        </>
                      ) : (
                        <p className="text-muted mb-0">Destination details not available</p>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <div className="mt-4">
                <h6 className="fw-bold mb-3">Tracking Timeline</h6>
                <div className="timeline">
                  <div className="timeline-item active">
                    <i className="fas fa-check-circle text-success"></i>
                    <span>Shipment started - {new Date().toLocaleString()}</span>
                  </div>
                  <div className="timeline-item active">
                    <i className="fas fa-truck text-primary"></i>
                    <span>In transit - {selectedShipment.currentLocation}</span>
                  </div>
                  <div className="timeline-item">
                    <i className="fas fa-map-marker-alt text-muted"></i>
                    <span>Estimated delivery - {selectedShipment.estimatedDelivery}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTrackingModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Custom CSS for timeline */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .timeline {
            position: relative;
            padding-left: 2rem;
          }
          
          .timeline::before {
            content: '';
            position: absolute;
            left: 0.5rem;
            top: 0;
            bottom: 0;
            width: 2px;
            background: #dee2e6;
          }
          
          .timeline-item {
            position: relative;
            padding: 0.5rem 0;
            display: flex;
            align-items: center;
            gap: 1rem;
          }
          
          .timeline-item i {
            position: absolute;
            left: -1.4rem;
            background: white;
            padding: 0.2rem;
            border-radius: 50%;
            z-index: 1;
          }
          
          .timeline-item.active {
            color: #495057;
          }
          
          .timeline-item:not(.active) {
            color: #6c757d;
          }
        `
      }} />
    </Container>
  );
};

export default Shipments;