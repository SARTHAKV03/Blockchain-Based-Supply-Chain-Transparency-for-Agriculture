import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Tabs, Tab, Form, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ConsumerOrder, OrderStatus } from '../types/consumer';
import { orderService } from '../services/orderService';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { toast } from 'react-toastify';
import { ROUTES } from '../constants';

const MyOrders: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<ConsumerOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<ConsumerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | OrderStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [activeTab, searchTerm, orders]);

  const loadOrders = () => {
    setLoading(true);
    try {
      const allOrders = orderService.getAllOrders();
      setOrders(allOrders);
      console.log('📦 Loaded', allOrders.length, 'orders');
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    // Filter by status
    if (activeTab !== 'all') {
      filtered = filtered.filter(order => order.status === activeTab);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(search) ||
        order.items.some(item => item.productName.toLowerCase().includes(search))
      );
    }

    setFilteredOrders(filtered);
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
    
    return <Badge bg={variants[status]}>{status.replace(/_/g, ' ').toUpperCase()}</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const handleViewDetails = (orderId: string) => {
    navigate(ROUTES.ORDER_DETAILS.replace(':orderId', orderId));
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      const reason = 'Cancelled by customer';
      orderService.cancelOrder(orderId, reason);
      toast.success('Order cancelled successfully');
      loadOrders();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel order');
    }
  };

  const getStats = () => {
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === OrderStatus.PENDING).length,
      processing: orders.filter(o => [OrderStatus.PROCESSING, OrderStatus.PACKED, OrderStatus.SHIPPED].includes(o.status)).length,
      out_for_delivery: orders.filter(o => o.status === OrderStatus.OUT_FOR_DELIVERY).length,
      delivered: orders.filter(o => o.status === OrderStatus.DELIVERED).length,
      cancelled: orders.filter(o => o.status === OrderStatus.CANCELLED).length,
    };
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your orders..." />;
  }

  const stats = getStats();

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-bag-check text-primary me-2"></i>
                My Orders
              </h2>
              <p className="text-muted mb-0">
                Track and manage your purchase history
              </p>
            </div>
          </div>
        </Col>
      </Row>

      {/* Search Bar */}
      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <i className="bi bi-search"></i>
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search by order number or product name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
      </Row>

      {/* Status Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k as any)}
        className="mb-4"
      >
        <Tab eventKey="all" title={`All (${stats.all})`} />
        <Tab eventKey={OrderStatus.PENDING} title={`Pending (${stats.pending})`} />
        <Tab eventKey={OrderStatus.PROCESSING} title={`Processing (${stats.processing})`} />
        <Tab eventKey={OrderStatus.OUT_FOR_DELIVERY} title={`Out for Delivery (${stats.out_for_delivery})`} />
        <Tab eventKey={OrderStatus.DELIVERED} title={`Delivered (${stats.delivered})`} />
        <Tab eventKey={OrderStatus.CANCELLED} title={`Cancelled (${stats.cancelled})`} />
      </Tabs>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Row>
          <Col className="text-center py-5">
            <div className="text-muted">
              <i className="bi bi-inbox display-1 d-block mb-3"></i>
              <h4>No orders found</h4>
              <p>
                {searchTerm ? 'Try adjusting your search' : 'Start shopping to see your orders here'}
              </p>
              <Button 
                variant="primary" 
                onClick={() => navigate(ROUTES.MARKETPLACE)}
              >
                Browse Products
              </Button>
            </div>
          </Col>
        </Row>
      ) : (
        <Row className="g-3">
          {filteredOrders.map((order) => (
            <Col key={order.id} xs={12}>
              <Card className="shadow-sm hover-shadow transition">
                <Card.Body>
                  <Row className="align-items-center">
                    {/* Order Info */}
                    <Col md={3}>
                      <div>
                        <h6 className="mb-1">Order #{order.orderNumber}</h6>
                        <small className="text-muted">
                          <i className="bi bi-calendar me-1"></i>
                          {formatDate(order.orderDate)}
                        </small>
                      </div>
                      <div className="mt-2">
                        {getStatusBadge(order.status)}
                      </div>
                    </Col>

                    {/* Products Preview */}
                    <Col md={4}>
                      <div className="d-flex flex-wrap gap-2">
                        {order.items.slice(0, 3).map((item) => (
                          <div key={item.id} className="d-flex align-items-center gap-2">
                            {item.productImage && (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                style={{ 
                                  width: '40px', 
                                  height: '40px', 
                                  objectFit: 'cover',
                                  borderRadius: '4px'
                                }}
                              />
                            )}
                            <div>
                              <small className="d-block text-truncate" style={{ maxWidth: '150px' }}>
                                {item.productName}
                              </small>
                              <small className="text-muted">Qty: {item.quantity}</small>
                            </div>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <small className="text-muted">+{order.items.length - 3} more</small>
                        )}
                      </div>
                    </Col>

                    {/* Order Total */}
                    <Col md={2} className="text-center">
                      <div>
                        <h5 className="mb-0">₹{order.total.toFixed(2)}</h5>
                        <small className="text-muted">{order.items.length} items</small>
                      </div>
                    </Col>

                    {/* Actions */}
                    <Col md={3} className="text-end">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleViewDetails(order.id)}
                        className="me-2 mb-2"
                      >
                        <i className="bi bi-truck me-1"></i>
                        Track Order
                      </Button>
                      {[OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(order.status) && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleCancelOrder(order.id)}
                          className="mb-2"
                        >
                          <i className="bi bi-x-circle me-1"></i>
                          Cancel
                        </Button>
                      )}
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default MyOrders;
