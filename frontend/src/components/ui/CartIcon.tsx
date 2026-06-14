import React from 'react';
import { Badge, Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

export const CartIcon: React.FC = () => {
  const navigate = useNavigate();
  const { items, itemCount, total } = useSelector((state: RootState) => state.cart);

  const handleViewCart = () => {
    navigate('/app/cart');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Dropdown align="end">
      <Dropdown.Toggle 
        variant="link" 
        className="text-dark text-decoration-none position-relative p-2"
        id="cart-dropdown"
      >
        <i className="bi bi-cart3 fs-4"></i>
        {itemCount > 0 && (
          <Badge 
            bg="danger" 
            pill 
            className="position-absolute top-0 start-100 translate-middle"
            style={{ fontSize: '0.7rem' }}
          >
            {itemCount}
          </Badge>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu className="dropdown-menu-cart shadow-lg" style={{ minWidth: '320px' }}>
        <Dropdown.Header>
          <strong>Shopping Cart</strong>
        </Dropdown.Header>
        
        {items.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="bi bi-cart-x display-6 d-block mb-2"></i>
            <small>Your cart is empty</small>
          </div>
        ) : (
          <>
            <div className="px-3 py-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {items.slice(0, 3).map((item) => (
                <div key={item.id} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                  <img 
                    src={item.product.images[0] || 'https://via.placeholder.com/50'} 
                    alt={item.product.name}
                    className="rounded me-2"
                    style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1">
                    <div className="small fw-semibold text-truncate" style={{ maxWidth: '180px' }}>
                      {item.product.name}
                    </div>
                    <div className="text-muted small">
                      {item.quantity} × {formatPrice(item.unitPrice)}
                    </div>
                  </div>
                  <div className="fw-bold small">
                    {formatPrice(item.subtotal)}
                  </div>
                </div>
              ))}
              
              {items.length > 3 && (
                <div className="text-center text-muted small">
                  +{items.length - 3} more items
                </div>
              )}
            </div>
            
            <Dropdown.Divider />
            
            <div className="px-3 py-2">
              <div className="d-flex justify-content-between mb-2">
                <span className="fw-semibold">Total:</span>
                <span className="fw-bold text-success">
                  {formatPrice(total)}
                </span>
              </div>
              
              <button 
                className="btn btn-primary w-100"
                onClick={handleViewCart}
              >
                <i className="bi bi-cart-check me-2"></i>
                View Cart & Checkout
              </button>
            </div>
          </>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};
