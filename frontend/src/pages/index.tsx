// Create all placeholder pages as simple components
import React from 'react';
import { Container } from 'react-bootstrap';

// Placeholder component factory
const createPlaceholderPage = (pageName: string, description: string) => {
  const PageComponent: React.FC = () => (
    <Container className="py-4">
      <h1>{pageName}</h1>
      <p className="text-muted">{description}</p>
      <div className="alert alert-info">
        This page is under development. The {pageName.toLowerCase()} functionality will be implemented here.
      </div>
    </Container>
  );
  PageComponent.displayName = pageName;
  return PageComponent;
};

// Export all placeholder pages
export const Register = createPlaceholderPage('Register', 'User registration page');
export const Products = createPlaceholderPage('Products', 'Product management and listing');
export const ProductDetail = createPlaceholderPage('Product Detail', 'Detailed product information and tracking');
export const ProductForm = createPlaceholderPage('Product Form', 'Create or edit product information');
export const SupplyChain = createPlaceholderPage('Supply Chain', 'Supply chain event management');
export const QRScanner = createPlaceholderPage('QR Scanner', 'Scan QR codes for product verification');
export const Analytics = createPlaceholderPage('Analytics', 'Analytics dashboard and reports');
export const Profile = createPlaceholderPage('Profile', 'User profile management');
export const Organizations = createPlaceholderPage('Organizations', 'Organization management');
export const ProductVerification = createPlaceholderPage('Product Verification', 'Consumer product verification');

// NotFound page with error type handling
export const NotFound: React.FC<{ type?: 'not-found' | 'unauthorized' | 'server-error' }> = ({ 
  type = 'not-found' 
}) => {
  const getErrorInfo = () => {
    switch (type) {
      case 'unauthorized':
        return {
          title: '401 - Unauthorized',
          message: 'You do not have permission to access this page.',
          icon: 'fas fa-lock'
        };
      case 'server-error':
        return {
          title: '500 - Server Error',
          message: 'An internal server error occurred. Please try again later.',
          icon: 'fas fa-exclamation-triangle'
        };
      default:
        return {
          title: '404 - Page Not Found',
          message: 'The page you are looking for does not exist.',
          icon: 'fas fa-question-circle'
        };
    }
  };

  const errorInfo = getErrorInfo();

  return (
    <Container className="text-center py-5">
      <i className={`${errorInfo.icon} fa-5x text-muted mb-4`}></i>
      <h1>{errorInfo.title}</h1>
      <p className="lead">{errorInfo.message}</p>
      <button 
        className="btn btn-primary" 
        onClick={() => window.history.back()}
      >
        Go Back
      </button>
    </Container>
  );
};

// Default exports for lazy loading
export default {
  Register,
  Products,
  ProductDetail,
  ProductForm,
  SupplyChain,
  QRScanner,
  Analytics,
  Profile,
  Organizations,
  ProductVerification,
  NotFound,
};