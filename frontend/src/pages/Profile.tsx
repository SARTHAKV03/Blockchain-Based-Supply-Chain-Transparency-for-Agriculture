import React from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { UserRole } from '../types';

const Profile: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const getRoleSpecificSections = (role: UserRole) => {
    switch (role) {
      case UserRole.PRODUCER:
        return [
          { title: 'Farm Information', content: 'Manage your farm details, certifications, and growing practices.' },
          { title: 'Product Certifications', content: 'View and manage organic, fair trade, and other certifications.' },
          { title: 'Harvest Schedule', content: 'Set up and manage your seasonal harvest calendar.' },
        ];
      
      case UserRole.DISTRIBUTOR:
        return [
          { title: 'Distribution Network', content: 'Manage your warehouse locations and delivery routes.' },
          { title: 'Logistics Partnerships', content: 'View partnerships with transport and storage providers.' },
          { title: 'Distribution Licenses', content: 'Manage food handling and distribution permits.' },
        ];
      
      case UserRole.RETAILER:
        return [
          { title: 'Store Information', content: 'Manage store locations, hours, and contact information.' },
          { title: 'Customer Database', content: 'Access customer preferences and purchase history.' },
          { title: 'POS System Settings', content: 'Configure point-of-sale system and payment methods.' },
        ];
      
      case UserRole.CONSUMER:
        return [
          { title: 'Dietary Preferences', content: 'Set your food allergies and dietary restrictions.' },
          { title: 'Favorite Brands', content: 'Manage your preferred brands and suppliers.' },
          { title: 'Purchase History', content: 'View your complete product purchase history.' },
        ];
      
      default:
        return [
          { title: 'Account Settings', content: 'Manage your account preferences and settings.' },
        ];
    }
  };

  const roleDisplayName = (role?: UserRole): string => {
    switch (role) {
      case UserRole.PRODUCER: return 'Producer';
      case UserRole.DISTRIBUTOR: return 'Distributor';
      case UserRole.RETAILER: return 'Retailer';
      case UserRole.CONSUMER: return 'Consumer';
      case UserRole.PROCESSOR: return 'Processor';
      case UserRole.ADMIN: return 'Administrator';
      default: return 'User';
    }
  };

  const roleColor = (role?: UserRole): string => {
    switch (role) {
      case UserRole.PRODUCER: return 'success';
      case UserRole.DISTRIBUTOR: return 'primary';
      case UserRole.RETAILER: return 'info';
      case UserRole.CONSUMER: return 'warning';
      case UserRole.PROCESSOR: return 'secondary';
      case UserRole.ADMIN: return 'danger';
      default: return 'secondary';
    }
  };

  const sections = getRoleSpecificSections(user?.role || UserRole.CONSUMER);

  return (
    <Container fluid className="py-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Profile Settings</h2>
            <Badge bg={roleColor(user?.role)} className="px-3 py-2 fs-6">
              {roleDisplayName(user?.role)}
            </Badge>
          </div>
        </Col>
      </Row>

      <Row>
        {/* Profile Information */}
        <Col lg={4} className="mb-4">
          <Card className="h-100">
            <Card.Body className="text-center">
              <div className="mb-3">
                <div 
                  className="bg-primary rounded-circle d-flex align-items-center justify-content-center mx-auto"
                  style={{ width: '80px', height: '80px' }}
                >
                  <i className="fas fa-user text-white" style={{ fontSize: '2rem' }}></i>
                </div>
              </div>
              <h5>{user?.profile?.firstName} {user?.profile?.lastName}</h5>
              <p className="text-muted">{user?.email}</p>
              <Badge bg={roleColor(user?.role)} className="mb-3">
                {roleDisplayName(user?.role)}
              </Badge>
              <div className="text-muted small">
                <p><i className="fas fa-phone me-2"></i>{user?.profile?.phone || 'Not provided'}</p>
                <p><i className="fas fa-calendar me-2"></i>Joined: {new Date(user?.createdAt || '').toLocaleDateString()}</p>
                <p><i className="fas fa-check-circle me-2 text-success"></i>
                  {user?.isVerified ? 'Verified Account' : 'Unverified Account'}
                </p>
              </div>
              <Button variant="outline-primary" size="sm" className="mt-3">
                <i className="fas fa-edit me-2"></i>
                Edit Profile
              </Button>
            </Card.Body>
          </Card>
        </Col>

        {/* Role-Specific Sections */}
        <Col lg={8}>
          <Row>
            {sections.map((section, index) => (
              <Col md={6} className="mb-4" key={index}>
                <Card className="h-100">
                  <Card.Body>
                    <Card.Title>
                      <i className="fas fa-cog me-2 text-primary"></i>
                      {section.title}
                    </Card.Title>
                    <Card.Text className="text-muted">
                      {section.content}
                    </Card.Text>
                    <Button variant="outline-primary" size="sm">
                      Configure
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Account Settings */}
          <Card className="mt-4">
            <Card.Body>
              <Card.Title>Account Settings</Card.Title>
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>First Name</Form.Label>
                      <Form.Control 
                        type="text" 
                        defaultValue={user?.profile?.firstName}
                        placeholder="Enter first name" 
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Last Name</Form.Label>
                      <Form.Control 
                        type="text" 
                        defaultValue={user?.profile?.lastName}
                        placeholder="Enter last name" 
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control 
                        type="email" 
                        defaultValue={user?.email}
                        placeholder="Enter email" 
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone</Form.Label>
                      <Form.Control 
                        type="tel" 
                        defaultValue={user?.profile?.phone}
                        placeholder="Enter phone number" 
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Language</Form.Label>
                      <Form.Select defaultValue={user?.profile?.preferences?.language}>
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Timezone</Form.Label>
                      <Form.Select defaultValue={user?.profile?.preferences?.timezone}>
                        <option value="Asia/Kolkata">Asia/Kolkata</option>
                        <option value="America/New_York">America/New_York</option>
                        <option value="Europe/London">Europe/London</option>
                        <option value="Asia/Tokyo">Asia/Tokyo</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                <div className="d-flex justify-content-end">
                  <Button variant="secondary" className="me-2">
                    Cancel
                  </Button>
                  <Button variant="primary">
                    Save Changes
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;