import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { ROUTES } from '../../constants';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ProtectedRoute } from './ProtectedRoute';
import { MainLayout } from '../layout';

// Lazy load components for code splitting
const Dashboard = React.lazy(() => import('../../pages/Dashboard'));
const Products = React.lazy(() => import('../../pages/Products'));
const ProductDetail = React.lazy(() => import('../../pages/ProductDetail'));
const ProductForm = React.lazy(() => import('../../pages/ProductForm'));
const HarvestProduction = React.lazy(() => import('../../pages/HarvestProduction'));
const HarvestForm = React.lazy(() => import('../../pages/HarvestForm'));
const HarvestDetails = React.lazy(() => import('../../pages/HarvestDetails'));
const HarvestConverter = React.lazy(() => import('../../pages/HarvestConverter'));
const SupplyChain = React.lazy(() => import('../../pages/SupplyChain'));
const Shipments = React.lazy(() => import('../../pages/Shipments'));
const QRScanner = React.lazy(() => import('../../pages/QRScanner'));
const Analytics = React.lazy(() => import('../../pages/Analytics'));
const Profile = React.lazy(() => import('../../pages/Profile'));
const Organizations = React.lazy(() => import('../../pages/Organizations'));
const Login = React.lazy(() => import('../../pages/Login'));
const Register = React.lazy(() => import('../../pages/Register'));
const ForgotPassword = React.lazy(() => import('../../pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('../../pages/ResetPassword'));
const NotFound = React.lazy(() => import('../../pages/NotFound'));
const LandingPage = React.lazy(() => import('../../pages/LandingPage'));
const ProductVerification = React.lazy(() => import('../../pages/ProductVerification'));
const QualityControl = React.lazy(() => import('../../pages/QualityControl'));
const ProductTraceability = React.lazy(() => import('../../pages/ProductTraceability'));

// Consumer pages
const ProductMarketplace = React.lazy(() => import('../../pages/ProductMarketplace'));
const MyOrders = React.lazy(() => import('../../pages/MyOrders'));
const OrderDetails = React.lazy(() => import('../../pages/OrderDetails'));
const ShoppingCart = React.lazy(() => import('../../pages/ShoppingCart'));
const Checkout = React.lazy(() => import('../../pages/Checkout'));
const OrderConfirmation = React.lazy(() => import('../../pages/OrderConfirmation'));
const Favorites = React.lazy(() => import('../../pages/Favorites'));
const HealthAndNutrition = React.lazy(() => import('../../pages/HealthAndNutrition'));

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen message="Loading page..." />}>
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
        <Route path={ROUTES.VERIFY_PRODUCT} element={<ProductVerification />} />
        <Route path={ROUTES.PRODUCT_STORY} element={<ProductVerification />} />
        
        {/* Traceability Routes */}
        <Route path="/trace/:productId" element={<ProductTraceability />} />

        {/* Protected Routes with Layout */}
        <Route
          path="/app/*"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Nested protected routes */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          
          {/* Product Routes */}
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="products/create" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          
          {/* Harvest & Production Routes */}
          <Route path="harvest" element={<HarvestProduction />} />
          <Route path="harvest/add" element={<HarvestForm />} />
          <Route path="harvest/:id" element={<HarvestDetails />} />
          <Route path="harvest/:id/edit" element={<HarvestForm />} />
          <Route path="harvest/:id/convert" element={<HarvestConverter />} />
          
          {/* Supply Chain Routes */}
          <Route path="supply-chain" element={<SupplyChain />} />
          <Route path="shipments" element={<Shipments />} />
          <Route path="qr-scanner" element={<QRScanner />} />
          
          {/* Quality Control Routes */}
          <Route path="quality-control" element={<QualityControl />} />
          
          {/* Consumer Routes */}
          <Route path="marketplace" element={<ProductMarketplace />} />
          <Route path="product/:productId" element={<ProductVerification />} />
          <Route path="cart" element={<ShoppingCart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-confirmation/:orderId" element={<OrderConfirmation />} />
          <Route path="my-orders" element={<MyOrders />} />
          <Route path="my-orders/:orderId" element={<OrderDetails />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="health-nutrition" element={<HealthAndNutrition />} />
          
          {/* Analytics and Organization Routes */}
          <Route path="analytics" element={<Analytics />} />
          <Route path="organizations" element={<Organizations />} />
          
          {/* Redirect /app to marketplace for consumers, dashboard for others */}
          <Route index element={<Navigate to="marketplace" replace />} />
        </Route>
        
        {/* Legacy Dashboard Route - redirect to new structure */}
        <Route
          path={ROUTES.DASHBOARD}
          element={<Navigate to="/app/dashboard" replace />}
        />
        {/* Legacy Profile Route - redirect to new structure */}
        <Route
          path={ROUTES.PROFILE}
          element={<Navigate to="/app/profile" replace />}
        />

        {/* Legacy Product Routes - redirect to new structure */}
        <Route
          path={ROUTES.PRODUCTS}
          element={<Navigate to="/app/products" replace />}
        />
        <Route
          path={ROUTES.PRODUCT_DETAIL}
          element={<Navigate to={`/app/products/${window.location.pathname.split('/').pop()}`} replace />}
        />
        <Route
          path={ROUTES.PRODUCT_CREATE}
          element={<Navigate to="/app/products/create" replace />}
        />
        <Route
          path={ROUTES.PRODUCT_EDIT}
          element={<Navigate to={`/app/products/${window.location.pathname.split('/')[2]}/edit`} replace />}
        />

        {/* Legacy Supply Chain Routes - redirect to new structure */}
        <Route
          path={ROUTES.SUPPLY_CHAIN}
          element={<Navigate to="/app/supply-chain" replace />}
        />
        <Route
          path={ROUTES.QR_SCANNER}
          element={<Navigate to="/app/qr-scanner" replace />}
        />

        {/* Legacy Analytics and Organization Routes - redirect to new structure */}
        <Route
          path={ROUTES.ANALYTICS}
          element={<Navigate to="/app/analytics" replace />}
        />
        <Route
          path={ROUTES.ORGANIZATIONS}
          element={<Navigate to="/app/organizations" replace />}
        />

        {/* Error Routes */}
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        <Route path={ROUTES.UNAUTHORIZED} element={<NotFound type="unauthorized" />} />
        <Route path={ROUTES.SERVER_ERROR} element={<NotFound type="server-error" />} />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
      </Routes>
    </Suspense>
  );
};