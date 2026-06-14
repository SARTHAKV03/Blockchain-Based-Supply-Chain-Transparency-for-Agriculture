import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  return (
    <Container fluid className="p-0">
      <div className="bg-primary text-white py-5">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <h1 className="display-4 fw-bold mb-4">
                Blockchain-Based Supply Chain Transparency
              </h1>
              <p className="lead mb-4">
                Track your agricultural products from farm to table with complete transparency and trust.
              </p>
              <div className="d-flex gap-3">
                <Link to="/register" className="btn btn-light btn-lg">
                  Get Started
                </Link>
                <Link to="/qr-scanner" className="btn btn-outline-light btn-lg">
                  Scan Product
                </Link>
              </div>
            </Col>
            <Col md={6} className="text-center">
              <div className="bg-light rounded p-4" style={{ height: '300px' }}>
                <p className="text-dark">Hero Image Placeholder</p>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
      
      <Container className="py-5">
        <Row>
          <Col md={4} className="text-center mb-4">
            <Card className="h-100">
              <Card.Body>
                <i className="fas fa-seedling fa-3x text-success mb-3"></i>
                <Card.Title>Farm to Table</Card.Title>
                <Card.Text>
                  Complete traceability from farm to consumer with blockchain security.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="text-center mb-4">
            <Card className="h-100">
              <Card.Body>
                <i className="fas fa-qrcode fa-3x text-primary mb-3"></i>
                <Card.Title>QR Code Tracking</Card.Title>
                <Card.Text>
                  Scan QR codes to instantly access complete product history.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="text-center mb-4">
            <Card className="h-100">
              <Card.Body>
                <i className="fas fa-shield-alt fa-3x text-warning mb-3"></i>
                <Card.Title>Blockchain Security</Card.Title>
                <Card.Text>
                  Immutable records ensure authenticity and prevent fraud.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Container>
  );
};

export default LandingPage;