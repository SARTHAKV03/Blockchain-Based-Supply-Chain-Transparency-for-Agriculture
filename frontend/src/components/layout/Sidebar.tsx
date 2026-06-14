import React from 'react';
import { Nav, Offcanvas } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { UserRole } from '../../types';
// Role-based sidebar navigation

interface SidebarProps {
  show: boolean;
  onHide: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ show, onHide }) => {
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  const isActive = (path: string): boolean => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // Role-specific navigation items
  const getRoleBasedNavItems = (role: UserRole) => {
    switch (role) {
      case UserRole.PRODUCER:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
          {
            title: 'My Products',
            icon: 'fas fa-seedling',
            path: '/app/products',
          },
          {
            title: 'Harvest & Production',
            icon: 'fas fa-leaf',
            path: '/app/harvest',
          },
          {
            title: 'Quality Control',
            icon: 'fas fa-check-circle',
            path: '/app/quality-control',
          },
          {
            title: 'Shipments',
            icon: 'fas fa-truck',
            path: '/app/shipments',
          },
          {
            title: 'QR Generator',
            icon: 'fas fa-qrcode',
            path: '/app/qr-generator',
          },
          {
            title: 'Farm Analytics',
            icon: 'fas fa-chart-line',
            path: '/app/analytics',
          },
        ];

      case UserRole.DISTRIBUTOR:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
          {
            title: 'Inventory',
            icon: 'fas fa-warehouse',
            path: '/app/inventory',
          },
          {
            title: 'Suppliers',
            icon: 'fas fa-users',
            path: '/app/suppliers',
          },
          {
            title: 'Distribution Routes',
            icon: 'fas fa-route',
            path: '/app/routes',
          },
          {
            title: 'Logistics',
            icon: 'fas fa-truck',
            path: '/app/logistics',
          },
          {
            title: 'Order Management',
            icon: 'fas fa-clipboard-list',
            path: '/app/orders',
          },
          {
            title: 'Distribution Analytics',
            icon: 'fas fa-chart-bar',
            path: '/app/analytics',
          },
        ];

      case UserRole.RETAILER:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
          {
            title: 'Store Inventory',
            icon: 'fas fa-store',
            path: '/app/inventory',
          },
          {
            title: 'Product Catalog',
            icon: 'fas fa-box',
            path: '/app/products',
          },
          {
            title: 'Customer Orders',
            icon: 'fas fa-shopping-cart',
            path: '/app/customer-orders',
          },
          {
            title: 'Point of Sale',
            icon: 'fas fa-cash-register',
            path: '/app/pos',
          },
          {
            title: 'QR Scanner',
            icon: 'fas fa-qrcode',
            path: '/app/qr-scanner',
          },
          {
            title: 'Sales Analytics',
            icon: 'fas fa-chart-pie',
            path: '/app/analytics',
          },
        ];

      case UserRole.CONSUMER:
        return [
          {
            title: 'Browse Products',
            icon: 'fas fa-shop',
            path: '/app/marketplace',
          },
          {
            title: 'Product Scanner',
            icon: 'fas fa-qrcode',
            path: '/app/qr-scanner',
          },
          {
            title: 'Purchase History',
            icon: 'fas fa-history',
            path: '/app/my-orders',
          },
          {
            title: 'Favorite Products',
            icon: 'fas fa-heart',
            path: '/app/favorites',
          },
          {
            title: 'Health & Nutrition',
            icon: 'fas fa-apple-alt',
            path: '/app/health-nutrition',
          },
        ];

      case UserRole.PROCESSOR:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
          {
            title: 'Raw Materials',
            icon: 'fas fa-industry',
            path: '/app/raw-materials',
          },
          {
            title: 'Processing Batches',
            icon: 'fas fa-cogs',
            path: '/app/processing',
          },
          {
            title: 'Quality Assurance',
            icon: 'fas fa-microscope',
            path: '/app/quality-assurance',
          },
          {
            title: 'Finished Products',
            icon: 'fas fa-box-open',
            path: '/app/finished-products',
          },
          {
            title: 'Supply Chain',
            icon: 'fas fa-link',
            path: '/app/supply-chain',
          },
          {
            title: 'Processing Analytics',
            icon: 'fas fa-chart-area',
            path: '/app/analytics',
          },
        ];

      case UserRole.ADMIN:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
          {
            title: 'User Management',
            icon: 'fas fa-users-cog',
            path: '/app/users',
          },
          {
            title: 'Organizations',
            icon: 'fas fa-building',
            path: '/app/organizations',
          },
          {
            title: 'System Analytics',
            icon: 'fas fa-chart-network',
            path: '/app/system-analytics',
          },
          {
            title: 'Blockchain Monitor',
            icon: 'fas fa-cubes',
            path: '/app/blockchain',
          },
          {
            title: 'Audit Logs',
            icon: 'fas fa-file-alt',
            path: '/app/audit-logs',
          },
          {
            title: 'System Settings',
            icon: 'fas fa-cog',
            path: '/app/settings',
          },
        ];

      default:
        return [
          {
            title: 'Dashboard',
            icon: 'fas fa-tachometer-alt',
            path: '/app/dashboard',
          },
        ];
    }
  };

  const sidebarItems = getRoleBasedNavItems(user?.role || UserRole.CONSUMER);

  // Role-specific quick actions
  const getRoleBasedQuickActions = (role: UserRole) => {
    switch (role) {
      case UserRole.PRODUCER:
        return [
          {
            title: 'Add Product',
            icon: 'fas fa-plus',
            path: '/app/products/create',
            variant: 'success',
          },
          {
            title: 'Generate QR',
            icon: 'fas fa-qrcode',
            path: '/app/qr-generator',
            variant: 'warning',
          },
        ];
      
      case UserRole.DISTRIBUTOR:
        return [
          {
            title: 'Create Shipment',
            icon: 'fas fa-truck',
            path: '/app/shipments/create',
            variant: 'primary',
          },
          {
            title: 'Add Supplier',
            icon: 'fas fa-user-plus',
            path: '/app/suppliers/create',
            variant: 'info',
          },
        ];
      
      case UserRole.RETAILER:
        return [
          {
            title: 'Add to Inventory',
            icon: 'fas fa-box',
            path: '/app/inventory/add',
            variant: 'success',
          },
          {
            title: 'New Sale',
            icon: 'fas fa-cash-register',
            path: '/app/pos',
            variant: 'primary',
          },
        ];
      
      case UserRole.CONSUMER:
        return [
          {
            title: 'Browse Products',
            icon: 'fas fa-shop',
            path: '/app/marketplace',
            variant: 'success',
          },
          {
            title: 'Scan Product',
            icon: 'fas fa-qrcode',
            path: '/app/qr-scanner',
            variant: 'primary',
          },
          {
            title: 'View Cart',
            icon: 'fas fa-shopping-cart',
            path: '/app/cart',
            variant: 'info',
          },
        ];
      
      default:
        return [];
    }
  };

  const quickActions = getRoleBasedQuickActions(user?.role || UserRole.CONSUMER);

  return (
    <Offcanvas show={show} onHide={onHide} placement="start" className="sidebar-offcanvas">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>
          <i className="fas fa-leaf me-2 text-primary"></i>
          AgriChain Menu
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="p-0">
        <div className="sidebar-content">
          {/* User Info */}
          <div className="sidebar-section p-3 bg-light border-bottom">
            <div className="d-flex align-items-center">
              <div className="avatar-circle bg-primary text-white me-3">
                <i className="fas fa-user"></i>
              </div>
              <div>
                <div className="fw-bold small">{user?.profile?.firstName || 'User'}</div>
                <div className="text-muted small text-capitalize">{user?.role}</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="sidebar-section">
            <Nav className="flex-column">
              {sidebarItems.map((item) => (
                <Nav.Link
                  key={item.path}
                  as={Link}
                  to={item.path}
                  className={`sidebar-nav-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={onHide}
                >
                  <i className={`${item.icon} me-2`}></i>
                  {item.title}
                </Nav.Link>
              ))}
            </Nav>
          </div>

          {/* Quick Actions */}
          {quickActions.length > 0 && (
            <div className="sidebar-section">
              <div className="px-3 py-2">
                <div className="small text-muted fw-bold mb-2">QUICK ACTIONS</div>
                <div className="d-grid gap-2">
                  {quickActions.map((action) => (
                    <Link
                      key={action.path}
                      to={action.path}
                      className={`btn btn-${action.variant} btn-sm`}
                      onClick={onHide}
                    >
                      <i className={`${action.icon} me-2`}></i>
                      {action.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="sidebar-section mt-auto p-3 border-top">
            <div className="text-center">
              <div className="small text-muted">AgriChain v1.0.0</div>
              <div className="small text-muted">Blockchain Supply Chain</div>
            </div>
          </div>
        </div>
      </Offcanvas.Body>

      <style>{`
        .sidebar-offcanvas {
          width: 280px;
        }
        
        .sidebar-content {
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .sidebar-nav-link {
          padding: 0.75rem 1rem;
          color: #495057;
          border: none;
          border-radius: 0;
        }
        
        .sidebar-nav-link:hover {
          background-color: #f8f9fa;
          color: #0d6efd;
        }
        
        .sidebar-nav-link.active {
          background-color: #e3f2fd;
          color: #0d6efd;
          border-right: 3px solid #0d6efd;
        }
        
        .avatar-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .sidebar-section:not(:last-child) {
          border-bottom: 1px solid #e9ecef;
        }
      `}</style>
    </Offcanvas>
  );
};