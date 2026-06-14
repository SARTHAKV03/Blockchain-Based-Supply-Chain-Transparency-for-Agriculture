import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, ListGroup, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { ConsumerOrder, OrderStatus } from '../types/consumer';
import { orderService } from '../services/orderService';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { toast } from 'react-toastify';
import { ROUTES } from '../constants';

const OrderDetails: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<ConsumerOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = () => {
    if (!orderId) {
      navigate(ROUTES.MY_ORDERS);
      return;
    }

    setLoading(true);
    try {
      const orderData = orderService.getOrderById(orderId);
      if (!orderData) {
        toast.error('Order not found');
        navigate(ROUTES.MY_ORDERS);
        return;
      }
      setOrder(orderData);
    } catch (error) {
      console.error('Error loading order:', error);
      toast.error('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    const variants: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'warning',
      [OrderStatus.CONFIRMED]: 'info',
      [OrderStatus.PROCESSING]: 'primary',
      [OrderStatus.PACKED]: 'primary',
      [OrderStatus.SHIPPED]: 'info',
      [OrderStatus.OUT_FOR_DELIVERY]: 'primary',
      [OrderStatus.DELIVERED]: 'success',
      [OrderStatus.CANCELLED]: 'danger',
      [OrderStatus.RETURNED]: 'secondary',
      [OrderStatus.REFUNDED]: 'secondary',
    };
    
    return <Badge bg={variants[status]} className="px-3 py-2">{status.replace(/_/g, ' ').toUpperCase()}</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCancelOrder = async () => {
    if (!order || !window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      const reason = 'Cancelled by customer';
      orderService.cancelOrder(order.id, reason);
      toast.success('Order cancelled successfully');
      loadOrder();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel order');
    }
  };

  const getTrackingProgress = () => {
    if (!order) return 0;
    
    const statusOrder = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.PACKED,
      OrderStatus.SHIPPED,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED,
    ];
    
    const currentIndex = statusOrder.indexOf(order.status);
    return currentIndex === -1 ? 0 : ((currentIndex + 1) / statusOrder.length) * 100;
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading order details..." />;
  }

  if (!order) {
    return null;
  }

  const trackingProgress = getTrackingProgress();

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Button 
            variant="link" 
            className="p-0 mb-2"
            onClick={() => navigate(ROUTES.MY_ORDERS)}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back to Orders
          </Button>
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <h2 className="mb-1">Order #{order.orderNumber}</h2>
              <p className="text-muted mb-0">
                Placed on {formatDate(order.orderDate)}
              </p>
            </div>
            <div className="text-end">
              {getStatusBadge(order.status)}
              {[OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(order.status) && (
                <div className="mt-2">
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={handleCancelOrder}
                  >
                    <i className="bi bi-x-circle me-1"></i>
                    Cancel Order
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Col>
      </Row>

      <Row>
        {/* Order Tracking */}
        <Col lg={8}>
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className="bi bi-truck me-2"></i>
                  Order Tracking
                </h5>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={loadOrder}
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  Refresh
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {/* Progress Bar */}
              {order.status !== OrderStatus.CANCELLED && (
                <div className="mb-4">
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-success"
                      role="progressbar"
                      style={{ width: `${trackingProgress}%` }}
                    />
                  </div>
                  <small className="text-muted">
                    {trackingProgress === 100 ? 'Delivered' : `${Math.round(trackingProgress)}% Complete`}
                  </small>
                </div>
              )}

              {/* Tracking Info Alert */}
              {order.trackingEvents.length > 0 && (
                <Alert variant="info" className="mb-3">
                  <i className="bi bi-info-circle me-2"></i>
                  <strong>Latest Update:</strong> {order.trackingEvents[0].description}
                </Alert>
              )}

              {/* Tracking Timeline */}
              <div className="tracking-timeline" style={{ position: 'relative', paddingLeft: '30px' }}>
                {order.trackingEvents.map((event, index) => (
                  <div 
                    key={event.id} 
                    className={`tracking-event ${index === 0 ? 'active' : ''}`}
                    style={{ 
                      position: 'relative', 
                      paddingBottom: index < order.trackingEvents.length - 1 ? '24px' : '0',
                      marginBottom: index < order.trackingEvents.length - 1 ? '16px' : '0',
                      borderLeft: index < order.trackingEvents.length - 1 ? '2px solid #dee2e6' : 'none'
                    }}
                  >
                    <div 
                      className="tracking-icon" 
                      style={{
                        position: 'absolute',
                        left: '-38px',
                        top: '0',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: index === 0 ? '#198754' : '#e9ecef',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `2px solid ${index === 0 ? '#198754' : '#adb5bd'}`,
                        zIndex: 1
                      }}
                    >
                      <i 
                        className={`bi ${
                          event.status === OrderStatus.CANCELLED ? 'bi-x-circle' :
                          event.status === OrderStatus.DELIVERED ? 'bi-check-circle-fill' :
                          index === 0 ? 'bi-circle-fill' : 'bi-circle'
                        }`}
                        style={{ 
                          fontSize: '12px', 
                          color: index === 0 ? '#fff' : '#6c757d' 
                        }}
                      ></i>
                    </div>
                    <div className="tracking-content">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 className="mb-1" style={{ fontWeight: index === 0 ? 'bold' : 'normal' }}>
                            {event.status.replace(/_/g, ' ').toUpperCase()}
                          </h6>
                          <p className="mb-1 text-muted">{event.description}</p>
                          <small className="text-muted">
                            <i className="bi bi-geo-alt me-1"></i>
                            {event.location}
                          </small>
                        </div>
                        <small className="text-muted text-nowrap ms-3">
                          {formatDate(event.timestamp)}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Estimated Delivery */}
              {order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.CANCELLED && (
                <Alert variant="info" className="mt-4">
                  <i className="bi bi-calendar-event me-2"></i>
                  Estimated delivery: <strong>{formatDate(order.estimatedDelivery)}</strong>
                </Alert>
              )}

              {order.actualDelivery && (
                <Alert variant="success" className="mt-4">
                  <i className="bi bi-check-circle me-2"></i>
                  Delivered on: <strong>{formatDate(order.actualDelivery)}</strong>
                </Alert>
              )}
            </Card.Body>
          </Card>

          {/* Order Items */}
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-box-seam me-2"></i>
                Order Items ({order.items.length})
              </h5>
            </Card.Header>
            <Card.Body className="p-0">
              <ListGroup variant="flush">
                {order.items.map((item) => (
                  <ListGroup.Item key={item.id}>
                    <Row className="align-items-center">
                      <Col xs={2}>
                        {item.productImage && (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="img-fluid rounded"
                            style={{ maxHeight: '80px', objectFit: 'cover' }}
                          />
                        )}
                      </Col>
                      <Col xs={6}>
                        <h6 className="mb-1">{item.productName}</h6>
                        <small className="text-muted d-block">
                          <i className="bi bi-shop me-1"></i>
                          {item.farmName}
                        </small>
                        <small className="text-muted d-block">
                          Batch: {item.batchNumber}
                        </small>
                      </Col>
                      <Col xs={2} className="text-center">
                        <div className="text-muted">
                          {item.quantity} {item.unit}
                        </div>
                        <small className="text-muted">
                          @₹{item.unitPrice.toFixed(2)}
                        </small>
                      </Col>
                      <Col xs={2} className="text-end">
                        <strong>₹{item.subtotal.toFixed(2)}</strong>
                      </Col>
                    </Row>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        {/* Order Summary & Details */}
        <Col lg={4}>
          {/* Order Summary */}
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white">
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal:</span>
                <span>₹{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Tax (GST):</span>
                <span>₹{order.tax.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Delivery Fee:</span>
                <span>₹{order.deliveryFee.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount:</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between">
                <strong>Total:</strong>
                <strong className="text-primary">₹{order.total.toFixed(2)}</strong>
              </div>
            </Card.Body>
          </Card>

          {/* Delivery Address */}
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-geo-alt me-2"></i>
                Delivery Address
              </h5>
            </Card.Header>
            <Card.Body>
              <p className="mb-1"><strong>{order.deliveryAddress.fullName}</strong></p>
              <p className="mb-1">{order.deliveryAddress.phone}</p>
              <p className="mb-1">{order.deliveryAddress.addressLine1}</p>
              {order.deliveryAddress.addressLine2 && (
                <p className="mb-1">{order.deliveryAddress.addressLine2}</p>
              )}
              <p className="mb-0">
                {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.zipCode}
              </p>
            </Card.Body>
          </Card>

          {/* Payment Info */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-credit-card me-2"></i>
                Payment Information
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Method:</span>
                <span>{order.paymentMethod.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Status:</span>
                <Badge bg={order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                  {order.paymentStatus.toUpperCase()}
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <style>{`
        .tracking-timeline {
          position: relative;
          padding-left: 40px;
        }
        
        .tracking-event {
          position: relative;
          padding-bottom: 30px;
        }
        
        .tracking-event:last-child {
          padding-bottom: 0;
        }
        
        .tracking-event::before {
          content: '';
          position: absolute;
          left: -29px;
          top: 24px;
          bottom: -10px;
          width: 2px;
          background: #dee2e6;
        }
        
        .tracking-event:last-child::before {
          display: none;
        }
        
        .tracking-icon {
          position: absolute;
          left: -40px;
          top: 0;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .tracking-event.active .tracking-icon i {
          color: #198754;
          font-size: 18px;
        }
        
        .tracking-event:not(.active) .tracking-icon i {
          color: #6c757d;
          font-size: 12px;
        }
        
        .tracking-content {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
        }
        
        .hover-shadow {
          transition: box-shadow 0.3s ease;
        }
        
        .hover-shadow:hover {
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
        }
      `}</style>
    </Container>
  );
};

export default OrderDetails;
