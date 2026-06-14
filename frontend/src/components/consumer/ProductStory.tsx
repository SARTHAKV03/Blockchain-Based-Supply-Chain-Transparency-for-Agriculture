import React from 'react';
import { Card, Row, Col, Badge, ListGroup, Alert } from 'react-bootstrap';
import { IProduct, IHarvest, QualityGrade, QualityInspectionStatus } from '../../types';
import { IQualityInspection } from '../../types';

interface ProductStoryProps {
  product: IProduct;
  harvest?: IHarvest;
  qualityInspections?: IQualityInspection[];
}

export const ProductStory: React.FC<ProductStoryProps> = ({ 
  product, 
  harvest,
  qualityInspections = [] 
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getQualityBadge = (grade?: QualityGrade) => {
    if (!grade) return null;
    const variants: Record<QualityGrade, string> = {
      [QualityGrade.A]: 'success',
      [QualityGrade.B]: 'primary',
      [QualityGrade.C]: 'warning',
    };
    return <Badge bg={variants[grade]}>Grade {grade}</Badge>;
  };

  const isOrganic = product.origin.farmingMethod === 'organic';
  const certifications = product.origin.certifications || [];

  return (
    <div className="product-story">
      {/* Farm Origin */}
      <Card className="shadow-sm mb-4">
        <Card.Header className="bg-success text-white">
          <h5 className="mb-0">
            <i className="bi bi-geo-alt-fill me-2"></i>
            Farm Origin
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <label className="text-muted small">Farm Name</label>
                <h6>{product.origin.farmName}</h6>
              </div>
              <div className="mb-3">
                <label className="text-muted small">Farmer</label>
                <h6>{product.origin.farmerName}</h6>
              </div>
              <div className="mb-3">
                <label className="text-muted small">Farming Method</label>
                <div>
                  {isOrganic ? (
                    <Badge bg="success">
                      <i className="bi bi-leaf me-1"></i>
                      Organic
                    </Badge>
                  ) : (
                    <Badge bg="secondary">Conventional</Badge>
                  )}
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <label className="text-muted small">Harvest Date</label>
                <h6>{formatDate(product.origin.harvestDate)}</h6>
              </div>
              {product.origin.coordinates && (
                <div className="mb-3">
                  <label className="text-muted small">Location</label>
                  <div className="small">
                    <i className="bi bi-pin-map me-1"></i>
                    Lat: {product.origin.coordinates.latitude.toFixed(4)}, 
                    Lon: {product.origin.coordinates.longitude.toFixed(4)}
                  </div>
                </div>
              )}
              <div className="mb-3">
                <label className="text-muted small">Certifications</label>
                <div className="d-flex flex-wrap gap-1">
                  {certifications.length > 0 ? (
                    certifications.map((cert, index) => (
                      <Badge key={index} bg="info" className="small">
                        <i className="bi bi-patch-check me-1"></i>
                        {cert}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted small">No certifications</span>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Harvest Information */}
      {harvest && (
        <Card className="shadow-sm mb-4">
          <Card.Header className="bg-primary text-white">
            <h5 className="mb-0">
              <i className="bi bi-basket3 me-2"></i>
              Harvest Details
            </h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <div className="mb-3">
                  <label className="text-muted small">Crop Type</label>
                  <h6 className="text-capitalize">{harvest.cropType}</h6>
                </div>
                <div className="mb-3">
                  <label className="text-muted small">Quality Grade</label>
                  <div>{getQualityBadge(harvest.qualityGrade)}</div>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <label className="text-muted small">Field Location</label>
                  <h6>{harvest.fieldName} - {harvest.plotLocation}</h6>
                </div>
                <div className="mb-3">
                  <label className="text-muted small">Harvest Quantity</label>
                  <h6>{harvest.quantity} {harvest.unit}</h6>
                </div>
              </Col>
            </Row>
            {harvest.notes && (
              <Alert variant="info" className="mb-0">
                <small><strong>Notes:</strong> {harvest.notes}</small>
              </Alert>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Quality Inspections */}
      {qualityInspections.length > 0 && (
        <Card className="shadow-sm mb-4">
          <Card.Header className="bg-warning text-dark">
            <h5 className="mb-0">
              <i className="bi bi-clipboard-check me-2"></i>
              Quality Inspections ({qualityInspections.length})
            </h5>
          </Card.Header>
          <Card.Body>
            <ListGroup variant="flush">
              {qualityInspections.map((inspection, index) => (
                <ListGroup.Item key={inspection.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center mb-2">
                        <Badge 
                          bg={inspection.status === QualityInspectionStatus.APPROVED ? 'success' : 'warning'}
                          className="me-2"
                        >
                          {inspection.status.toString()}
                        </Badge>
                        <small className="text-muted">
                          Inspection #{index + 1} - {formatDate(inspection.inspectionDate)}
                        </small>
                      </div>
                      
                      {inspection.metrics && (
                        <Row className="small mt-2">
                          <Col xs={6} md={3}>
                            <div className="text-muted">Appearance</div>
                            <strong>{inspection.metrics.appearance || 'N/A'}</strong>
                          </Col>
                          <Col xs={6} md={3}>
                            <div className="text-muted">Freshness</div>
                            <strong>{inspection.metrics.freshness || 'N/A'}</strong>
                          </Col>
                          <Col xs={6} md={3}>
                            <div className="text-muted">Overall Grade</div>
                            <strong>{inspection.metrics.overallGrade || 'N/A'}</strong>
                          </Col>
                          <Col xs={6} md={3}>
                            <div className="text-muted">Organic</div>
                            <strong>
                              {inspection.metrics.organicCertified ? 
                                <i className="bi bi-check-circle text-success"></i> : 
                                <i className="bi bi-x-circle text-muted"></i>
                              }
                            </strong>
                          </Col>
                        </Row>
                      )}
                      
                      {inspection.notes && (
                        <div className="mt-2 p-2 bg-light rounded small">
                          <i className="bi bi-chat-left-text me-1"></i>
                          {inspection.notes}
                        </div>
                      )}
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card.Body>
        </Card>
      )}

      {/* Blockchain Verification */}
      <Card className="shadow-sm mb-4">
        <Card.Header className="bg-dark text-white">
          <h5 className="mb-0">
            <i className="bi bi-shield-check me-2"></i>
            Blockchain Verification
          </h5>
        </Card.Header>
        <Card.Body>
          <div className="mb-3">
            <label className="text-muted small">Product QR Code</label>
            <div className="font-monospace small bg-light p-2 rounded">
              {product.qrCode || 'Not available'}
            </div>
          </div>
          
          {product.blockchainHash && (
            <div className="mb-3">
              <label className="text-muted small">Blockchain Hash</label>
              <div className="font-monospace small bg-light p-2 rounded text-truncate">
                {product.blockchainHash}
              </div>
            </div>
          )}

          {qualityInspections.length > 0 && qualityInspections[0].isBlockchainVerified && (
            <Alert variant="success" className="mb-0">
              <i className="bi bi-check-circle-fill me-2"></i>
              <strong>Verified:</strong> This product's quality and origin have been verified and recorded on the blockchain.
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Journey Timeline */}
      <Card className="shadow-sm">
        <Card.Header className="bg-info text-white">
          <h5 className="mb-0">
            <i className="bi bi-clock-history me-2"></i>
            Product Journey
          </h5>
        </Card.Header>
        <Card.Body>
          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-badge bg-success">
                <i className="bi bi-flower1"></i>
              </div>
              <div className="timeline-content">
                <h6>Harvested</h6>
                <small className="text-muted">{formatDate(product.origin.harvestDate)}</small>
                <p className="mb-0 small">Fresh produce harvested from {product.origin.farmName}</p>
              </div>
            </div>

            {qualityInspections.length > 0 && (
              <div className="timeline-item">
                <div className="timeline-badge bg-warning">
                  <i className="bi bi-clipboard-check"></i>
                </div>
                <div className="timeline-content">
                  <h6>Quality Inspected</h6>
                  <small className="text-muted">{formatDate(qualityInspections[0].inspectionDate)}</small>
                  <p className="mb-0 small">Passed quality inspection with grade {qualityInspections[0].metrics?.overallGrade}</p>
                </div>
              </div>
            )}

            <div className="timeline-item">
              <div className="timeline-badge bg-primary">
                <i className="bi bi-box-seam"></i>
              </div>
              <div className="timeline-content">
                <h6>Packaged</h6>
                <small className="text-muted">{formatDate(product.createdAt)}</small>
                <p className="mb-0 small">Product packaged and ready for distribution</p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-badge bg-info">
                <i className="bi bi-shop"></i>
              </div>
              <div className="timeline-content">
                <h6>Available in Marketplace</h6>
                <small className="text-muted">Now</small>
                <p className="mb-0 small">Ready for purchase by consumers</p>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      <style>{`
        .timeline {
          position: relative;
          padding: 20px 0;
        }
        
        .timeline::before {
          content: '';
          position: absolute;
          left: 20px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #dee2e6;
        }
        
        .timeline-item {
          position: relative;
          padding-left: 60px;
          padding-bottom: 30px;
        }
        
        .timeline-item:last-child {
          padding-bottom: 0;
        }
        
        .timeline-badge {
          position: absolute;
          left: 0;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 18px;
          z-index: 1;
        }
        
        .timeline-content {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
        }
        
        .timeline-content h6 {
          margin-bottom: 5px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};
