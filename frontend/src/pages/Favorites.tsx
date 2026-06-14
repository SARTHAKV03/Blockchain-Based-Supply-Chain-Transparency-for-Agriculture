/**
 * Favorites Page
 * Display and manage user's favorite products
 */

import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { loadFavorites, removeFromFavorites, clearAllFavorites } from '../store/slices/favoritesSlice';
import { addToCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';

const Favorites: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { items, loading, error } = useAppSelector(state => state.favorites);
  
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'price'>('recent');
  const [filterOrganic, setFilterOrganic] = useState(false);

  useEffect(() => {
    if (user) {
      dispatch(loadFavorites(user.id));
    }
  }, [dispatch, user]);

  const handleRemoveFavorite = async (productId: string, productName: string) => {
    if (!user) return;
    
    if (window.confirm(`Remove "${productName}" from favorites?`)) {
      try {
        await dispatch(removeFromFavorites({ userId: user.id, productId })).unwrap();
        toast.success('Removed from favorites');
      } catch (error) {
        toast.error('Failed to remove from favorites');
      }
    }
  };

  const handleClearAll = async () => {
    if (!user) return;
    
    if (window.confirm('Remove all items from favorites?')) {
      try {
        await dispatch(clearAllFavorites(user.id)).unwrap();
        toast.success('All favorites cleared');
      } catch (error) {
        toast.error('Failed to clear favorites');
      }
    }
  };

  const handleAddToCart = (productId: string, productName: string) => {
    const product = items.find(fav => fav.productId === productId)?.product;
    if (!product || !user) return;

    // Convert IProduct to MarketplaceProduct for cart
    const marketplaceProduct = product as any; // Type assertion needed since favorites store IProduct

    dispatch(addToCart({
      product,
      quantity: 1,
      unitPrice: marketplaceProduct.unitPrice || 100, // fallback to 100 if unitPrice not available
      batchId: marketplaceProduct.batchNumber || 'default',
      farmName: product.origin.farmName || 'Unknown Farm',
    }));

    toast.success(`${productName} added to cart`);
  };

  const handleViewProduct = (productId: string) => {
    navigate(`/app/product/${productId}`);
  };

  // Sort and filter favorites
  const sortedAndFilteredItems = React.useMemo(() => {
    let filtered = [...items];

    // Filter by organic
    if (filterOrganic) {
      filtered = filtered.filter(
        fav => fav.product.origin.farmingMethod === 'organic'
      );
    }

    // Sort
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => 
          new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
        );
        break;
      case 'name':
        filtered.sort((a, b) => 
          a.product.name.localeCompare(b.product.name)
        );
        break;
      case 'price':
        filtered.sort((a, b) => {
          const priceA = (a.product as any).unitPrice || 0;
          const priceB = (b.product as any).unitPrice || 0;
          return priceA - priceB;
        });
        break;
    }

    return filtered;
  }, [items, sortBy, filterOrganic]);

  if (!user) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="info">
          <i className="bi bi-info-circle me-2"></i>
          Please login to view your favorites
        </Alert>
        <Button variant="primary" onClick={() => navigate('/login')}>
          Login
        </Button>
      </Container>
    );
  }

  if (loading && items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading favorites...</span>
        </Spinner>
        <p className="mt-3">Loading your favorites...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2>
                <i className="bi bi-heart-fill text-danger me-2"></i>
                My Favorites
              </h2>
              <p className="text-muted mb-0">
                {items.length} {items.length === 1 ? 'product' : 'products'} saved
              </p>
            </div>
            {items.length > 0 && (
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={handleClearAll}
              >
                <i className="bi bi-trash me-2"></i>
                Clear All
              </Button>
            )}
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible>
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

      {items.length > 0 && (
        <>
          {/* Filters & Sort */}
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="small text-muted mb-1">Sort By</Form.Label>
                <Form.Select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as any)}
                  size="sm"
                >
                  <option value="recent">Recently Added</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="price">Price (Low to High)</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex align-items-end">
              <Form.Check
                type="checkbox"
                id="organic-filter"
                label="Show only organic products"
                checked={filterOrganic}
                onChange={(e) => setFilterOrganic(e.target.checked)}
              />
            </Col>
          </Row>

          {/* Products Grid */}
          <Row>
            {sortedAndFilteredItems.length === 0 ? (
              <Col>
                <Alert variant="info">
                  <i className="bi bi-info-circle me-2"></i>
                  No products match your filters
                </Alert>
              </Col>
            ) : (
              sortedAndFilteredItems.map((favorite) => (
                <Col key={favorite.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
                  <Card className="h-100 shadow-sm product-card position-relative">
                    {/* Remove Favorite Button */}
                    <Button
                      variant="link"
                      className="position-absolute top-0 end-0 p-2 text-danger"
                      style={{ zIndex: 10 }}
                      onClick={() => handleRemoveFavorite(favorite.productId, favorite.product.name)}
                      title="Remove from favorites"
                    >
                      <i className="bi bi-heart-fill" style={{ fontSize: '1.5rem' }}></i>
                    </Button>

                    {/* Product Image */}
                    <div 
                      style={{ 
                        height: '200px', 
                        overflow: 'hidden', 
                        cursor: 'pointer',
                        backgroundColor: '#f8f9fa'
                      }}
                      onClick={() => handleViewProduct(favorite.productId)}
                    >
                      <Card.Img
                        variant="top"
                        src={favorite.product.images?.[0] || '/placeholder-product.jpg'}
                        alt={favorite.product.name}
                        style={{ 
                          height: '100%', 
                          objectFit: 'cover',
                          width: '100%'
                        }}
                      />
                    </div>

                    <Card.Body className="d-flex flex-column">
                      {/* Product Name */}
                      <Card.Title 
                        className="h6 mb-2" 
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleViewProduct(favorite.productId)}
                      >
                        {favorite.product.name}
                      </Card.Title>

                      {/* Farm Name */}
                      <Card.Text className="text-muted small mb-2">
                        <i className="bi bi-geo-alt me-1"></i>
                        {favorite.product.origin.farmName || 'Unknown Farm'}
                      </Card.Text>

                      {/* Badges */}
                      <div className="mb-2">
                        {favorite.product.origin.farmingMethod === 'organic' && (
                          <Badge bg="success" className="me-1">
                            <i className="bi bi-leaf me-1"></i>
                            Organic
                          </Badge>
                        )}
                        {favorite.product.certifications && favorite.product.certifications.length > 0 && (
                          <Badge bg="primary">Certified</Badge>
                        )}
                      </div>

                      {/* Price */}
                      <div className="mb-3">
                        <h5 className="text-success mb-0">
                          ₹{((favorite.product as any).unitPrice || 100).toFixed(2)}
                          <small className="text-muted"> /kg</small>
                        </h5>
                      </div>

                      {/* Added Date */}
                      <small className="text-muted mb-3">
                        Added {new Date(favorite.addedAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </small>

                      {/* Actions */}
                      <div className="mt-auto d-flex gap-2">
                        <Button
                          variant="success"
                          size="sm"
                          className="flex-grow-1"
                          onClick={() => handleAddToCart(favorite.productId, favorite.product.name)}
                        >
                          <i className="bi bi-cart-plus me-1"></i>
                          Add to Cart
                        </Button>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleViewProduct(favorite.productId)}
                        >
                          <i className="bi bi-eye"></i>
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))
            )}
          </Row>
        </>
      )}

      {/* Empty State */}
      {items.length === 0 && !loading && (
        <Card className="text-center py-5 shadow-sm">
          <Card.Body>
            <div className="mb-4">
              <i 
                className="bi bi-heart" 
                style={{ fontSize: '5rem', color: '#dee2e6' }}
              ></i>
            </div>
            <h3 className="mb-3">No Favorites Yet</h3>
            <p className="text-muted mb-4">
              Start adding products to your favorites by clicking the heart icon on product cards
            </p>
            <Button 
              variant="primary" 
              onClick={() => navigate('/app/marketplace')}
            >
              <i className="bi bi-shop me-2"></i>
              Browse Products
            </Button>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default Favorites;
