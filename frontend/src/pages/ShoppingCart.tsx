import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, ListGroup, Badge, Form } from 'react-bootstrap';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { removeFromCart, updateQuantity, clearCart } from '../store/slices/cartSlice';

const ShoppingCart: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items } = useAppSelector(state => state.cart);

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const calculateTax = (subtotal: number) => {
    return subtotal * 0.05; // 5% tax
  };

  const calculateDeliveryFee = (subtotal: number) => {
    return subtotal >= 500 ? 0 : 40; // Free delivery over ₹500
  };

  const subtotal = calculateSubtotal();
  const tax = calculateTax(subtotal);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + tax + deliveryFee;

  const handleIncrement = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      dispatch(updateQuantity({ itemId, quantity: item.quantity + 1 }));
    }
  };

  const handleDecrement = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (item && item.quantity > 1) {
      dispatch(updateQuantity({ itemId, quantity: item.quantity - 1 }));
    }
  };

  const handleRemove = (itemId: string) => {
    if (window.confirm('Remove this item from cart?')) {
      dispatch(removeFromCart(itemId));
    }
  };

  const handleClearCart = () => {
    if (window.confirm('Clear all items from cart?')) {
      dispatch(clearCart());
    }
  };

  const handleCheckout = () => {
    navigate('/app/checkout');
  };

  if (items.length === 0) {
    return (
      <Container fluid className="py-5">
        <Row className="justify-content-center">
          <Col lg={6} className="text-center">
            <Card className="border-0 shadow-sm p-5">
              <div className="mb-4">
                <i className="bi bi-cart-x display-1 text-muted"></i>
              </div>
              <h3 className="mb-3">Your Cart is Empty</h3>
              <p className="text-muted mb-4">
                Looks like you haven't added any products to your cart yet.
                <br />
                Start shopping and discover fresh organic produce!
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <Button 
                  variant="primary" 
                  size="lg"
                  onClick={() => navigate('/app/marketplace')}
                >
                  <i className="bi bi-shop me-2"></i>
                  Browse Products
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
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
                <i className="bi bi-cart3 me-2 text-primary"></i>
                Shopping Cart
              </h2>
              <p className="text-muted mb-0">
                {items.length} {items.length === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
            <div className="d-flex gap-2">
              <Button 
                variant="outline-danger"
                onClick={handleClearCart}
              >
                <i className="bi bi-trash me-2"></i>
                Clear Cart
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={() => navigate('/app/marketplace')}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Continue Shopping
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      <Row>
        {/* Cart Items */}
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-white border-bottom">
              <h5 className="mb-0">Cart Items</h5>
            </Card.Header>
            <ListGroup variant="flush">
              {items.map((item) => (
                <ListGroup.Item key={item.id} className="p-3">
                  <Row className="align-items-center">
                    {/* Product Image */}
                    <Col xs={12} sm={2} className="text-center mb-3 mb-sm-0">
                      <img 
                        src={item.product.images?.[0] || '/placeholder-product.jpg'}
                        alt={item.product.name}
                        className="img-fluid rounded"
                        style={{ maxHeight: '80px', objectFit: 'cover' }}
                      />
                    </Col>

                    {/* Product Details */}
                    <Col xs={12} sm={4} className="mb-3 mb-sm-0">
                      <h6 className="mb-1">{item.product.name}</h6>
                      <small className="text-muted">
                        {item.farmName && (
                          <>
                            <i className="bi bi-geo-alt me-1"></i>
                            {item.farmName}
                          </>
                        )}
                      </small>
                      <div className="mt-2">
                        <Badge bg="success" className="me-2">
                          ₹{item.unitPrice.toFixed(2)}/kg
                        </Badge>
                        {item.product.origin.farmingMethod === 'organic' && (
                          <Badge bg="success">
                            <i className="bi bi-leaf me-1"></i>
                            Organic
                          </Badge>
                        )}
                      </div>
                    </Col>

                    {/* Quantity Controls */}
                    <Col xs={6} sm={3} className="text-center">
                      <div className="d-flex align-items-center justify-content-center">
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => handleDecrement(item.id)}
                          disabled={item.quantity <= 1}
                        >
                          <i className="bi bi-dash"></i>
                        </Button>
                        <Form.Control 
                          type="text"
                          value={`${item.quantity} kg`}
                          readOnly
                          className="text-center mx-2"
                          style={{ width: '80px' }}
                        />
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => handleIncrement(item.id)}
                        >
                          <i className="bi bi-plus"></i>
                        </Button>
                      </div>
                    </Col>

                    {/* Price & Remove */}
                    <Col xs={6} sm={3} className="text-end">
                      <h5 className="mb-2 text-success">
                        ₹{item.subtotal.toFixed(2)}
                      </h5>
                      <Button 
                        variant="link" 
                        size="sm"
                        className="text-danger p-0"
                        onClick={() => handleRemove(item.id)}
                      >
                        <i className="bi bi-trash me-1"></i>
                        Remove
                      </Button>
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </Col>

        {/* Order Summary */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-receipt me-2"></i>
                Order Summary
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span className="fw-medium">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (5%)</span>
                <span className="fw-medium">₹{tax.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span>
                  Delivery Fee
                  {deliveryFee === 0 && (
                    <Badge bg="success" className="ms-2 small">FREE</Badge>
                  )}
                </span>
                <span className="fw-medium">
                  {deliveryFee === 0 ? '₹0.00' : `₹${deliveryFee.toFixed(2)}`}
                </span>
              </div>

              {subtotal < 500 && (
                <div className="alert alert-info small mb-3">
                  <i className="bi bi-info-circle me-1"></i>
                  Add ₹{(500 - subtotal).toFixed(2)} more for free delivery!
                </div>
              )}

              <hr />

              <div className="d-flex justify-content-between mb-3">
                <h5 className="mb-0">Total</h5>
                <h5 className="mb-0 text-success">₹{total.toFixed(2)}</h5>
              </div>

              <Button 
                variant="success" 
                size="lg" 
                className="w-100 mb-2"
                onClick={handleCheckout}
              >
                <i className="bi bi-lock me-2"></i>
                Proceed to Checkout
              </Button>

              <Button 
                variant="outline-primary" 
                size="sm" 
                className="w-100"
                onClick={() => navigate('/app/marketplace')}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Add More Items
              </Button>
            </Card.Body>

            {/* Trust Badges */}
            <Card.Footer className="bg-light text-center small text-muted">
              <div className="d-flex justify-content-around py-2">
                <div>
                  <i className="bi bi-shield-check text-success fs-5 d-block"></i>
                  <small>Secure Payment</small>
                </div>
                <div>
                  <i className="bi bi-truck text-primary fs-5 d-block"></i>
                  <small>Fast Delivery</small>
                </div>
                <div>
                  <i className="bi bi-arrow-repeat text-info fs-5 d-block"></i>
                  <small>Easy Returns</small>
                </div>
              </div>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ShoppingCart;
