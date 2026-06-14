/**
 * Health & Nutrition Page
 * Browse products by nutritional information and dietary preferences
 */

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, ListGroup, Accordion } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import { addToFavorites } from '../store/slices/favoritesSlice';
import { IProduct } from '../types';
import { toast } from 'react-toastify';

// Dietary categories
const dietaryCategories = [
  { id: 'organic', label: 'Organic', icon: 'leaf', color: 'success' },
  { id: 'vegan', label: 'Vegan', icon: 'heart', color: 'success' },
  { id: 'gluten-free', label: 'Gluten Free', icon: 'shield-check', color: 'info' },
  { id: 'non-gmo', label: 'Non-GMO', icon: 'check-circle', color: 'primary' },
  { id: 'pesticide-free', label: 'Pesticide Free', icon: 'droplet-fill', color: 'warning' },
];

// Nutritional benefits
const nutritionalBenefits = [
  { id: 'high-protein', label: 'High Protein', icon: 'lightning-charge' },
  { id: 'high-fiber', label: 'High Fiber', icon: 'circle' },
  { id: 'vitamin-rich', label: 'Vitamin Rich', icon: 'star' },
  { id: 'antioxidant', label: 'Antioxidants', icon: 'shield' },
  { id: 'low-calorie', label: 'Low Calorie', icon: 'dash-circle' },
];

