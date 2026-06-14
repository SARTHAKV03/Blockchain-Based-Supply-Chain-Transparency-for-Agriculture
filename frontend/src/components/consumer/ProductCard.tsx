import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { MarketplaceProduct } from '../../types/consumer';
import { addToCart } from '../../store/slices/cartSlice';
import { toast } from 'react-toastify';
import '../../styles/ProductCard.css';

interface ProductCardProps {
  product: MarketplaceProduct;
  onAddToFavorites?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToFavorites }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const favoriteIds = useSelector((state: RootState) => state.favorites.favoriteIds);
  const isFavorite = favoriteIds.includes(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    dispatch(addToCart({
      product: product,
      quantity: 1,
      unitPrice: product.unitPrice,
      batchId: product.batchNumber,
      farmName: product.origin.farmName
    }));
    
    toast.success(`${product.name} added to cart!`, {
      position: 'bottom-right',
      autoClose: 2000,
    });
  };

  const handleCardClick = () => {
    navigate(`/app/products/${product.id}`);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAddToFavorites) {
      onAddToFavorites(product.id);
    }
  };

  const getQualityBadgeColor = (grade?: string) => {
    switch (grade) {
      case 'A': return 'success';
      case 'B': return 'primary';
      case 'C': return 'warning';
      default: return 'secondary';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Card 
      className="product-card h-100 shadow-sm hover-lift" 
      onClick={handleCardClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Product Image */}
      <div className="product-image-container position-relative">
        <Card.Img
          variant="top"
          src={product.images[0] || 'https://via.placeholder.com/300x200?text=No+Image'}
          alt={product.name}
          className="product-card-image"
        />
        
        {/* Badges Overlay */}
        <div className="position-absolute top-0 start-0 m-2">
          {product.isOrganic && (
            <Badge bg="success" className="me-1">
              <i className="bi bi-leaf me-1"></i>Organic
            </Badge>
          )}
          {product.lowStock && (
            <Badge bg="warning" text="dark">
              Low Stock
            </Badge>
          )}
        </div>
        
        {/* Favorite Icon */}
        <div className="position-absolute top-0 end-0 m-2">
          <Button
            variant="light"
            size="sm"
            className="rounded-circle p-2"
            onClick={handleFavoriteClick}
          >
            <i className={`bi ${isFavorite ? 'bi-heart-fill text-danger' : 'bi-heart'}`}></i>
          </Button>
        </div>
        
        {/* Quality Badge */}
        {product.qualityGrade && (
          <div className="position-absolute bottom-0 start-0 m-2">
            <Badge bg={getQualityBadgeColor(product.qualityGrade)} className="px-3 py-2">
              Grade {product.qualityGrade}
            </Badge>
          </div>
        )}
      </div>

      <Card.Body className="d-flex flex-column">
        {/* Product Name */}
        <Card.Title className="product-card-title mb-2">
          {product.name}
        </Card.Title>

        {/* Farm Information */}
        <div className="text-muted small mb-2">
          <i className="bi bi-geo-alt me-1"></i>
          {product.origin.farmName}
        </div>

        {/* Rating */}
        {product.rating && (
          <div className="mb-2">
            <span className="text-warning">
              {'★'.repeat(Math.floor(product.rating))}
              {'☆'.repeat(5 - Math.floor(product.rating))}
            </span>
            <span className="text-muted small ms-1">
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>
        )}

        {/* Price and Availability */}
        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <div className="h5 mb-0 text-success fw-bold">
                {formatPrice(product.unitPrice)}
                <span className="text-muted small fw-normal">/{product.unit}</span>
              </div>
              {product.availableQuantity && (
                <div className="text-muted small">
                  {product.availableQuantity} {product.unit} available
                </div>
              )}
            </div>
          </div>

          {/* Delivery Info */}
          {product.deliveryAvailable && (
            <div className="text-muted small mb-3">
              <i className="bi bi-truck me-1"></i>
              Delivery in {product.estimatedDeliveryDays} days
            </div>
          )}

          {/* Action Buttons */}
          <div className="d-grid gap-2">
            {product.inStock ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleAddToCart}
                className="fw-semibold"
              >
                <i className="bi bi-cart-plus me-2"></i>
                Add to Cart
              </Button>
            ) : (
              <Button variant="secondary" size="sm" disabled>
                Out of Stock
              </Button>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};
