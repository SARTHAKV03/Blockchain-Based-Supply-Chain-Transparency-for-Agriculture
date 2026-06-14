import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark text-light py-4 mt-5">
      <Container>
        <Row>
          <Col md={6}>
            <div className="d-flex align-items-center mb-3">
              <i className="fas fa-leaf me-2 text-success fs-4"></i>
              <h5 className="mb-0">AgriChain</h5>
            </div>
            <p className="mb-2">
              Revolutionizing agricultural supply chain transparency through blockchain technology.
            </p>
            <p className="small text-muted">
              Empowering farmers, distributors, and consumers with complete traceability.
            </p>
          </Col>
          
          <Col md={3}>
            <h6 className="text-success mb-3">Quick Links</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="/dashboard" className="text-light text-decoration-none">
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </a>
              </li>
              <li className="mb-2">
                <a href="/products" className="text-light text-decoration-none">
                  <i className="fas fa-box me-2"></i>
                  Products
                </a>
              </li>
              <li className="mb-2">
                <a href="/supply-chain" className="text-light text-decoration-none">
                  <i className="fas fa-route me-2"></i>
                  Supply Chain
                </a>
              </li>
              <li className="mb-2">
                <a href="/analytics" className="text-light text-decoration-none">
                  <i className="fas fa-chart-bar me-2"></i>
                  Analytics
                </a>
              </li>
            </ul>
          </Col>
          
          <Col md={3}>
            <h6 className="text-success mb-3">Support</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="/help" className="text-light text-decoration-none">
                  <i className="fas fa-question-circle me-2"></i>
                  Help Center
                </a>
              </li>
              <li className="mb-2">
                <a href="/contact" className="text-light text-decoration-none">
                  <i className="fas fa-envelope me-2"></i>
                  Contact Us
                </a>
              </li>
              <li className="mb-2">
                <a href="/privacy" className="text-light text-decoration-none">
                  <i className="fas fa-shield-alt me-2"></i>
                  Privacy Policy
                </a>
              </li>
              <li className="mb-2">
                <a href="/terms" className="text-light text-decoration-none">
                  <i className="fas fa-file-contract me-2"></i>
                  Terms of Service
                </a>
              </li>
            </ul>
          </Col>
        </Row>
        
        <hr className="my-4" />
        
        <Row className="align-items-center">
          <Col md={6}>
            <p className="mb-0 small">
              © {currentYear} AgriChain Project. All rights reserved.
            </p>
          </Col>
          <Col md={6} className="text-md-end">
            <div className="d-flex justify-content-md-end gap-3">
              <span className="small text-muted">Powered by Blockchain Technology</span>
              <div className="d-flex gap-2">
                <i className="fab fa-ethereum text-info" title="Ethereum"></i>
                <i className="fas fa-cube text-warning" title="Blockchain"></i>
                <i className="fas fa-shield-alt text-success" title="Secure"></i>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
      
      <style>{`
        footer a:hover {
          color: #28a745 !important;
          text-decoration: underline !important;
        }
        
        footer .fab, footer .fas {
          transition: transform 0.2s;
        }
        
        footer .fab:hover, footer .fas:hover {
          transform: scale(1.2);
        }
      `}</style>
    </footer>
  );
};