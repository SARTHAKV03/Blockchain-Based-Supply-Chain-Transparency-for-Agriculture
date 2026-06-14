import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { ForgotPasswordForm } from '../components/auth';

const ForgotPassword: React.FC = () => {
  return (
    <div className="auth-page bg-light min-vh-100 d-flex align-items-center">
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={8} md={6} lg={5} xl={4}>
            <Card className="shadow border-0">
              <Card.Body className="p-4 p-md-5">
                <ForgotPasswordForm />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
      
      <style>{`
        .auth-page {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          position: relative;
        }
        
        .auth-page::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
        }
        
        .auth-page .container {
          position: relative;
          z-index: 1;
        }
        
        .auth-page .card {
          backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.95);
          border-radius: 16px;
        }
      `}</style>
    </div>
  );
};

export default ForgotPassword;