import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, ListGroup, Badge, Spinner, Alert } from 'react-bootstrap';
import { ConsumerOrder, PaymentStatus } from '../types/consumer';
import { orderService } from '../services/orderService';

const OrderConfirmation: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<ConsumerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = () => {
    try {
      setLoading(true);
      const foundOrder = orderService.getOrderById(orderId!);
      if (foundOrder) {
        setOrder(foundOrder);
      } else {
        setError('Order not found');
      }
    } catch (err) {
      console.error('Error loading order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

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

  const formatEstimatedDelivery = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Loading order details...</p>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Order Not Found
          </Alert.Heading>
          <p>{error || 'Unable to find order details'}</p>
          <hr />
          <div className="d-flex gap-2">
            <Button variant="outline-danger" onClick={() => navigate('/app/my-orders')}>
              <i className="bi bi-list me-2"></i>
              View All Orders
            </Button>
            <Button variant="outline-secondary" onClick={() => navigate('/app/marketplace')}>
              <i className="bi bi-shop me-2"></i>
              Continue Shopping
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Success Animation Section */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm bg-success text-white text-center p-4">
            <Card.Body>
              <div className="mb-3">
                <i className="bi bi-check-circle-fill display-1"></i>
              </div>
              <h2 className="fw-bold mb-2">Order Placed Successfully!</h2>
              <p className="mb-0 fs-5">
                Thank you for your purchase. Your order has been confirmed.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Order Summary */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-receipt me-2"></i>
                Order Details
              </h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-4">
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Order Number</label>
                    <h5 className="mb-0 font-monospace">{order.orderNumber}</h5>
                  </div>
                  <div className="mb-3">
                    <label className="text-muted small">Order Date</label>
                    <div className="fw-medium">{formatDate(order.orderDate)}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Order Status</label>
                    <div>
                      <Badge bg="warning" className="p-2 text-uppercase">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="text-muted small">Estimated Delivery</label>
                    <div className="fw-medium text-success">
                      <i className="bi bi-truck me-1"></i>
                      {formatEstimatedDelivery(order.estimatedDelivery)}
                    </div>
                  </div>
                </Col>
              </Row>

              {/* Order Items */}
              <h6 className="mb-3 fw-bold">Order Items</h6>
              <ListGroup variant="flush">
                {order.items.map((item, index) => (
                  <ListGroup.Item key={index} className="px-0">
                    <div className="d-flex align-items-center">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{item.productName}</h6>
                        <small className="text-muted">
                          Quantity: {item.quantity} kg × ₹{item.unitPrice.toFixed(2)}
                        </small>
                      </div>
                      <strong className="text-success">
                        ₹{item.subtotal.toFixed(2)}
                      </strong>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>

              {/* Price Breakdown */}
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>
                  <span className="fw-medium">₹{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tax</span>
                  <span className="fw-medium">₹{order.tax.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>
                    Delivery Fee
                    {order.deliveryFee === 0 && (
                      <Badge bg="success" className="ms-2 small">FREE</Badge>
                    )}
                  </span>
                  <span className="fw-medium">
                    {order.deliveryFee === 0 ? '₹0.00' : `₹${order.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                  <h5 className="mb-0">Total Paid</h5>
                  <h5 className="mb-0 text-success">₹{order.total.toFixed(2)}</h5>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Delivery Address */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="bi bi-geo-alt me-2"></i>
                Delivery Address
              </h6>
            </Card.Header>
            <Card.Body>
              <p className="mb-1"><strong>{order.deliveryAddress.fullName}</strong></p>
              <p className="mb-1">{order.deliveryAddress.addressLine1}</p>
              {order.deliveryAddress.addressLine2 && (
                <p className="mb-1">{order.deliveryAddress.addressLine2}</p>
              )}
              <p className="mb-1">
                {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.zipCode}
              </p>
              <p className="mb-0">
                <i className="bi bi-phone me-1"></i>
                {order.deliveryAddress.phone}
              </p>
            </Card.Body>
          </Card>

          {/* Payment Information */}
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="bi bi-credit-card me-2"></i>
                Payment Information
              </h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span>Payment Method</span>
                <Badge bg="success" className="p-2">
                  {order.paymentMethod.replace(/_/g, ' ')}
                </Badge>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span>Payment Status</span>
                <Badge 
                  bg={order.paymentStatus === PaymentStatus.PAID ? 'success' : 'warning'} 
                  className="p-2"
                >
                  {order.paymentStatus}
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Action Cards */}
        <Col lg={4}>
          {/* Track Order Card */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body className="text-center p-4">
              <i className="bi bi-geo-alt-fill display-4 text-primary mb-3 d-block"></i>
              <h5 className="mb-3">Track Your Order</h5>
              <p className="text-muted mb-3">
                Get real-time updates on your order delivery status
              </p>
              <Button 
                variant="primary" 
                className="w-100"
                onClick={() => navigate(`/app/my-orders/${order.id}`)}
              >
                <i className="bi bi-eye me-2"></i>
                Track Order
              </Button>
            </Card.Body>
          </Card>

          {/* What's Next Card */}
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="bi bi-clock-history me-2"></i>
                What's Next?
              </h6>
            </Card.Header>
            <ListGroup variant="flush">
              <ListGroup.Item className="d-flex align-items-start">
                <i className="bi bi-check-circle-fill text-success me-2 mt-1"></i>
                <div>
                  <strong>Order Confirmed</strong>
                  <div className="small text-muted">Your order is being processed</div>
                </div>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex align-items-start">
                <i className="bi bi-box-seam text-muted me-2 mt-1"></i>
                <div>
                  <strong>Preparing for Dispatch</strong>
                  <div className="small text-muted">We'll notify you when it ships</div>
                </div>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex align-items-start">
                <i className="bi bi-truck text-muted me-2 mt-1"></i>
                <div>
                  <strong>Out for Delivery</strong>
                  <div className="small text-muted">Expected by {formatEstimatedDelivery(order.estimatedDelivery)}</div>
                </div>
              </ListGroup.Item>
            </ListGroup>
          </Card>

          {/* Action Buttons */}
          <Card className="border-0 shadow-sm">
            <Card.Body className="d-grid gap-2">
              <Button 
                variant="outline-primary"
                onClick={() => navigate('/app/my-orders')}
              >
                <i className="bi bi-list me-2"></i>
                View All Orders
              </Button>
              <Button 
                variant="outline-success"
                onClick={() => navigate('/app/marketplace')}
              >
                <i className="bi bi-shop me-2"></i>
                Continue Shopping
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={() => navigate('/app/dashboard')}
              >
                <i className="bi bi-house me-2"></i>
                Go to Dashboard
              </Button>
            </Card.Body>
          </Card>

          {/* Help Card */}
          <Card className="border-info mt-3">
            <Card.Body className="text-center">
              <i className="bi bi-headset text-info fs-2 d-block mb-2"></i>
              <h6 className="mb-2">Need Help?</h6>
              <p className="small text-muted mb-2">
                Contact our customer support for any assistance
              </p>
              <Button variant="link" size="sm">
                <i className="bi bi-envelope me-1"></i>
                support@agrichain.com
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Additional Information */}
      <Row>
        <Col>
          <Alert variant="info">
            <div className="d-flex align-items-start">
              <i className="bi bi-info-circle me-2 mt-1"></i>
              <div>
                <strong>Important Information:</strong>
                <ul className="mb-0 mt-2">
                  <li>You will receive order confirmation and tracking details via email</li>
                  <li>Our delivery partner will contact you before delivery</li>
                  <li>Please keep ₹{order.total.toFixed(2)} ready for cash on delivery</li>
                  <li>For any changes or cancellation, please contact us immediately</li>
                </ul>
              </div>
            </div>
          </Alert>
        </Col>
      </Row>
    </Container>
  );
};

export default OrderConfirmation;
