import React from 'react';
import { Modal, Table, Badge } from 'react-bootstrap';
import { ProductBatch } from '../../services/batchService';

interface BatchHistoryProps {
  show: boolean;
  onHide: () => void;
  batches: ProductBatch[];
}

const BatchHistory: React.FC<BatchHistoryProps> = ({ show, onHide, batches }) => {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'registered': return 'primary';
      case 'ready_for_shipment': return 'success';
      case 'shipped': return 'info';
      case 'delivered': return 'warning';
      default: return 'secondary';
    }
  };

  const getGradeBadgeVariant = (grade: string) => {
    switch (grade) {
      case 'A': return 'success';
      case 'B': return 'warning';
      case 'C': return 'danger';
      default: return 'secondary';
    }
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'registered': return 'Registered';
      case 'ready_for_shipment': return 'Ready to Ship';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      default: return status;
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="xl">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-history me-2"></i>
          Batch History
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {batches.length === 0 ? (
          <div className="text-center py-4">
            <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
            <h5 className="text-muted">No Batches Found</h5>
            <p className="text-muted">
              Create your first batch using "Add Product Batch" to see history here.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <Table striped hover>
              <thead className="table-dark">
                <tr>
                  <th>Batch Number</th>
                  <th>Products</th>
                  <th>Total Value</th>
                  <th>Quantity</th>
                  <th>Quality Grade</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td>
                      <strong>{batch.batchNumber}</strong>
                      <br />
                      <small className="text-muted">{batch.id}</small>
                    </td>
                    <td>
                      <Badge bg="primary">{batch.products.length} items</Badge>
                      <br />
                      <small className="text-muted">
                        {batch.products.slice(0, 2).map(p => p.name).join(', ')}
                        {batch.products.length > 2 && '...'}
                      </small>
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
                      <Badge bg={getGradeBadgeVariant(batch.averageQualityGrade)}>
                        Grade {batch.averageQualityGrade}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={getStatusBadgeVariant(batch.status)}>
                        {formatStatus(batch.status)}
                      </Badge>
                    </td>
                    <td>
                      <div className="text-muted small">
                        {new Date(batch.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-muted small">
                        {new Date(batch.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td>
                      {batch.notes ? (
                        <small className="text-muted">{batch.notes}</small>
                      ) : (
                        <small className="text-muted fst-italic">No notes</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <div className="text-muted">
          <i className="fas fa-info-circle me-2"></i>
          Showing {batches.length} total batch{batches.length !== 1 ? 'es' : ''}
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onHide}
        >
          Close
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default BatchHistory;