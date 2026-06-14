import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, InputGroup, Button, Dropdown, ButtonGroup } from 'react-bootstrap';
import { MarketplaceProduct, MarketplaceFilter } from '../types/consumer';
import { ProductType, QualityGrade } from '../types';
import { ProductCard } from '../components/consumer/ProductCard';
import { marketplaceService } from '../services/marketplaceService';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { addToFavorites, removeFromFavorites, loadFavorites } from '../store/slices/favoritesSlice';
import { toast } from 'react-toastify';

const ProductMarketplace: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { favoriteIds } = useAppSelector(state => state.favorites);
  
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<MarketplaceProduct[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState<MarketplaceFilter>({
    productType: '',
    qualityGrade: '',
    priceRange: null,
    organic: null,
    inStock: null,
    searchTerm: '',
    sortBy: 'date_desc',
  });

  // Load products and favorites on component mount
  useEffect(() => {
    loadProducts();
    if (user) {
      dispatch(loadFavorites(user.id));
    }
  }, [dispatch, user]);

  // Apply filters whenever they change
  useEffect(() => {
    applyFilters();
  }, [filters, products]);

  const loadProducts = () => {
    setLoading(true);
    try {
      const marketplaceProducts = marketplaceService.getMarketplaceProducts();
      setProducts(marketplaceProducts);
      console.log('📦 Loaded', marketplaceProducts.length, 'products');
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    const filtered = marketplaceService.filterProducts(products, filters);
    setFilteredProducts(filtered);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, searchTerm: e.target.value });
  };

  const handleFilterChange = (key: keyof MarketplaceFilter, value: any) => {
    setFilters({ ...filters, [key]: value });
  };

  const handleClearFilters = () => {
    setFilters({
      productType: '',
      qualityGrade: '',
      priceRange: null,
      organic: null,
      inStock: null,
      searchTerm: '',
      sortBy: 'date_desc',
    });
  };

  const handleAddToFavorites = async (productId: string) => {
    if (!user) {
      toast.error('Please login to add favorites');
      return;
    }

    try {
      const isFavorite = favoriteIds.includes(productId);
      const product = products.find(p => p.id === productId);
      
      if (!product) return;

      if (isFavorite) {
        await dispatch(removeFromFavorites({ userId: user.id, productId })).unwrap();
        toast.info('Removed from favorites');
      } else {
        await dispatch(addToFavorites({ userId: user.id, product })).unwrap();
        toast.success('Added to favorites!');
      }
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  const getSortLabel = (sortBy: string) => {
    const labels: Record<string, string> = {
      'date_desc': 'Newest First',
      'price_asc': 'Price: Low to High',
      'price_desc': 'Price: High to Low',
      'name_asc': 'Name: A-Z',
      'name_desc': 'Name: Z-A',
      'rating_desc': 'Highest Rated',
    };
    return labels[sortBy] || 'Sort By';
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading products..." />;
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-shop text-success me-2"></i>
                Product Marketplace
              </h2>
              <p className="text-muted mb-0">
                Discover fresh products directly from local farms
              </p>
            </div>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Row className="mb-4">
        <Col lg={8}>
          <InputGroup size="lg">
            <InputGroup.Text>
              <i className="bi bi-search"></i>
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search products, farms, or batch numbers..."
              value={filters.searchTerm}
              onChange={handleSearchChange}
            />
          </InputGroup>
        </Col>
      </Row>

      {/* Filter Bar */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex flex-wrap gap-2 align-items-center">
            {/* Product Type Filter */}
            <Form.Select
              size="sm"
              style={{ width: 'auto' }}
              value={filters.productType}
              onChange={(e) => handleFilterChange('productType', e.target.value as ProductType | '')}
            >
              <option value="">All Categories</option>
              <option value={ProductType.FRUITS}>Fruits</option>
              <option value={ProductType.VEGETABLES}>Vegetables</option>
              <option value={ProductType.GRAINS}>Grains</option>
              <option value={ProductType.DAIRY}>Dairy</option>
            </Form.Select>

            {/* Quality Grade Filter */}
            <Form.Select
              size="sm"
              style={{ width: 'auto' }}
              value={filters.qualityGrade}
              onChange={(e) => handleFilterChange('qualityGrade', e.target.value as QualityGrade | '')}
            >
              <option value="">All Grades</option>
              <option value={QualityGrade.A}>Grade A</option>
              <option value={QualityGrade.B}>Grade B</option>
              <option value={QualityGrade.C}>Grade C</option>
            </Form.Select>

            {/* Organic Filter */}
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" size="sm">
                <i className="bi bi-filter me-1"></i>
                {filters.organic === true ? 'Organic Only' : filters.organic === false ? 'Conventional' : 'All Types'}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleFilterChange('organic', null)}>All Types</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('organic', true)}>Organic Only</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('organic', false)}>Conventional</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>

            {/* Sort By */}
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" size="sm">
                <i className="bi bi-sort-down me-1"></i>
                {getSortLabel(filters.sortBy)}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleFilterChange('sortBy', 'date_desc')}>Newest First</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('sortBy', 'price_asc')}>Price: Low to High</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('sortBy', 'price_desc')}>Price: High to Low</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('sortBy', 'name_asc')}>Name: A-Z</Dropdown.Item>
                <Dropdown.Item onClick={() => handleFilterChange('sortBy', 'rating_desc')}>Highest Rated</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>

            {/* Clear Filters */}
            <Button variant="outline-danger" size="sm" onClick={handleClearFilters}>
              <i className="bi bi-x-circle me-1"></i>
              Clear Filters
            </Button>

            <div className="ms-auto text-muted small">
              {filteredProducts.length} of {products.length} products
            </div>
          </div>
        </Col>
      </Row>

      {/* Products Grid/List */}
      {filteredProducts.length === 0 ? (
        <Row>
          <Col className="text-center py-5">
            <div className="text-muted">
              <i className="bi bi-inbox display-1 d-block mb-3"></i>
              <h4>No products found</h4>
              <p>Try adjusting your filters or search terms</p>
              <Button variant="primary" onClick={handleClearFilters}>
                Clear All Filters
              </Button>
            </div>
          </Col>
        </Row>
      ) : (
        <Row className="g-4">
          {filteredProducts.map((product) => (
            <Col
              key={product.id}
              xs={12}
              sm={6}
              md={4}
              lg={3}
            >
              <ProductCard 
                product={product} 
                onAddToFavorites={handleAddToFavorites}
              />
            </Col>
          ))}
        </Row>
      )}

      {/* Load More (Future Enhancement) */}
      {filteredProducts.length > 0 && filteredProducts.length < products.length && (
        <Row className="mt-4">
          <Col className="text-center">
            <Button variant="outline-primary" size="lg">
              Load More Products
            </Button>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ProductMarketplace;
