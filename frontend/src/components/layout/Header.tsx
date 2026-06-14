import React from 'react';
import { Navbar, Nav, Container, Dropdown, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { logoutUser } from '../../store/slices/authSlice';
import { ROUTES, USER_ROLES } from '../../constants';
import { CartIcon } from '../ui/CartIcon';
import './Header.css';

interface HeaderProps {
  onSidebarToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSidebarToggle }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { unreadCount } = useAppSelector((state) => state.notifications);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate(ROUTES.HOME);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case USER_ROLES.PRODUCER:
        return 'fas fa-seedling';
      case USER_ROLES.PROCESSOR:
        return 'fas fa-cogs';
      case USER_ROLES.DISTRIBUTOR:
        return 'fas fa-truck';
      case USER_ROLES.RETAILER:
        return 'fas fa-store';
      case USER_ROLES.CONSUMER:
        return 'fas fa-user';
      case USER_ROLES.ADMIN:
        return 'fas fa-user-shield';
      default:
        return 'fas fa-user';
    }
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="shadow-sm fixed-top">
      <Container fluid>
        {/* Sidebar Toggle Button */}
        {isAuthenticated && onSidebarToggle && (
          <button
            className="sidebar-toggle-btn btn btn-outline-light me-3"
            onClick={onSidebarToggle}
            aria-label="Toggle Sidebar"
            title="Toggle Sidebar"
          >
            <span className="hamburger-icon">☰</span>
          </button>
        )}
        
        <Navbar.Brand as={Link} to={isAuthenticated ? '/app/dashboard' : ROUTES.HOME}>
          <i className="fas fa-leaf me-2"></i>
          AgriChain
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {isAuthenticated && user ? (
            <>
              <Nav className="ms-auto">
                {/* Cart Icon for Consumers */}
                {user.role === USER_ROLES.CONSUMER && (
                  <div className="me-2">
                    <CartIcon />
                  </div>
                )}
                
                {/* Notifications */}
                <Nav.Link className="position-relative">
                  <i className="fas fa-bell"></i>
                  {unreadCount > 0 && (
                    <Badge 
                      bg="danger" 
                      pill 
                      className="position-absolute top-0 start-100 translate-middle"
                      style={{ fontSize: '0.7rem' }}
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Badge>
                  )}
                </Nav.Link>

                {/* User Menu */}
                <Dropdown align="end">
                  <Dropdown.Toggle variant="outline-light" id="user-dropdown">
                    <i className={`${getRoleIcon(user.role)} me-2`}></i>
                    {user.profile?.firstName || 'User'}
                  </Dropdown.Toggle>

                  <Dropdown.Menu>
                    <Dropdown.ItemText>
                      <div className="text-muted small">Signed in as</div>
                      <div className="fw-bold">{user.email}</div>
                      <div className="text-muted small text-capitalize">{user.role}</div>
                    </Dropdown.ItemText>
                    <Dropdown.Divider />
                    <Dropdown.Item as={Link} to="/app/profile">
                      <i className="fas fa-user me-2"></i>
                      Profile
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to={ROUTES.ORGANIZATIONS}>
                      <i className="fas fa-building me-2"></i>
                      Organizations
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    {user.role === USER_ROLES.ADMIN && (
                      <>
                        <Dropdown.Item as={Link} to={ROUTES.ADMIN}>
                          <i className="fas fa-cog me-2"></i>
                          Admin Panel
                        </Dropdown.Item>
                        <Dropdown.Divider />
                      </>
                    )}
                    <Dropdown.Item onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i>
                      Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={Link} to={ROUTES.LOGIN}>
                <i className="fas fa-sign-in-alt me-1"></i>
                Login
              </Nav.Link>
              <Nav.Link as={Link} to={ROUTES.REGISTER}>
                <i className="fas fa-user-plus me-1"></i>
                Register
              </Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
        </Container>
      </Navbar>
    );
};