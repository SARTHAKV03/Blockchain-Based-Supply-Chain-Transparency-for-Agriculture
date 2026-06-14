import React, { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ToastContainer } from 'react-toastify';

import { store, persistor } from './store';
import { AppRoutes } from './components/routing/AppRoutes';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { configService } from './services/config';
import { seedMockData, clearMockData } from './utils/seedMockData';
import { authAPI } from './services/api';
import { clearAuth } from './store/slices/authSlice';

// Import CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
  useEffect(() => {
    // Validate configuration on app start
    const validation = configService.validate();
    if (!validation.isValid) {
      console.warn('Configuration validation errors:', validation.errors);
    }

    // Wait a bit for redux-persist to rehydrate, then sync and validate token
    const syncTimer = setTimeout(async () => {
      const state = store.getState();
      const { token, isAuthenticated } = state.auth;
      
      console.log('🔍 Checking token synchronization...');
      console.log('   isAuthenticated:', isAuthenticated);
      console.log('   token in Redux:', token ? 'Yes' : 'No');
      console.log('   token in localStorage:', localStorage.getItem('token') ? 'Yes' : 'No');
      console.log('   token in sessionStorage:', sessionStorage.getItem('token') ? 'Yes' : 'No');
      
      // If authenticated and token exists in Redux but not in storage, restore it
      if (isAuthenticated && token) {
        const storageToken = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!storageToken) {
          console.log('🔄 Token found in Redux but not in storage - restoring...');
          localStorage.setItem('token', token);
          console.log('✅ Token synchronized to localStorage');
        } else {
          console.log('✅ Token already synchronized');
        }
        
        // Validate token with backend
        console.log('🔐 Validating token with backend...');
        try {
          await authAPI.verifyToken();
          console.log('✅ Token is valid!');
        } catch (error: any) {
          console.error('❌ Token validation failed:', error.response?.data?.message || error.message);
          console.log('🔄 Clearing invalid auth state - please login again');
          // Clear auth state and tokens
          store.dispatch(clearAuth());
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          // Redirect to login if not already there
          if (window.location.pathname !== '/login' && !window.location.pathname.startsWith('/app')) {
            window.location.href = '/login';
          }
        }
      }
    }, 100); // Give redux-persist time to rehydrate

    // Log app summary in development
    if (configService.isDevelopment()) {
      console.log('AgriChain App Configuration:', configService.getSummary());
      
      // Check if mock data exists, if not seed it
      const existingProducts = localStorage.getItem('products');
      if (!existingProducts || JSON.parse(existingProducts).length === 0) {
        console.log('📦 No products found, seeding mock data...');
        seedMockData();
        console.log('💡 Tip: Use seedMockData() to regenerate or clearMockData() to clear');
      } else {
        console.log('💡 Mock data utilities available:');
        console.log('   - seedMockData() - Regenerate test data');
        console.log('   - clearMockData() - Clear all test data');
      }
    }

    // Cleanup timer on unmount
    return () => clearTimeout(syncTimer);
  }, []);

  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate loading={<LoadingSpinner />} persistor={persistor}>
          <Router>
            <div className="App">
              <AppRoutes />
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
              />
            </div>
          </Router>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
