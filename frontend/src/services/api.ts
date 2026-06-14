import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { API_CONFIG } from '../constants';
import { IApiResponse, IApiError } from '../types';

// Create axios instance with default configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    console.log('🔍 API Interceptor - Looking for token...');
    console.log('   localStorage token:', localStorage.getItem('token') ? 'Found' : 'Not found');
    console.log('   sessionStorage token:', sessionStorage.getItem('token') ? 'Found' : 'Not found');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✓ Added Authorization header');
    } else {
      console.warn('⚠️ No token found in storage!');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle common HTTP errors
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Unauthorized or Forbidden - token invalid/expired
      console.error('❌ Authentication failed - token invalid or expired');
      console.log('🔄 Clearing auth state...');
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        console.log('↪️ Redirecting to login...');
        window.location.href = '/login';
      }
    } else if (error.response?.status && error.response.status >= 500) {
      // Server error
      console.error('Server error occurred');
    }
    
    return Promise.reject(error);
  }
);

// Generic API methods
export const apiService = {
  get: <T>(url: string, params?: any): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.get(url, { params });
  },
  
  post: <T>(url: string, data?: any): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.post(url, data);
  },
  
  put: <T>(url: string, data?: any): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.put(url, data);
  },
  
  patch: <T>(url: string, data?: any): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.patch(url, data);
  },
  
  delete: <T>(url: string): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.delete(url);
  },
  
  upload: <T>(url: string, formData: FormData): Promise<AxiosResponse<IApiResponse<T>>> => {
    return apiClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Authentication API
export const authAPI = {
  login: (credentials: { email: string; password: string }) => {
    return apiService.post('/auth/login', credentials);
  },
  
  register: (userData: any) => {
    return apiService.post('/auth/register', userData);
  },
  
  logout: () => {
    return apiService.post('/auth/logout');
  },
  
  verifyToken: () => {
    return apiService.get('/auth/verify');
  },
  
  updateProfile: (profileData: any) => {
    return apiService.put('/auth/profile', profileData);
  },
  
  forgotPassword: (email: string) => {
    return apiService.post('/auth/forgot-password', { email });
  },
  
  resetPassword: (token: string, password: string) => {
    return apiService.post('/auth/reset-password', { token, password });
  },
  
  changePassword: (currentPassword: string, newPassword: string) => {
    return apiService.put('/auth/change-password', { currentPassword, newPassword });
  },
};

// Products API
export const productAPI = {
  getProducts: (params?: any) => {
    return apiService.get('/products', params);
  },
  
  getProductById: (id: string) => {
    return apiService.get(`/products/${id}`);
  },
  
  // Public endpoint for traceability (no auth required)
  getProductByIdPublic: (id: string) => {
    return apiService.get(`/products/${id}/public`);
  },
  
  createProductFromHarvest: (productData: any) => {
    return apiService.post('/products/from-harvest', productData);
  },
  
  createProduct: (productData: any) => {
    return apiService.post('/products', productData);
  },
  
  updateProduct: (id: string, productData: any) => {
    return apiService.put(`/products/${id}`, productData);
  },
  
  deleteProduct: (id: string) => {
    return apiService.delete(`/products/${id}`);
  },
  
  uploadProductImages: (productId: string, formData: FormData) => {
    return apiService.upload(`/products/${productId}/images`, formData);
  },
  
  getProductHistory: (id: string) => {
    return apiService.get(`/products/${id}/history`);
  },
  
  generateQRCode: (id: string) => {
    return apiService.post(`/products/${id}/qr-code`);
  },
};

// Supply Chain Events API
export const eventsAPI = {
  getEvents: (productId: string) => {
    return apiService.get(`/events/${productId}`);
  },
  
  addEvent: (eventData: any) => {
    return apiService.post('/events', eventData);
  },
  
  updateEvent: (id: string, eventData: any) => {
    return apiService.put(`/events/${id}`, eventData);
  },
  
  deleteEvent: (id: string) => {
    return apiService.delete(`/events/${id}`);
  },
  
  uploadEventDocuments: (eventId: string, formData: FormData) => {
    return apiService.upload(`/events/${eventId}/documents`, formData);
  },
};

// Organizations API
export const organizationAPI = {
  getOrganizations: (params?: any) => {
    return apiService.get('/organizations', params);
  },
  
  getOrganizationById: (id: string) => {
    return apiService.get(`/organizations/${id}`);
  },
  
  createOrganization: (orgData: any) => {
    return apiService.post('/organizations', orgData);
  },
  
  updateOrganization: (id: string, orgData: any) => {
    return apiService.put(`/organizations/${id}`, orgData);
  },
  
  verifyOrganization: (id: string) => {
    return apiService.post(`/organizations/${id}/verify`);
  },
  
  uploadCertifications: (orgId: string, formData: FormData) => {
    return apiService.upload(`/organizations/${orgId}/certifications`, formData);
  },
};

// Harvests API
export const harvestAPI = {
  getHarvests: (params?: any) => {
    return apiService.get('/harvests', params);
  },
  
  getHarvestById: (id: string) => {
    return apiService.get(`/harvests/${id}`);
  },
  
  createHarvest: (harvestData: any) => {
    return apiService.post('/harvests', harvestData);
  },
  
  updateHarvest: (id: string, harvestData: any) => {
    return apiService.patch(`/harvests/${id}`, harvestData);
  },
  
  deleteHarvest: (id: string) => {
    return apiService.delete(`/harvests/${id}`);
  },
};

// Users API
export const userAPI = {
  getUsers: (params?: any) => {
    return apiService.get('/users', params);
  },
  
  getUserById: (id: string) => {
    return apiService.get(`/users/${id}`);
  },
  
  updateUser: (id: string, userData: any) => {
    return apiService.put(`/users/${id}`, userData);
  },
  
  deleteUser: (id: string) => {
    return apiService.delete(`/users/${id}`);
  },
  
  uploadAvatar: (formData: FormData) => {
    return apiService.upload('/users/avatar', formData);
  },
};

// Analytics API
export const analyticsAPI = {
  getDashboardStats: () => {
    return apiService.get('/analytics/dashboard');
  },
  
  getProductAnalytics: (params?: any) => {
    return apiService.get('/analytics/products', params);
  },
  
  getSupplyChainMetrics: (params?: any) => {
    return apiService.get('/analytics/supply-chain', params);
  },
  
  getQualityMetrics: (params?: any) => {
    return apiService.get('/analytics/quality', params);
  },
  
  exportReport: (type: string, params?: any) => {
    return apiClient.get(`/analytics/export/${type}`, {
      params,
      responseType: 'blob',
    });
  },
};

// Notifications API
export const notificationAPI = {
  getNotifications: (params?: any) => {
    return apiService.get('/notifications', params);
  },
  
  markAsRead: (id: string) => {
    return apiService.patch(`/notifications/${id}/read`);
  },
  
  markAllAsRead: () => {
    return apiService.patch('/notifications/read-all');
  },
  
  deleteNotification: (id: string) => {
    return apiService.delete(`/notifications/${id}`);
  },
  
  getUnreadCount: () => {
    return apiService.get('/notifications/unread-count');
  },
};

// Blockchain API
export const blockchainAPI = {
  getTransactionStatus: (txHash: string) => {
    return apiService.get(`/blockchain/transaction/${txHash}`);
  },
  
  verifyProductOnChain: (productId: string) => {
    return apiService.get(`/blockchain/verify/product/${productId}`);
  },
  
  getBlockchainStats: () => {
    return apiService.get('/blockchain/stats');
  },
  
  registerProduct: (productId: string) => {
    return apiService.post(`/blockchain/register/product/${productId}`);
  },
  
  recordEvent: (eventId: string) => {
    return apiService.post(`/blockchain/event/${eventId}`);
  },
  
  registerBatch: (batchId: string) => {
    return apiService.post(`/blockchain/batch/${batchId}`);
  },
  
  getProductHistory: (productId: string) => {
    return apiService.get(`/blockchain/history/product/${productId}`);
  },
};

// Batch API
export const batchAPI = {
  // Create a new batch
  createBatch: (data: {
    batchName: string;
    productIds: string[];
    notes?: string;
    destinationType?: string;
    destinationDetails?: any;
  }) => {
    return apiService.post('/batches', data);
  },

  // List all batches
  listBatches: (filters?: {
    status?: string;
    destinationType?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    return apiService.get('/batches', filters);
  },

  // Get single batch
  getBatch: (batchId: string) => {
    return apiService.get(`/batches/${batchId}`);
  },

  // Update batch
  updateBatch: (batchId: string, data: {
    batchName?: string;
    notes?: string;
    destinationType?: string;
    destinationDetails?: any;
  }) => {
    return apiService.put(`/batches/${batchId}`, data);
  },

  // Update batch status
  updateBatchStatus: (batchId: string, status: string, notes?: string) => {
    return apiService.put(`/batches/${batchId}/status`, { status, notes });
  },

  // Mark batch as ready for shipment with detailed shipping info
  markBatchReadyForShipment: (batchId: string, shippingInfo: {
    destinationType: string;
    destination: {
      name: string;
      address: string;
      contactPerson: string;
      phone: string;
      email?: string;
    };
    shippingMethod: string;
    estimatedShipDate: string;
  }) => {
    return apiService.put(`/batches/${batchId}/ready-to-ship`, shippingInfo);
  },

  // Mark batch as shipped
  markBatchAsShipped: (batchId: string, shippingDetails: any) => {
    return apiService.post(`/batches/${batchId}/ship`, { shippingDetails });
  },

  // Delete batch
  deleteBatch: (batchId: string) => {
    return apiService.delete(`/batches/${batchId}`);
  },

  // Get batch statistics
  getBatchStatistics: () => {
    return apiService.get('/batches/stats');
  },
};

// QR Code API
export const qrAPI = {
  generateQR: (productId: string, type: 'data' | 'url' = 'data') => {
    return apiService.get(`/blockchain/qr/product/${productId}`, { type });
  },
  
  verifyQR: (qrData: string) => {
    return apiService.post('/blockchain/verify/qr', { qrData });
  },
  
  getQRInfo: (productId: string) => {
    return apiService.get(`/blockchain/qr/info/${productId}`);
  },
};

export default apiClient;