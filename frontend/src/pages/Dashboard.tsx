import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Alert } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState, AppDispatch } from '../store';
import { UserRole } from '../types';
import { StatsCard } from '../components/ui/cards/StatsCard';
import { Card } from '../components/ui/cards/Card';
import { Button } from '../components/ui/buttons/Button';
import { Badge } from '../components/ui/Badge';
import { fetchOrders } from '../store/slices/orderSlice';
import { fetchProducts } from '../store/slices/productSlice';
import { fetchHarvests } from '../store/slices/harvestSlice';
import { dashboardSelectors } from '../store/selectors/dashboardSelectors';
import ProductBatchManager from '../components/shipments/ProductBatchManager';
import ReadyToShipManager from '../components/shipments/ReadyToShipManager';
import BatchHistory from '../components/shipments/BatchHistory';
import { batchService, ProductBatch } from '../services/batchService';
import { toast } from 'react-toastify';
import '../styles/recentOrders.css';

interface DashboardStats {
  totalProducts: number;
  activeShipments: number;
  totalRevenue: number;
  customerCount: number;
  // Producer-specific additional metrics
  harvestYield?: number;
  qualityScore?: number;
}

interface RecentActivity {
  id: string;
  type: 'product' | 'shipment' | 'sale' | 'quality';
  title: string;
  description: string;
  timestamp: Date;
  status: 'success' | 'warning' | 'info' | 'danger';
}

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Redux selectors for real data
  const dashboardMetrics = useSelector(dashboardSelectors.selectDashboardMetrics);
  const recentOrders = useSelector(dashboardSelectors.selectRecentOrders);
  const ordersLoading = useSelector((state: RootState) => state.orders.isLoading);
  const productsLoading = useSelector((state: RootState) => state.products.isLoading);
  const { products } = useSelector((state: RootState) => state.products);
  const { harvests } = useSelector((state: RootState) => state.harvests);
  
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    activeShipments: 0,
    totalRevenue: 0,
    customerCount: 0
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  // Shipment workflow modals
  const [showBatchManager, setShowBatchManager] = useState(false);
  const [showReadyToShipManager, setShowReadyToShipManager] = useState(false);
  const [showBatchHistory, setShowBatchHistory] = useState(false);
  const [batchStats, setBatchStats] = useState({
    eligibleProducts: 0,
    registeredBatches: 0,
    readyForShipment: 0
  });
  const [batchHistory, setBatchHistory] = useState<ProductBatch[]>([]);

  // Load batch statistics
  const loadBatchStatistics = async () => {
    try {
      const stats = batchService.getBatchStatistics();
      // Pass products AND harvests from Redux store to ensure latest data is used
      const eligibleProducts = await batchService.getEligibleProducts(products, harvests);
      const allBatches = batchService.getAllBatches();
      
      setBatchStats({
        eligibleProducts: eligibleProducts.length,
        registeredBatches: stats.registeredBatches,
        readyForShipment: stats.readyForShipment
      });
      
      // Load batch history (all batches sorted by creation date)
      setBatchHistory(allBatches.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (error) {
      console.error('Error loading batch statistics:', error);
    }
  };

  // Fetch real data from Redux
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch orders, products, and harvests data
        await Promise.all([
          dispatch(fetchOrders({})),
          dispatch(fetchProducts({})),
          dispatch(fetchHarvests({}))
        ]);
        
        // Load batch statistics for producer
        if (user?.role === UserRole.PRODUCER) {
          await loadBatchStatistics();
        }
        
        // Mock activities for other roles (will be implemented later)
        const mockActivities = getRoleBasedActivities(user?.role || UserRole.PRODUCER);
        setRecentActivities(mockActivities);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [dispatch, user?.role]);

  // Listen for batch updates
  useEffect(() => {
    const handleBatchesUpdated = () => {
      if (user?.role === UserRole.PRODUCER) {
        loadBatchStatistics();
      }
    };

    window.addEventListener('batchesUpdated', handleBatchesUpdated);
    return () => window.removeEventListener('batchesUpdated', handleBatchesUpdated);
  }, [user?.role]);

  // Reload batch statistics when products or harvests change
  useEffect(() => {
    if (user?.role === UserRole.PRODUCER && products.length > 0 && harvests.length > 0 && !loading) {
      loadBatchStatistics();
    }
  }, [products, harvests, user?.role]);

  // Callback functions for shipment workflow
  const handleBatchCreated = (batch: ProductBatch) => {
    toast.success(`Batch ${batch.batchNumber} created successfully!`);
    loadBatchStatistics(); // Refresh stats
  };

  const handleBatchMarkedReady = (batch: ProductBatch) => {
    toast.success(`Batch ${batch.batchNumber} is now ready for shipment!`);
    loadBatchStatistics(); // Refresh stats
  };

  const handleOpenBatchManager = () => {
    setShowBatchManager(true);
  };

  const handleOpenReadyToShipManager = () => {
    setShowReadyToShipManager(true);
  };

  const handleOpenBatchHistory = () => {
    setShowBatchHistory(true);
  };

  // Update stats when Redux data changes
  useEffect(() => {
    if (user?.role === UserRole.PRODUCER) {
      // Use real Redux data for Producer dashboard
      const roleBasedStats = getRoleBasedStats(user.role);
      setStats({
        ...roleBasedStats,
        totalProducts: dashboardMetrics.myProducts,
        totalRevenue: dashboardMetrics.totalRevenue,
        activeShipments: dashboardMetrics.inTransit + dashboardMetrics.pendingShip,
      });
    } else {
      // Use mock data for other roles
      const mockStats = getRoleBasedStats(user?.role || UserRole.PRODUCER);
      setStats(mockStats);
    }
  }, [user?.role, dashboardMetrics]);

  const getRoleBasedStats = (role: UserRole): DashboardStats => {
    switch (role) {
      case UserRole.PRODUCER:
        return {
          totalProducts: 156,        // Products Registered
          activeShipments: 23,       // Active Batches
          totalRevenue: 45678,       // Revenue Generated
          customerCount: 12,         // Distributors Connected
          harvestYield: 2.8,         // Harvest Yield in tons
          qualityScore: 8.7          // Quality Score out of 10
        };
      case UserRole.DISTRIBUTOR:
        return {
          totalProducts: 1250,
          activeShipments: 89,
          totalRevenue: 234567,
          customerCount: 45
        };
      case UserRole.RETAILER:
        return {
          totalProducts: 890,
          activeShipments: 34,
          totalRevenue: 123456,
          customerCount: 234
        };
      case UserRole.CONSUMER:
        return {
          totalProducts: 67,
          activeShipments: 5,
          totalRevenue: 2340,
          customerCount: 0
        };
      default:
        return {
          totalProducts: 0,
          activeShipments: 0,
          totalRevenue: 0,
          customerCount: 0
        };
    }
  };

  const getRoleBasedActivities = (role: UserRole): RecentActivity[] => {
    switch (role) {
      case UserRole.PRODUCER:
        return [
          {
            id: '1',
            type: 'product',
            title: 'New Batch Registered',
            description: 'Organic Tomatoes batch #TOM-2024-156 registered on blockchain',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            status: 'success'
          },
          {
            id: '2',
            type: 'quality',
            title: 'Quality Inspection Passed',
            description: 'Batch #CAR-2024-089 passed quality inspection (Grade A)',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
            status: 'success'
          },
          {
            id: '3',
            type: 'shipment',
            title: 'Shipment Dispatched',
            description: 'Shipment #SHP-001 dispatched to Fresh Foods Distributor',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
            status: 'info'
          },
          {
            id: '4',
            type: 'quality',
            title: 'Weather Alert',
            description: 'Heavy rain expected. Consider greenhouse protection',
            timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
            status: 'warning'
          }
        ];
      default:
        const baseActivities: RecentActivity[] = [
          {
            id: '1',
            type: 'product',
            title: 'New Product Added',
            description: 'Organic Tomatoes batch #TOM-2024-001',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            status: 'success'
          },
          {
            id: '2',
            type: 'shipment',
            title: 'Shipment Departed',
            description: 'Shipment #SHP-001 departed from warehouse',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
            status: 'info'
          },
          {
            id: '3',
            type: 'quality',
            title: 'Quality Check Failed',
            description: 'Batch #APP-2024-003 failed quality inspection',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
            status: 'warning'
          },
          {
            id: '4',
            type: 'sale',
            title: 'Sale Completed',
            description: 'Customer purchased Organic Carrots',
            timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
            status: 'success'
          }
        ];
        return baseActivities.slice(0, role === UserRole.CONSUMER ? 2 : 4);
    }
  };

  const getStatsConfig = (role: UserRole) => {

    switch (role) {
      case UserRole.PRODUCER:
        return [
          {
            title: '🌾 My Products',
            value: dashboardMetrics.myProducts.toString(),
            icon: 'seedling',
            color: 'success'
          },
          {
            title: '📦 Ready to Ship',
            value: dashboardMetrics.readyToShip.toString(),
            icon: 'box',
            color: 'info'
          },
          {
            title: '💰 This Month Income',
            value: `₹${dashboardMetrics.thisMonthIncome.toLocaleString()}`,
            icon: 'rupee-sign',
            color: 'primary'
          },
          {
            title: '⭐ Quality Rating',
            value: `${dashboardMetrics.qualityRating}/5`,
            icon: 'star',
            color: 'warning'
          }
        ];
      case UserRole.DISTRIBUTOR:
        return [
          {
            title: 'Inventory Items',
            value: stats.totalProducts.toString(),
            icon: 'package',
            color: 'primary'
          },
          {
            title: 'Active Routes',
            value: stats.activeShipments.toString(),
            icon: 'truck',
            color: 'info'
          },
          {
            title: 'Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            icon: 'trending-up',
            color: 'success'
          },
          {
            title: 'Retail Partners',
            value: stats.customerCount.toString(),
            icon: 'store',
            color: 'warning'
          }
        ];
      case UserRole.RETAILER:
        return [
          {
            title: 'Store Inventory',
            value: stats.totalProducts.toString(),
            icon: 'box',
            color: 'primary'
          },
          {
            title: 'Pending Orders',
            value: stats.activeShipments.toString(),
            icon: 'shopping-cart',
            color: 'info'
          },
          {
            title: 'Sales Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            icon: 'trending-up',
            color: 'success'
          },
          {
            title: 'Customers',
            value: stats.customerCount.toString(),
            icon: 'users',
            color: 'warning'
          }
        ];
      case UserRole.CONSUMER:
        return [
          {
            title: 'Products Tracked',
            value: stats.totalProducts.toString(),
            icon: 'eye',
            color: 'primary'
          },
          {
            title: 'Active Orders',
            value: stats.activeShipments.toString(),
            icon: 'shopping-cart',
            color: 'info'
          },
          {
            title: 'Total Spent',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            icon: 'trending-up',
            color: 'success'
          },
          {
            title: 'QR Scans',
            value: '23',
            icon: 'qr-code',
            color: 'warning'
          }
        ];
      default:
        return [];
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  const getActivityIcon = (type: RecentActivity['type']): string => {
    switch (type) {
      case 'product': return 'box';
      case 'shipment': return 'truck';
      case 'sale': return 'shopping-cart';
      case 'quality': return 'alert-triangle';
      default: return 'box';
    }
  };

  const userDisplayName = user?.profile?.firstName ? 
    `${user.profile.firstName} ${user.profile.lastName}` : 
    user?.email || 'User';

  const getRoleDisplayName = (role?: UserRole): string => {
    switch (role) {
      case UserRole.PRODUCER: return 'Producer';
      case UserRole.DISTRIBUTOR: return 'Distributor';
      case UserRole.RETAILER: return 'Retailer';
      case UserRole.CONSUMER: return 'Consumer';
      case UserRole.PROCESSOR: return 'Processor';
      case UserRole.ADMIN: return 'Admin';
      default: return 'User';
    }
  };

  const roleDisplayName = getRoleDisplayName(user?.role);

  return (
    <Container fluid className="py-4">
      {/* Welcome Section */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-2">🌱 Welcome back, {userDisplayName}!</h2>
              <p className="text-muted mb-0">
                {user?.role === UserRole.PRODUCER ? 
                  "Here's your farm summary for today - November 4, 2025" :
                  `Here's what's happening with your ${user?.role} dashboard today.`
                }
              </p>
            </div>
            <Badge variant="success" className="px-3 py-2 fs-6">
              <i className="fas fa-seedling me-1"></i>
              {roleDisplayName}
            </Badge>
          </div>
        </Col>
      </Row>

      {/* Statistics Cards */}
      <Row className="mb-4">
        {getStatsConfig(user?.role || UserRole.PRODUCER).map((stat, index) => (
          <Col lg={3} md={6} className="mb-3" key={index}>
            <StatsCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              loading={loading}
            />
          </Col>
        ))}
      </Row>

      {/* Simplified Producer Dashboard */}
      {user?.role === UserRole.PRODUCER ? (
        <>
          {/* Orders & Supply Chain Status */}
          <Row className="mb-4">
            {/* Recent Orders - Enhanced */}
            <Col md={6} className="mb-4">
              <Card className="h-100 border-0 shadow-lg recent-orders-card">
                <div 
                  className="card-header text-white border-0" 
                  style={{
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%)',
                    borderRadius: '0.375rem 0.375rem 0 0'
                  }}
                >
                  <div className="d-flex align-items-center">
                    <i className="fas fa-shopping-cart me-3" style={{fontSize: '18px'}}></i>
                    <div>
                      <h6 className="mb-0 fw-bold">Recent Orders</h6>
                      <small className="opacity-75">Active customer orders</small>
                    </div>
                  </div>
                </div>
                <div 
                  className={`card-body p-0 ${recentOrders.length > 3 ? 'recent-orders-scroll' : ''}`}
                >
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order, index) => {
                      const isLastItem = index === recentOrders.length - 1;
                      const getStatusBadge = (status: string): { variant: 'success' | 'warning' | 'info' | 'danger' | 'light' | 'dark' | 'primary' | 'secondary'; icon: string; text: string } => {
                        switch (status) {
                          case 'processing': return { variant: 'warning', icon: 'clock', text: 'Processing' };
                          case 'ready_to_ship': return { variant: 'success', icon: 'check', text: 'Ready to Ship' };
                          case 'shipped': return { variant: 'info', icon: 'truck', text: 'Shipped' };
                          case 'in_transit': return { variant: 'info', icon: 'truck', text: 'In Transit' };
                          case 'delivered': return { variant: 'success', icon: 'check-circle', text: 'Delivered' };
                          default: return { variant: 'secondary', icon: 'clock', text: 'Pending' };
                        }
                      };
                      
                      const statusBadge = getStatusBadge(order.status);
                      const getTimeAgo = (dateString: string) => {
                        const now = new Date();
                        const orderDate = new Date(dateString);
                        const diffTime = Math.abs(now.getTime() - orderDate.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        
                        if (diffDays === 1) return 'Today';
                        if (diffDays === 2) return 'Yesterday';
                        return `${diffDays - 1} days ago`;
                      };
                      
                      return (
                        <div key={order.id} className={`p-3 order-item ${!isLastItem ? 'border-bottom' : ''}`}>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex align-items-center">
                              <div 
                                className={`bg-${statusBadge.variant} rounded-circle p-2 me-3`} 
                                style={{width: '40px', height: '40px'}}
                              >
                                <i className={`fas fa-${statusBadge.icon} text-white`} style={{fontSize: '16px'}}></i>
                              </div>
                              <div>
                                <h6 className="mb-1 fw-bold">{order.customerCompany}</h6>
                                <small className="text-muted">{order.orderNumber}</small>
                              </div>
                            </div>
                            <div className="text-end">
                              <div className="text-success fw-bold fs-5">₹{order.totalAmount.toLocaleString()}</div>
                              <small className="text-muted">{getTimeAgo(order.orderDate)}</small>
                            </div>
                          </div>
                          <div className="d-flex justify-content-between align-items-center">
                            <Badge variant={statusBadge.variant} className="px-3 py-1">
                              <i className={`fas fa-${statusBadge.icon} me-1`}></i>{statusBadge.text}
                            </Badge>
                            <Button 
                              variant={`outline-${statusBadge.variant}`} 
                              size="sm"
                              onClick={() => console.log('View order:', order.id)}
                            >
                              <i className="fas fa-eye me-1"></i>View Details
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-4 text-center text-muted">
                      <i className="fas fa-inbox fa-2x mb-2"></i>
                      <p>No recent orders</p>
                    </div>
                  )}
                  

                </div>
              </Card>
            </Col>

            {/* Supply Chain Status */}
            <Col md={6} className="mb-4">
              <Card className="h-100 border-0 shadow-sm">
                <div className="card-header bg-gradient text-white border-0" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                  <h6 className="mb-0 fw-bold">
                    <i className="bi bi-truck me-2"></i>
                    Supply Chain Status
                  </h6>
                </div>
                <div className="card-body p-4">
                  <Row className="g-3 mb-4">
                    <Col xs={6}>
                      <div className="text-center p-3 rounded" style={{background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)', color: 'white'}}>
                        <div className="fw-bold fs-3 mb-1">{dashboardMetrics.inTransit}</div>
                        <small className="opacity-75">In Transit</small>
                      </div>
                    </Col>
                    <Col xs={6}>
                      <div className="text-center p-3 rounded" style={{background: 'linear-gradient(135deg, #00b894 0%, #00a085 100%)', color: 'white'}}>
                        <div className="fw-bold fs-3 mb-1">{dashboardMetrics.delivered}</div>
                        <small className="opacity-75">Delivered</small>
                      </div>
                    </Col>
                  </Row>
                  
                  <Row className="g-3 mb-4">
                    <Col xs={6}>
                      <div className="text-center p-3 rounded" style={{background: 'linear-gradient(135deg, #fdcb6e 0%, #f39c12 100%)', color: 'white'}}>
                        <div className="fw-bold fs-3 mb-1">{dashboardMetrics.pendingShip}</div>
                        <small className="opacity-75">Pending Ship</small>
                      </div>
                    </Col>
                    <Col xs={6}>
                      <div className="text-center p-3 rounded" style={{background: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)', color: 'white'}}>
                        <div className="fw-bold fs-3 mb-1">{dashboardMetrics.totalOrders}</div>
                        <small className="opacity-75">Total Orders</small>
                      </div>
                    </Col>
                  </Row>

                  <div className="border-top pt-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted fw-semibold">
                        <i className="bi bi-graph-up me-1"></i>
                        Success Rate
                      </span>
                      <Badge bg="success" className="fs-6">{dashboardMetrics.deliverySuccessRate}%</Badge>
                    </div>
                    <div className="progress mb-3" style={{height: '10px', borderRadius: '10px'}}>
                      <div 
                        className="progress-bar" 
                        style={{
                          width: `${dashboardMetrics.deliverySuccessRate}%`,
                          background: 'linear-gradient(90deg, #00b894 0%, #00a085 100%)',
                          borderRadius: '10px'
                        }}
                      ></div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted fw-semibold">
                        <i className="bi bi-clock me-1"></i>
                        Avg. Delivery
                      </span>
                      <Badge bg="info" className="fs-6">{dashboardMetrics.averageDeliveryTime} days</Badge>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Quick Actions - Big Buttons */}
          <Row className="mb-4">
            <Col>
              <Card className="border-0 shadow-sm">
                <div className="card-header">
                  <h5 className="card-title mb-0">⚡ Quick Actions</h5>
                </div>
                <div className="card-body">
                  <Row className="g-3">
                  <Col md={3} sm={6}>
                    <Button
                      variant="success"
                      size="lg"
                      className="w-100 p-4 text-center d-flex flex-column align-items-center"
                      style={{minHeight: '120px'}}
                      onClick={handleOpenBatchManager}
                    >
                      <i className="fas fa-plus-circle mb-2" style={{fontSize: '32px'}}></i>
                      <div className="fw-bold">Add Product Batch</div>
                      <small className="opacity-75 mt-1">
                        {batchStats.eligibleProducts} eligible products
                      </small>
                    </Button>
                  </Col>
                  <Col md={3} sm={6}>
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-100 p-4 text-center d-flex flex-column align-items-center"
                      style={{minHeight: '120px'}}
                      onClick={handleOpenReadyToShipManager}
                    >
                      <i className="fas fa-check-circle mb-2" style={{fontSize: '32px'}}></i>
                      <div className="fw-bold">Mark Ready to Ship</div>
                      <small className="opacity-75 mt-1">
                        {batchStats.registeredBatches} batches registered
                      </small>
                    </Button>
                  </Col>
                  <Col md={3} sm={6}>
                    <Button
                      variant="info"
                      size="lg"
                      className="w-100 p-4 text-center d-flex flex-column align-items-center"
                      style={{minHeight: '120px'}}
                      onClick={() => navigate('/app/shipments')}
                    >
                      <i className="fas fa-truck mb-2" style={{fontSize: '32px'}}></i>
                      <div className="fw-bold">View Shipments</div>
                      <small className="opacity-75 mt-1">
                        {batchStats.readyForShipment} ready to ship
                      </small>
                    </Button>
                  </Col>
                  <Col md={3} sm={6}>
                    <Button
                      variant="secondary"
                      size="lg"
                      className="w-100 p-4 text-center d-flex flex-column align-items-center"
                      style={{minHeight: '120px'}}
                      onClick={handleOpenBatchHistory}
                    >
                      <i className="fas fa-history mb-2" style={{fontSize: '32px'}}></i>
                      <div className="fw-bold">Batch History</div>
                      <small className="opacity-75 mt-1">
                        {batchHistory.length} total batches
                      </small>
                    </Button>
                  </Col>
                </Row>
                </div>
              </Card>
            </Col>
          </Row>
        </>
      ) : (
        <>
          {/* Generic dashboard for other roles */}
          <Row>
            {/* Recent Activities for other roles */}
            <Col lg={8} className="mb-4">
              <Card className="h-100">
                <div className="card-header">
                  <h5 className="card-title mb-0">Recent Activities</h5>
                </div>
                <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : recentActivities.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="list-group-item border-0 px-0">
                        <div className="d-flex align-items-start">
                          <div className="me-3 mt-1">
                            <i className={`fas fa-${getActivityIcon(activity.type)} text-${activity.status}`}></i>
                          </div>
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <h6 className="mb-1">{activity.title}</h6>
                                <p className="mb-1 text-muted small">{activity.description}</p>
                              </div>
                              <small className="text-muted">{formatTimeAgo(activity.timestamp)}</small>
                            </div>
                            <Badge variant={activity.status} size="sm">
                              {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert variant="info" className="text-center">
                    <i className="fas fa-box mb-2" style={{fontSize: '24px'}}></i>
                    <p className="mb-0">No recent activities to display.</p>
                  </Alert>
                )}
                </div>
              </Card>
            </Col>

            {/* Quick Actions for other roles */}
            <Col lg={4} className="mb-4">
              <Card className="h-100">
                <div className="card-header">
                  <h5 className="card-title mb-0">Quick Actions</h5>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    className="d-flex align-items-center justify-content-start text-start p-3"
                  >
                    <i className="fas fa-plus me-3" style={{fontSize: '20px'}}></i>
                    <div>
                      <div className="fw-semibold">Add New Product</div>
                      <small className="opacity-75">Register a new agricultural product</small>
                    </div>
                  </Button>

                  <Button
                    variant="info"
                    size="sm"
                    className="d-flex align-items-center justify-content-start text-start p-3"
                  >
                    <i className="fas fa-truck me-3" style={{fontSize: '20px'}}></i>
                    <div>
                      <div className="fw-semibold">Track Shipments</div>
                      <small className="opacity-75">Monitor your product shipments</small>
                    </div>
                  </Button>

                  <Button
                    variant="success"
                    size="sm"
                    className="d-flex align-items-center justify-content-start text-start p-3"
                  >
                    <i className="fas fa-leaf me-3" style={{fontSize: '20px'}}></i>
                    <div>
                      <div className="fw-semibold">Quality Report</div>
                      <small className="opacity-75">Submit quality inspection report</small>
                    </div>
                  </Button>

                  <Button
                    variant="warning"
                    size="sm"
                    className="d-flex align-items-center justify-content-start text-start p-3"
                  >
                    <i className="fas fa-qrcode me-3" style={{fontSize: '20px'}}></i>
                    <div>
                      <div className="fw-semibold">Generate QR Code</div>
                      <small className="opacity-75">Create QR codes for products</small>
                    </div>
                  </Button>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Shipment Workflow Modals */}
      <ProductBatchManager 
        show={showBatchManager}
        onHide={() => setShowBatchManager(false)}
        onBatchCreated={handleBatchCreated}
      />
      
      <ReadyToShipManager
        show={showReadyToShipManager}
        onHide={() => setShowReadyToShipManager(false)}
        onBatchMarkedReady={handleBatchMarkedReady}
      />

      <BatchHistory
        show={showBatchHistory}
        onHide={() => setShowBatchHistory(false)}
        batches={batchHistory}
      />
    </Container>
  );
};

export default Dashboard;