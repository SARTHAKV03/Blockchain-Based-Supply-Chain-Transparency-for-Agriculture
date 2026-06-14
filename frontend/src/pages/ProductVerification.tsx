import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner, Alert, Button, Tab, Tabs } from 'react-bootstrap';
import { IProduct, IHarvest, QualityInspectionStatus, QualityScore, QualityInspectionType } from '../types';
import { IQualityInspection } from '../types';
import { ProductStory } from '../components/consumer/ProductStory';
import { qrTraceabilityService } from '../services/qrTraceabilityService';

const ProductVerification: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<IProduct | null>(null);
  const [harvest, setHarvest] = useState<IHarvest | null>(null);
  const [qualityInspections, setQualityInspections] = useState<IQualityInspection[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (productId) {
      loadProductData();
    }
  }, [productId]);

  const loadProductData = async () => {
    if (!productId) {
      setError('Product ID is required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Get product from localStorage (mock data)
      const productsData = localStorage.getItem('agrichain_products');
      if (productsData) {
        const products: IProduct[] = JSON.parse(productsData);
        const foundProduct = products.find(p => p.id === productId);
        
        if (foundProduct) {
          setProduct(foundProduct);

          // Try to get harvest data
          const harvestsData = localStorage.getItem('agrichain_harvests');
          if (harvestsData) {
            const harvests: IHarvest[] = JSON.parse(harvestsData);
            const productHarvest = harvests.find(h => h.id === foundProduct.harvestId);
            if (productHarvest) {
              setHarvest(productHarvest);
            }
          }

          // Try to get quality inspections
          const qualityInfo = await qrTraceabilityService.getConsumerQualityInfo(productId);
          if (qualityInfo) {
            // Mock quality inspections based on the quality info
            const mockInspections: IQualityInspection[] = [];
            if (qualityInfo.totalInspections > 0) {
              for (let i = 0; i < qualityInfo.totalInspections; i++) {
                mockInspections.push({
                  id: `inspection_${i + 1}`,
                  harvestId: foundProduct.harvestId || '',
                  batchId: foundProduct.batchNumber,
                  inspectorId: 'inspector_1',
                  inspectionDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
                  inspectionType: QualityInspectionType.POST_PROCESSING,
                  status: qualityInfo.recommended ? QualityInspectionStatus.APPROVED : QualityInspectionStatus.PENDING,
                  metrics: {
                    appearance: QualityScore.GOOD,
                    freshness: qualityInfo.freshnesScore >= 80 ? QualityScore.EXCELLENT : qualityInfo.freshnesScore >= 60 ? QualityScore.GOOD : QualityScore.AVERAGE,
                    size: QualityScore.GOOD,
                    color: QualityScore.GOOD,
                    texture: QualityScore.GOOD,
                    aroma: QualityScore.GOOD,
                    overallGrade: qualityInfo.currentQualityGrade as any,
                    defectPercentage: 5,
                    pesticideResidues: !qualityInfo.isOrganic,
                    organicCertified: qualityInfo.isOrganic,
                  },
                  notes: qualityInfo.warnings.length > 0 ? qualityInfo.warnings.join('. ') : 'Product meets all quality standards.',
                  images: [],
                  blockchainHash: `0x${Math.random().toString(16).substr(2, 64)}`,
                  isBlockchainVerified: true,
                  createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
                  updatedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
                });
              }
            }
            setQualityInspections(mockInspections);
          }
        } else {
          setError('Product not found');
        }
      } else {
        setError('No products available. Please add products first.');
      }
    } catch (err) {
      console.error('Error loading product data:', err);
      setError('Failed to load product information');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading product verification data...</p>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Verification Failed
          </Alert.Heading>
          <p>{error || 'Product not found'}</p>
          <hr />
          <div className="d-flex gap-2">
            <Button variant="outline-danger" onClick={() => navigate('/app/marketplace')}>
              <i className="bi bi-shop me-2"></i>
              Browse Products
            </Button>
            <Button variant="outline-secondary" onClick={() => navigate('/app/qr-scanner')}>
              <i className="bi bi-qr-code-scan me-2"></i>
              Scan Another Product
            </Button>
          </div>
        </Alert>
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
              <h2 className="mb-1 fw-bold">
                <i className="bi bi-patch-check me-2 text-success"></i>
                Product Verification
              </h2>
              <p className="text-muted mb-0">
                Complete traceability and quality information
              </p>
            </div>
            <div className="d-flex gap-2">
              <Button 
                variant="outline-secondary"
                onClick={() => navigate('/app/qr-scanner')}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Back to Scanner
              </Button>
              <Button 
                variant="primary"
                onClick={() => navigate(`/app/product/${product.id}`)}
              >
                <i className="bi bi-cart-plus me-2"></i>
                View in Marketplace
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Product Quick Info */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={2} className="text-center">
                  <img 
                    src={product.images?.[0] || '/placeholder-product.jpg'} 
                    alt={product.name}
                    className="img-fluid rounded"
                    style={{ maxHeight: '120px', objectFit: 'cover' }}
                  />
                </Col>
                <Col md={7}>
                  <h3 className="mb-2">{product.name}</h3>
                  <p className="text-muted mb-2">{product.description}</p>
                  <div className="d-flex gap-3 small">
                    <span>
                      <i className="bi bi-geo-alt text-primary me-1"></i>
                      <strong>{product.origin.farmName}</strong>
                    </span>
                    <span>
                      <i className="bi bi-person text-success me-1"></i>
                      {product.origin.farmerName}
                    </span>
                    {product.origin.farmingMethod === 'organic' && (
                      <span className="badge bg-success">
                        <i className="bi bi-leaf me-1"></i>
                        Organic
                      </span>
                    )}
                  </div>
                </Col>
                <Col md={3} className="text-end">
                  <div className="h4 mb-0 text-success fw-bold">
                    Product #{product.batchNumber}
                  </div>
                  <small className="text-muted">
                    Status: {product.status}
                  </small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabs for different views */}
      <Row>
        <Col>
          <Tabs defaultActiveKey="story" className="mb-4">
            <Tab 
              eventKey="story" 
              title={
                <span>
                  <i className="bi bi-book me-2"></i>
                  Product Story
                </span>
              }
            >
              <ProductStory 
                product={product} 
                harvest={harvest || undefined}
                qualityInspections={qualityInspections}
              />
            </Tab>
            
            <Tab 
              eventKey="details" 
              title={
                <span>
                  <i className="bi bi-info-circle me-2"></i>
                  Product Details
                </span>
              }
            >
              <Card className="shadow-sm">
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <h5 className="mb-3">Product Information</h5>
                      <table className="table table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted">Product Type</td>
                            <td className="fw-medium text-capitalize">{product.type}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Product ID</td>
                            <td className="font-monospace small">{product.id}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">QR Code</td>
                            <td className="font-monospace small">{product.qrCode || 'Not available'}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Batch Number</td>
                            <td className="fw-medium">{product.batchNumber}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Status</td>
                            <td className="fw-medium text-capitalize">{product.status}</td>
                          </tr>
                        </tbody>
                      </table>
                    </Col>
                    <Col md={6}>
                      <h5 className="mb-3">Origin Details</h5>
                      <table className="table table-borderless">
                        <tbody>
                          <tr>
                            <td className="text-muted">Farm Name</td>
                            <td className="fw-medium">{product.origin.farmName}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Farmer</td>
                            <td className="fw-medium">{product.origin.farmerName}</td>
                          </tr>
                          <tr>
                            <td className="text-muted">Harvest Date</td>
                            <td className="fw-medium">
                              {new Date(product.origin.harvestDate).toLocaleDateString('en-IN')}
                            </td>
                          </tr>
                          <tr>
                            <td className="text-muted">Farming Method</td>
                            <td className="text-capitalize fw-medium">{product.origin.farmingMethod}</td>
                          </tr>
                          {product.origin.coordinates && (
                            <tr>
                              <td className="text-muted">Coordinates</td>
                              <td className="small">
                                {product.origin.coordinates.latitude.toFixed(4)}, {product.origin.coordinates.longitude.toFixed(4)}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Tab>

            <Tab 
              eventKey="nutrition" 
              title={
                <span>
                  <i className="bi bi-heart-pulse me-2"></i>
                  Nutrition & Health
                </span>
              }
            >
              <Card className="shadow-sm">
                <Card.Body>
                  {product.nutritionalInfo ? (
                    <Row>
                      <Col md={6}>
                        <h5 className="mb-3">Nutritional Information</h5>
                        <table className="table">
                          <tbody>
                            <tr>
                              <td>Calories</td>
                              <td className="text-end fw-medium">{product.nutritionalInfo.calories} kcal</td>
                            </tr>
                            <tr>
                              <td>Protein</td>
                              <td className="text-end fw-medium">{product.nutritionalInfo.protein}g</td>
                            </tr>
                            <tr>
                              <td>Carbohydrates</td>
                              <td className="text-end fw-medium">{product.nutritionalInfo.carbohydrates}g</td>
                            </tr>
                            <tr>
                              <td>Fat</td>
                              <td className="text-end fw-medium">{product.nutritionalInfo.fat}g</td>
                            </tr>
                            <tr>
                              <td>Fiber</td>
                              <td className="text-end fw-medium">{product.nutritionalInfo.fiber}g</td>
                            </tr>
                          </tbody>
                        </table>
                      </Col>
                      <Col md={6}>
                        <h5 className="mb-3">Product Tags</h5>
                        <div className="d-flex flex-wrap gap-2">
                          {product.tags && product.tags.length > 0 ? (
                            product.tags.map((tag, index) => (
                              <span key={index} className="badge bg-info text-capitalize">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <p className="text-muted">No tags available</p>
                          )}
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <Alert variant="info">
                      <i className="bi bi-info-circle me-2"></i>
                      Nutritional information not available for this product.
                    </Alert>
                  )}
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Col>
      </Row>
    </Container>
  );
};

export default ProductVerification;