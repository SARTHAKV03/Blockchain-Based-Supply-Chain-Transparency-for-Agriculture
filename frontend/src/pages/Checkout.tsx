import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, ListGroup, Badge, Alert } from 'react-bootstrap';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { clearCart } from '../store/slices/cartSlice';
import { orderService } from '../services/orderService';
import { PaymentMethod, DeliveryAddress, Cart } from '../types/consumer';
import { toast } from 'react-toastify';

interface CheckoutStep {
  number: number;
  title: string;
  icon: string;
}

const steps: CheckoutStep[] = [
  { number: 1, title: 'Delivery Address', icon: 'bi-geo-alt' },
  { number: 2, title: 'Payment Method', icon: 'bi-credit-card' },
  { number: 3, title: 'Review Order', icon: 'bi-check-circle' },
];

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items } = useAppSelector(state => state.cart);
  const { user } = useAppSelector(state => state.auth);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Address state
  const [address, setAddress] = useState<Partial<DeliveryAddress>>({
    fullName: user?.profile.firstName && user?.profile.lastName 
      ? `${user.profile.firstName} ${user.profile.lastName}` 
      : '',
    phone: user?.profile.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
  });

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH_ON_DELIVERY);

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const calculateTax = (subtotal: number) => {
    return subtotal * 0.05;
  };

  const calculateDeliveryFee = (subtotal: number) => {
    return subtotal >= 500 ? 0 : 40;
  };

  const subtotal = calculateSubtotal();
  const tax = calculateTax(subtotal);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + tax + deliveryFee;

  const handleAddressChange = (field: keyof DeliveryAddress, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }));
  };

  const validateAddress = (): boolean => {
    if (!address.fullName?.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!address.phone?.trim() || address.phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return false;
    }
    if (!address.addressLine1?.trim()) {
      toast.error('Please enter your address');
      return false;
    }
    if (!address.city?.trim()) {
      toast.error('Please enter your city');
      return false;
    }
    if (!address.state?.trim()) {
      toast.error('Please enter your state');
      return false;
    }
    if (!address.zipCode?.trim() || address.zipCode.length !== 6) {
      toast.error('Please enter a valid 6-digit PIN code');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateAddress()) {
      return;
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const cart: Cart = {
        items,
        subtotal,
        tax,
        deliveryFee,
        discount: 0,
        total,
        itemCount: items.length,
        lastUpdated: new Date().toISOString(),
      };

      const order = await orderService.createOrder(
        cart,
        user.id,
        address as DeliveryAddress,
        paymentMethod
      );

      // Clear cart after successful order
      dispatch(clearCart());
      
      toast.success('Order placed successfully!');
      
      // Navigate to order confirmation
      navigate(`/app/order-confirmation/${order.id}`);
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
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
                Please add items to your cart before proceeding to checkout.
              </p>
              <Button 
                variant="primary" 
                onClick={() => navigate('/app/marketplace')}
              >
                <i className="bi bi-shop me-2"></i>
                Go to Marketplace
              </Button>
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
          <h2 className="mb-1 fw-bold">
            <i className="bi bi-bag-check me-2 text-success"></i>
            Checkout
          </h2>
          <p className="text-muted mb-0">Complete your purchase</p>
        </Col>
      </Row>

      {/* Progress Steps */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between position-relative">
                {/* Progress Line */}
                <div 
                  className="position-absolute bg-secondary" 
                  style={{ 
                    height: '2px', 
                    top: '24px', 
                    left: '10%', 
                    right: '10%',
                    zIndex: 0
                  }}
                >
                  <div 
                    className="bg-success h-100 transition-all"
                    style={{ 
                      width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` 
                    }}
                  />
                </div>

                {steps.map((step) => (
                  <div 
                    key={step.number} 
                    className="text-center position-relative" 
                    style={{ flex: 1, zIndex: 1 }}
                  >
                    <div 
                      className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-2 ${
                        currentStep >= step.number 
                          ? 'bg-success text-white' 
                          : 'bg-light text-muted'
                      }`}
                      style={{ width: '48px', height: '48px' }}
                    >
                      <i className={`bi ${step.icon} fs-5`}></i>
                    </div>
                    <div className="small fw-medium">{step.title}</div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Checkout Form */}
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body className="p-4">
              {/* Step 1: Delivery Address */}
              {currentStep === 1 && (
                <>
                  <h4 className="mb-4">
                    <i className="bi bi-geo-alt me-2 text-primary"></i>
                    Delivery Address
                  </h4>
                  <Form>
                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Full Name *</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter your full name"
                            value={address.fullName}
                            onChange={(e) => handleAddressChange('fullName', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Phone Number *</Form.Label>
                          <Form.Control
                            type="tel"
                            placeholder="10-digit mobile number"
                            value={address.phone}
                            onChange={(e) => handleAddressChange('phone', e.target.value)}
                            maxLength={10}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Address Line 1 *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="House No., Building Name"
                        value={address.addressLine1}
                        onChange={(e) => handleAddressChange('addressLine1', e.target.value)}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Address Line 2 (Optional)</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Road Name, Area, Colony"
                        value={address.addressLine2}
                        onChange={(e) => handleAddressChange('addressLine2', e.target.value)}
                      />
                    </Form.Group>

                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>City *</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter city"
                            value={address.city}
                            onChange={(e) => handleAddressChange('city', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>State *</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter state"
                            value={address.state}
                            onChange={(e) => handleAddressChange('state', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>PIN Code *</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="6-digit PIN code"
                            value={address.zipCode}
                            onChange={(e) => handleAddressChange('zipCode', e.target.value)}
                            maxLength={6}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group>
                          <Form.Label>Country</Form.Label>
                          <Form.Control
                            type="text"
                            value="India"
                            disabled
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Form>
                </>
              )}

              {/* Step 2: Payment Method */}
              {currentStep === 2 && (
                <>
                  <h4 className="mb-4">
                    <i className="bi bi-credit-card me-2 text-primary"></i>
                    Payment Method
                  </h4>
                  <ListGroup>
                    <ListGroup.Item 
                      action
                      active={paymentMethod === PaymentMethod.CASH_ON_DELIVERY}
                      onClick={() => setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY)}
                      className="d-flex align-items-center p-3"
                    >
                      <i className="bi bi-cash-coin fs-3 me-3 text-success"></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">Cash on Delivery</h6>
                        <small className="text-muted">Pay when you receive your order</small>
                      </div>
                      {paymentMethod === PaymentMethod.CASH_ON_DELIVERY && (
                        <i className="bi bi-check-circle-fill text-success fs-4"></i>
                      )}
                    </ListGroup.Item>

                    <ListGroup.Item 
                      action
                      active={paymentMethod === PaymentMethod.UPI}
                      onClick={() => setPaymentMethod(PaymentMethod.UPI)}
                      className="d-flex align-items-center p-3"
                    >
                      <i className="bi bi-phone fs-3 me-3 text-primary"></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">UPI Payment</h6>
                        <small className="text-muted">Pay using UPI apps (PhonePe, GPay, Paytm)</small>
                      </div>
                      {paymentMethod === PaymentMethod.UPI && (
                        <i className="bi bi-check-circle-fill text-success fs-4"></i>
                      )}
                    </ListGroup.Item>

                    <ListGroup.Item 
                      action
                      active={paymentMethod === PaymentMethod.CREDIT_CARD}
                      onClick={() => setPaymentMethod(PaymentMethod.CREDIT_CARD)}
                      className="d-flex align-items-center p-3"
                    >
                      <i className="bi bi-credit-card-2-front fs-3 me-3 text-info"></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">Credit/Debit Card</h6>
                        <small className="text-muted">Visa, Mastercard, RuPay, Amex</small>
                      </div>
                      {paymentMethod === PaymentMethod.CREDIT_CARD && (
                        <i className="bi bi-check-circle-fill text-success fs-4"></i>
                      )}
                    </ListGroup.Item>

                    <ListGroup.Item 
                      action
                      active={paymentMethod === PaymentMethod.NET_BANKING}
                      onClick={() => setPaymentMethod(PaymentMethod.NET_BANKING)}
                      className="d-flex align-items-center p-3"
                    >
                      <i className="bi bi-bank fs-3 me-3 text-warning"></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">Net Banking</h6>
                        <small className="text-muted">All Indian banks supported</small>
                      </div>
                      {paymentMethod === PaymentMethod.NET_BANKING && (
                        <i className="bi bi-check-circle-fill text-success fs-4"></i>
                      )}
                    </ListGroup.Item>

                    <ListGroup.Item 
                      action
                      active={paymentMethod === PaymentMethod.WALLET}
                      onClick={() => setPaymentMethod(PaymentMethod.WALLET)}
                      className="d-flex align-items-center p-3"
                    >
                      <i className="bi bi-wallet2 fs-3 me-3 text-danger"></i>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">Digital Wallet</h6>
                        <small className="text-muted">Paytm, PhonePe, Amazon Pay</small>
                      </div>
                      {paymentMethod === PaymentMethod.WALLET && (
                        <i className="bi bi-check-circle-fill text-success fs-4"></i>
                      )}
                    </ListGroup.Item>
                  </ListGroup>
                </>
              )}

              {/* Step 3: Review Order */}
              {currentStep === 3 && (
                <>
                  <h4 className="mb-4">
                    <i className="bi bi-check-circle me-2 text-primary"></i>
                    Review Your Order
                  </h4>

                  {/* Delivery Address Review */}
                  <Card className="mb-3 border">
                    <Card.Header className="bg-light d-flex justify-content-between align-items-center">
                      <strong>
                        <i className="bi bi-geo-alt me-2"></i>
                        Delivery Address
                      </strong>
                      <Button 
                        variant="link" 
                        size="sm"
                        onClick={() => setCurrentStep(1)}
                      >
                        <i className="bi bi-pencil me-1"></i>
                        Edit
                      </Button>
                    </Card.Header>
                    <Card.Body>
                      <p className="mb-1"><strong>{address.fullName}</strong></p>
                      <p className="mb-1">{address.addressLine1}</p>
                      {address.addressLine2 && <p className="mb-1">{address.addressLine2}</p>}
                      <p className="mb-1">{address.city}, {address.state} - {address.zipCode}</p>
                      <p className="mb-0">
                        <i className="bi bi-phone me-1"></i>
                        {address.phone}
                      </p>
                    </Card.Body>
                  </Card>

                  {/* Payment Method Review */}
                  <Card className="mb-3 border">
                    <Card.Header className="bg-light d-flex justify-content-between align-items-center">
                      <strong>
                        <i className="bi bi-credit-card me-2"></i>
                        Payment Method
                      </strong>
                      <Button 
                        variant="link" 
                        size="sm"
                        onClick={() => setCurrentStep(2)}
                      >
                        <i className="bi bi-pencil me-1"></i>
                        Change
                      </Button>
                    </Card.Header>
                    <Card.Body>
                      <Badge bg="success" className="p-2">
                        {paymentMethod.replace(/_/g, ' ')}
                      </Badge>
                    </Card.Body>
                  </Card>

                  {/* Order Items Review */}
                  <Card className="border">
                    <Card.Header className="bg-light">
                      <strong>
                        <i className="bi bi-cart3 me-2"></i>
                        Order Items ({items.length})
                      </strong>
                    </Card.Header>
                    <ListGroup variant="flush">
                      {items.map((item) => (
                        <ListGroup.Item key={item.id}>
                          <div className="d-flex align-items-center">
                            <img 
                              src={item.product.images?.[0] || '/placeholder-product.jpg'}
                              alt={item.product.name}
                              className="rounded me-3"
                              style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                            />
                            <div className="flex-grow-1">
                              <h6 className="mb-0">{item.product.name}</h6>
                              <small className="text-muted">
                                {item.quantity} kg × ₹{item.unitPrice.toFixed(2)}
                              </small>
                            </div>
                            <strong className="text-success">
                              ₹{item.subtotal.toFixed(2)}
                            </strong>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card>

                  <Alert variant="info" className="mt-3">
                    <i className="bi bi-info-circle me-2"></i>
                    By placing this order, you agree to our terms and conditions.
                  </Alert>
                </>
              )}
            </Card.Body>

            {/* Navigation Buttons */}
            <Card.Footer className="bg-white d-flex justify-content-between p-3">
              <Button 
                variant="outline-secondary"
                onClick={handleBack}
                disabled={currentStep === 1}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Back
              </Button>

              {currentStep < 3 ? (
                <Button 
                  variant="primary"
                  onClick={handleNext}
                >
                  Continue
                  <i className="bi bi-arrow-right ms-2"></i>
                </Button>
              ) : (
                <Button 
                  variant="success"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Place Order
                    </>
                  )}
                </Button>
              )}
            </Card.Footer>
          </Card>
        </Col>

        {/* Order Summary Sidebar */}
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
                <span>Items ({items.length})</span>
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

              <hr />

              <div className="d-flex justify-content-between mb-0">
                <h5 className="mb-0">Total Amount</h5>
                <h5 className="mb-0 text-success">₹{total.toFixed(2)}</h5>
              </div>
            </Card.Body>

            {/* Security Info */}
            <Card.Footer className="bg-light text-center small">
              <div className="text-muted">
                <i className="bi bi-shield-check text-success me-1"></i>
                Your payment information is secure and encrypted
              </div>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Checkout;