const HealthAndNutrition: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const storeProducts = useAppSelector(state => state.products.products);
  const { favoriteIds } = useAppSelector(state => state.favorites);

  // Demo products for Health & Nutrition page
  const demoProducts: IProduct[] = [
    {
      id: 'prod-health-001',
      name: 'Organic Spinach',
      type: 'VEGETABLES' as any,
      batchNumber: 'SPIN-2026-001',
      description: 'Fresh organic spinach rich in iron and vitamins',
      images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400'],
      origin: {
        farmName: 'Green Valley Organic Farm',
        farmerName: 'Rajesh Kumar',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 19.9975, longitude: 73.7898 },
        certifications: ['Organic India']
      },
      currentOwner: 'farmer-001',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-SPIN-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 23,
        protein: 2.9,
        carbohydrates: 3.6,
        fiber: 2.2,
        fat: 0.4,
        vitamins: { A: 9377, C: 28, K: 483 },
        minerals: { iron: 2.7, calcium: 99 }
      }
    },
    {
      id: 'prod-health-002',
      name: 'Fresh Broccoli',
      type: 'VEGETABLES' as any,
      batchNumber: 'BROC-2026-001',
      description: 'Vitamin-rich broccoli, great for health',
      images: ['https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400'],
      origin: {
        farmName: 'Health First Farms',
        farmerName: 'Suresh Patil',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 18.5204, longitude: 73.8567 },
        certifications: ['Organic Certified']
      },
      currentOwner: 'farmer-002',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-BROC-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 34,
        protein: 2.8,
        carbohydrates: 7,
        fiber: 2.6,
        fat: 0.4,
        vitamins: { C: 89, K: 102 },
        minerals: { calcium: 47, iron: 0.7 }
      }
    },
    {
      id: 'prod-health-003',
      name: 'Organic Carrots',
      type: 'VEGETABLES' as any,
      batchNumber: 'CAR-2026-001',
      description: 'Sweet organic carrots loaded with beta-carotene',
      images: ['https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400'],
      origin: {
        farmName: 'Sunshine Organic Farm',
        farmerName: 'Mahesh Desai',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 17.6805, longitude: 74.0183 },
        certifications: ['Organic India']
      },
      currentOwner: 'farmer-003',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-CAR-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 41,
        protein: 0.9,
        carbohydrates: 10,
        fiber: 2.8,
        fat: 0.2,
        vitamins: { A: 16706, C: 6 },
        minerals: { calcium: 33, iron: 0.3 }
      }
    },
    {
      id: 'prod-health-004',
      name: 'Fresh Kale',
      type: 'VEGETABLES' as any,
      batchNumber: 'KALE-2026-001',
      description: 'Nutrient-dense kale, superfood for health',
      images: ['https://images.unsplash.com/photo-1560196095-2f0e4e0b5b5a?w=400'],
      origin: {
        farmName: 'Super Greens Farm',
        farmerName: 'Anil Sharma',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 18.7539, longitude: 73.4076 },
        certifications: ['Organic Certified']
      },
      currentOwner: 'farmer-004',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-KALE-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 49,
        protein: 4.3,
        carbohydrates: 9,
        fiber: 3.6,
        fat: 0.9,
        vitamins: { A: 15376, C: 120, K: 1062 },
        minerals: { calcium: 150, iron: 1.5 }
      }
    },
    {
      id: 'prod-health-005',
      name: 'Organic Beetroot',
      type: 'VEGETABLES' as any,
      batchNumber: 'BEET-2026-001',
      description: 'Fresh beetroot rich in antioxidants',
      images: ['https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=400'],
      origin: {
        farmName: 'Red Earth Organic Farm',
        farmerName: 'Ganesh Rao',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 17.9246, longitude: 73.6577 },
        certifications: ['Organic India']
      },
      currentOwner: 'farmer-005',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-BEET-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 43,
        protein: 1.6,
        carbohydrates: 10,
        fiber: 2.8,
        fat: 0.2,
        vitamins: { C: 4.9 },
        minerals: { iron: 0.8, calcium: 16 }
      }
    },
    {
      id: 'prod-health-006',
      name: 'Fresh Cucumber',
      type: 'VEGETABLES' as any,
      batchNumber: 'CUC-2026-001',
      description: 'Hydrating organic cucumber',
      images: ['https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=400'],
      origin: {
        farmName: 'Fresh Valley Farm',
        farmerName: 'Ramesh Jadhav',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 16.7050, longitude: 74.2433 },
        certifications: ['Organic Certified']
      },
      currentOwner: 'farmer-006',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-CUC-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 15,
        protein: 0.7,
        carbohydrates: 3.6,
        fiber: 0.5,
        fat: 0.1,
        vitamins: { C: 2.8, K: 16.4 },
        minerals: { calcium: 16, iron: 0.3 }
      }
    },
    {
      id: 'prod-health-007',
      name: 'Organic Cauliflower',
      type: 'VEGETABLES' as any,
      batchNumber: 'CAUF-2026-001',
      description: 'Fresh cauliflower with great nutritional value',
      images: ['https://images.unsplash.com/photo-1568584711271-ca2e26769e62?w=400'],
      origin: {
        farmName: 'White Gold Farms',
        farmerName: 'Vijay Patil',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 19.0948, longitude: 74.7480 },
        certifications: ['Organic India']
      },
      currentOwner: 'farmer-007',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-CAUF-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 25,
        protein: 1.9,
        carbohydrates: 5,
        fiber: 2,
        fat: 0.3,
        vitamins: { C: 48.2, K: 15.5 },
        minerals: { calcium: 22, iron: 0.4 }
      }
    },
    {
      id: 'prod-health-008',
      name: 'Fresh Bell Peppers',
      type: 'VEGETABLES' as any,
      batchNumber: 'BELL-2026-001',
      description: 'Colorful bell peppers rich in vitamin C',
      images: ['https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400'],
      origin: {
        farmName: 'Rainbow Harvest Farm',
        farmerName: 'Prakash More',
        harvestDate: new Date().toISOString(),
        farmingMethod: 'organic',
        coordinates: { latitude: 17.6599, longitude: 75.9064 },
        certifications: ['Organic Certified']
      },
      currentOwner: 'farmer-008',
      status: 'AVAILABLE' as any,
      qrCode: 'QR-BELL-001',
      certifications: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nutritionalInfo: {
        calories: 31,
        protein: 1,
        carbohydrates: 6,
        fiber: 2.1,
        fat: 0.3,
        vitamins: { A: 3131, C: 127.7 },
        minerals: { calcium: 7, iron: 0.4 }
      }
    }
  ];

  // Use demo products if store is empty
  const products = storeProducts.length > 0 ? storeProducts : demoProducts;

  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock nutritional data (in production, this would come from backend)
  const getNutritionalInfo = (product: IProduct) => {
    return {
      calories: Math.floor(Math.random() * 100) + 50,
      protein: (Math.random() * 5 + 1).toFixed(1),
      fiber: (Math.random() * 4 + 1).toFixed(1),
      vitamins: ['A', 'C', 'K'].slice(0, Math.floor(Math.random() * 3) + 1),
      benefits: ['Boosts immunity', 'Improves digestion', 'Rich in antioxidants'].slice(
        0,
        Math.floor(Math.random() * 3) + 1
      ),
    };
  };

  // Check if product matches dietary filter
  const matchesDietary = (product: IProduct): boolean => {
    if (selectedDietary.length === 0) return true;

    return selectedDietary.every(diet => {
      switch (diet) {
        case 'organic':
          return product.origin.farmingMethod === 'organic';
        case 'vegan':
          return true; // All produce is vegan
        case 'gluten-free':
          return true; // Most produce is gluten-free
        case 'non-gmo':
          return !product.name.toLowerCase().includes('gmo');
        case 'pesticide-free':
          return product.origin.farmingMethod === 'organic';
        default:
          return true;
      }
    });
  };

  // Filter products
  const filteredProducts = React.useMemo(() => {
    return products.filter((product: IProduct) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesDiet = matchesDietary(product);

      return matchesSearch && matchesDiet;
    });
  }, [products, searchQuery, selectedDietary]);

  const toggleDietary = (dietId: string) => {
    setSelectedDietary(prev =>
      prev.includes(dietId)
        ? prev.filter(d => d !== dietId)
        : [...prev, dietId]
    );
  };

  const toggleBenefit = (benefitId: string) => {
    setSelectedBenefits(prev =>
      prev.includes(benefitId)
        ? prev.filter(b => b !== benefitId)
        : [...prev, benefitId]
    );
  };

  const handleAddToCart = (product: IProduct) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    const marketplaceProduct = product as any; // Products from store may not have unitPrice

    dispatch(addToCart({
      product,
      quantity: 1,
      unitPrice: marketplaceProduct.unitPrice || 100,
      batchId: product.batchNumber || 'default',
      farmName: product.origin.farmName || 'Unknown Farm',
    }));

    toast.success(`${product.name} added to cart`);
  };

  const handleToggleFavorite = async (product: IProduct) => {
    if (!user) {
      toast.error('Please login to add favorites');
      return;
    }

    const isFav = favoriteIds.includes(product.id);
    
    if (!isFav) {
      await dispatch(addToFavorites({ userId: user.id, product })).unwrap();
      toast.success('Added to favorites');
    }
  };

  return (
    <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2>
            <i className="bi bi-heart-pulse text-success me-2"></i>
            Health & Nutrition
          </h2>
          <p className="text-muted">
            Discover products that match your dietary preferences and nutritional goals
          </p>
        </Col>
      </Row>

      <Row>
        {/* Filters Sidebar */}
        <Col lg={3} className="mb-4">
          <Card className="shadow-sm sticky-top" style={{ top: '20px' }}>
            <Card.Header className="bg-success text-white">
              <i className="bi bi-funnel me-2"></i>
              Filters
            </Card.Header>
            <Card.Body>
              {/* Search */}
              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold">Search Products</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="sm"
                />
              </Form.Group>

              {/* Dietary Preferences */}
              <div className="mb-4">
                <h6 className="mb-3">Dietary Preferences</h6>
                {dietaryCategories.map(diet => (
                  <Form.Check
                    key={diet.id}
                    type="checkbox"
                    id={`diet-${diet.id}`}
                    label={
                      <span>
                        <i className={`bi bi-${diet.icon} me-2 text-${diet.color}`}></i>
                        {diet.label}
                      </span>
                    }
                    checked={selectedDietary.includes(diet.id)}
                    onChange={() => toggleDietary(diet.id)}
                    className="mb-2"
                  />
                ))}
              </div>

              {/* Nutritional Benefits */}
              <div className="mb-3">
                <h6 className="mb-3">Nutritional Benefits</h6>
                {nutritionalBenefits.map(benefit => (
                  <Form.Check
                    key={benefit.id}
                    type="checkbox"
                    id={`benefit-${benefit.id}`}
                    label={
                      <span>
                        <i className={`bi bi-${benefit.icon} me-2`}></i>
                        {benefit.label}
                      </span>
                    }
                    checked={selectedBenefits.includes(benefit.id)}
                    onChange={() => toggleBenefit(benefit.id)}
                    className="mb-2"
                  />
                ))}
              </div>

              {/* Clear Filters */}
              {(selectedDietary.length > 0 || selectedBenefits.length > 0 || searchQuery) && (
                <Button
                  variant="outline-secondary"
                  size="sm"
                  className="w-100"
                  onClick={() => {
                    setSelectedDietary([]);
                    setSelectedBenefits([]);
                    setSearchQuery('');
                  }}
                >
                  <i className="bi bi-x-circle me-2"></i>
                  Clear Filters
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Products List */}
        <Col lg={9}>
          {/* View Controls */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
            </h5>
            <div className="btn-group" role="group">
              <Button
                variant={viewMode === 'grid' ? 'success' : 'outline-success'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <i className="bi bi-grid-3x3"></i>
              </Button>
              <Button
                variant={viewMode === 'list' ? 'success' : 'outline-success'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <i className="bi bi-list"></i>
              </Button>
            </div>
          </div>

          {/* Products Grid/List */}
          {viewMode === 'grid' ? (
            <Row>
              {filteredProducts.map((product: IProduct) => {
                const nutrition = getNutritionalInfo(product);
                const isFavorite = favoriteIds.includes(product.id);

                return (
                  <Col key={product.id} xs={12} md={6} lg={4} className="mb-4">
                    <Card className="h-100 shadow-sm">
                      {/* Product Image */}
                      <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
                        <Card.Img
                          variant="top"
                          src={product.images?.[0] || '/placeholder-product.jpg'}
                          alt={product.name}
                          style={{ height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                          onClick={() => navigate(`/app/product/${product.id}`)}
                        />
                        <Button
                          variant="link"
                          className="position-absolute top-0 end-0 p-2"
                          onClick={() => handleToggleFavorite(product)}
                        >
                          <i 
                            className={`bi bi-heart${isFavorite ? '-fill text-danger' : ''}`}
                            style={{ fontSize: '1.5rem' }}
                          ></i>
                        </Button>
                      </div>

                      <Card.Body>
                        <Card.Title className="h6">{product.name}</Card.Title>
                        
                        {/* Dietary Badges */}
                        <div className="mb-2">
                          {product.origin.farmingMethod === 'organic' && (
                            <Badge bg="success" className="me-1">
                              <i className="bi bi-leaf me-1"></i>
                              Organic
                            </Badge>
                          )}
                          <Badge bg="info">Vegan</Badge>
                        </div>

                        {/* Nutrition Quick Info */}
                        <ListGroup variant="flush" className="mb-3 small">
                          <ListGroup.Item className="px-0 py-1 d-flex justify-content-between">
                            <span>Calories</span>
                            <strong>{nutrition.calories} kcal</strong>
                          </ListGroup.Item>
                          <ListGroup.Item className="px-0 py-1 d-flex justify-content-between">
                            <span>Protein</span>
                            <strong>{nutrition.protein}g</strong>
                          </ListGroup.Item>
                          <ListGroup.Item className="px-0 py-1 d-flex justify-content-between">
                            <span>Fiber</span>
                            <strong>{nutrition.fiber}g</strong>
                          </ListGroup.Item>
                        </ListGroup>

                        {/* Price */}
                        <h5 className="text-success mb-3">
                          ₹{((product as any).unitPrice || 100).toFixed(2)}
                          <small className="text-muted"> /kg</small>
                        </h5>

                        {/* Actions */}
                        <div className="d-flex gap-2">
                          <Button
                            variant="success"
                            size="sm"
                            className="flex-grow-1"
                            onClick={() => handleAddToCart(product)}
                          >
                            <i className="bi bi-cart-plus me-1"></i>
                            Add to Cart
                          </Button>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => navigate(`/app/product/${product.id}`)}
                          >
                            <i className="bi bi-info-circle"></i>
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          ) : (
            /* List View */
            <div>
              {filteredProducts.map((product: IProduct) => {
                const nutrition = getNutritionalInfo(product);
                const isFavorite = favoriteIds.includes(product.id);

                return (
                  <Card key={product.id} className="mb-3 shadow-sm">
                    <Card.Body>
                      <Row className="align-items-center">
                        <Col xs={12} md={2}>
                          <img
                            src={product.images?.[0] || '/placeholder-product.jpg'}
                            alt={product.name}
                            className="img-fluid rounded"
                            style={{ cursor: 'pointer', maxHeight: '100px', objectFit: 'cover' }}
                            onClick={() => navigate(`/app/product/${product.id}`)}
                          />
                        </Col>
                        <Col xs={12} md={4}>
                          <h6 
                            className="mb-2"
                            style={{ cursor: 'pointer' }}
                            onClick={() => navigate(`/app/product/${product.id}`)}
                          >
                            {product.name}
                          </h6>
                          <div className="mb-2">
                            {product.origin.farmingMethod === 'organic' && (
                              <Badge bg="success" className="me-1">
                                <i className="bi bi-leaf me-1"></i>
                                Organic
                              </Badge>
                            )}
                            <Badge bg="info">Vegan</Badge>
                          </div>
                          <small className="text-muted">
                            {nutrition.benefits.join(' • ')}
                          </small>
                        </Col>
                        <Col xs={12} md={3}>
                          <div className="d-flex justify-content-around small">
                            <div className="text-center">
                              <div className="fw-bold">{nutrition.calories}</div>
                              <div className="text-muted">Calories</div>
                            </div>
                            <div className="text-center">
                              <div className="fw-bold">{nutrition.protein}g</div>
                              <div className="text-muted">Protein</div>
                            </div>
                            <div className="text-center">
                              <div className="fw-bold">{nutrition.fiber}g</div>
                              <div className="text-muted">Fiber</div>
                            </div>
                          </div>
                        </Col>
                        <Col xs={12} md={3} className="text-end">
                          <h5 className="text-success mb-3">
                            ₹{((product as any).unitPrice || 100).toFixed(2)}
                            <small className="text-muted"> /kg</small>
                          </h5>
                          <div className="d-flex gap-2 justify-content-end">
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0"
                              onClick={() => handleToggleFavorite(product)}
                            >
                              <i 
                                className={`bi bi-heart${isFavorite ? '-fill text-danger' : ''}`}
                                style={{ fontSize: '1.5rem' }}
                              ></i>
                            </Button>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleAddToCart(product)}
                            >
                              <i className="bi bi-cart-plus me-1"></i>
                              Add to Cart
                            </Button>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Empty State */}
          {filteredProducts.length === 0 && (
            <Card className="text-center py-5">
              <Card.Body>
                <i className="bi bi-search" style={{ fontSize: '3rem', color: '#dee2e6' }}></i>
                <h5 className="mt-3">No Products Found</h5>
                <p className="text-muted">
                  Try adjusting your filters or search query
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default HealthAndNutrition;
