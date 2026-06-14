// Application-wide constants for AgriChain

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api',
  TIMEOUT: 30000,
  VERSION: 'v1',
} as const;

// Blockchain Configuration
export const BLOCKCHAIN_CONFIG = {
  NETWORK_URL: process.env.REACT_APP_BLOCKCHAIN_NETWORK_URL || 'http://localhost:8545',
  CHAIN_ID: parseInt(process.env.REACT_APP_CHAIN_ID || '1337'),
  CONTRACT_ADDRESSES: {
    SUPPLY_CHAIN: process.env.REACT_APP_SUPPLY_CHAIN_CONTRACT || '',
    PRODUCT_REGISTRY: process.env.REACT_APP_PRODUCT_REGISTRY_CONTRACT || '',
    USER_REGISTRY: process.env.REACT_APP_USER_REGISTRY_CONTRACT || '',
    EVENTS: process.env.REACT_APP_EVENTS_CONTRACT || '',
  },
} as const;

// Application Routes
export const ROUTES = {
  HOME: '/',
  
  // Authentication
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // App Routes (with layout)
  APP: '/app',
  
  // Dashboard
  DASHBOARD: '/dashboard', // Legacy - redirects to /app/dashboard
  PROFILE: '/profile',      // Legacy - redirects to /app/profile
  
  // Products
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  PRODUCT_CREATE: '/products/create',
  PRODUCT_EDIT: '/products/:id/edit',
  PRODUCT_TRACK: '/products/:id/track',
  
  // Supply Chain
  SUPPLY_CHAIN: '/supply-chain',
  SHIPMENTS: '/shipments',
  ADD_EVENT: '/supply-chain/add-event',
  BATCH_TRACKING: '/batch-tracking',
  
  // QR Code
  QR_SCANNER: '/qr-scanner',
  QR_GENERATOR: '/qr-generator',
  
  // Quality Control
  QUALITY_CONTROL: '/quality-control',
  
  // Analytics
  ANALYTICS: '/analytics',
  REPORTS: '/reports',
  
  // Organizations
  ORGANIZATIONS: '/organizations',
  ORGANIZATION_DETAIL: '/organizations/:id',
  
  // Admin
  ADMIN: '/admin',
  USER_MANAGEMENT: '/admin/users',
  SYSTEM_SETTINGS: '/admin/settings',
  
  // Consumer Routes
  MARKETPLACE: '/marketplace',
  VERIFY_PRODUCT: '/verify/:qrCode',
  PRODUCT_STORY: '/story/:productId',
  CART: '/cart',
  CHECKOUT: '/checkout',
  MY_ORDERS: '/my-orders',
  ORDER_DETAILS: '/app/my-orders/:orderId',
  ORDER_CONFIRMATION: '/orders/confirmation/:orderId',
  FAVORITES: '/favorites',
  PRODUCT_TRACKING: '/tracking',
  HEALTH_NUTRITION: '/health-nutrition',
  
  // Error Pages
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  SERVER_ERROR: '/500',
} as const;

// User Roles and Permissions
export const USER_ROLES = {
  PRODUCER: 'producer',
  PROCESSOR: 'processor',
  DISTRIBUTOR: 'distributor',
  RETAILER: 'retailer',
  CONSUMER: 'consumer',
  ADMIN: 'admin',
} as const;

export const PERMISSIONS = {
  // Product Permissions
  CREATE_PRODUCT: 'create_product',
  EDIT_PRODUCT: 'edit_product',
  DELETE_PRODUCT: 'delete_product',
  VIEW_PRODUCT: 'view_product',
  
  // Event Permissions
  ADD_EVENT: 'add_event',
  EDIT_EVENT: 'edit_event',
  VIEW_EVENTS: 'view_events',
  
  // Organization Permissions
  MANAGE_ORGANIZATION: 'manage_organization',
  VIEW_ORGANIZATIONS: 'view_organizations',
  
  // User Permissions
  MANAGE_USERS: 'manage_users',
  VIEW_USERS: 'view_users',
  
  // System Permissions
  SYSTEM_ADMIN: 'system_admin',
  VIEW_ANALYTICS: 'view_analytics',
} as const;

export const ROLE_PERMISSIONS = {
  [USER_ROLES.PRODUCER]: [
    PERMISSIONS.CREATE_PRODUCT,
    PERMISSIONS.EDIT_PRODUCT,
    PERMISSIONS.VIEW_PRODUCT,
    PERMISSIONS.ADD_EVENT,
    PERMISSIONS.VIEW_EVENTS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  [USER_ROLES.PROCESSOR]: [
    PERMISSIONS.VIEW_PRODUCT,
    PERMISSIONS.EDIT_PRODUCT,
    PERMISSIONS.ADD_EVENT,
    PERMISSIONS.VIEW_EVENTS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  [USER_ROLES.DISTRIBUTOR]: [
    PERMISSIONS.VIEW_PRODUCT,
    PERMISSIONS.ADD_EVENT,
    PERMISSIONS.VIEW_EVENTS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  [USER_ROLES.RETAILER]: [
    PERMISSIONS.VIEW_PRODUCT,
    PERMISSIONS.ADD_EVENT,
    PERMISSIONS.VIEW_EVENTS,
    PERMISSIONS.VIEW_ANALYTICS,
  ],
  [USER_ROLES.CONSUMER]: [
    PERMISSIONS.VIEW_PRODUCT,
    PERMISSIONS.VIEW_EVENTS,
  ],
  [USER_ROLES.ADMIN]: Object.values(PERMISSIONS),
} as const;

// Product Types and Categories
export const PRODUCT_TYPES = {
  FRUITS: 'fruits',
  VEGETABLES: 'vegetables',
  GRAINS: 'grains',
  DAIRY: 'dairy',
  MEAT: 'meat',
  SEAFOOD: 'seafood',
  PROCESSED_FOOD: 'processed_food',
  BEVERAGES: 'beverages',
} as const;

export const PRODUCT_CATEGORIES = {
  [PRODUCT_TYPES.FRUITS]: ['Apples', 'Bananas', 'Oranges', 'Berries', 'Tropical Fruits'],
  [PRODUCT_TYPES.VEGETABLES]: ['Leafy Greens', 'Root Vegetables', 'Peppers', 'Tomatoes', 'Cruciferous'],
  [PRODUCT_TYPES.GRAINS]: ['Rice', 'Wheat', 'Corn', 'Oats', 'Barley'],
  [PRODUCT_TYPES.DAIRY]: ['Milk', 'Cheese', 'Yogurt', 'Butter'],
  [PRODUCT_TYPES.MEAT]: ['Beef', 'Pork', 'Chicken', 'Lamb'],
  [PRODUCT_TYPES.SEAFOOD]: ['Fish', 'Shellfish', 'Crustaceans'],
  [PRODUCT_TYPES.PROCESSED_FOOD]: ['Canned Goods', 'Frozen Foods', 'Packaged Snacks'],
  [PRODUCT_TYPES.BEVERAGES]: ['Juices', 'Dairy Drinks', 'Plant-based Drinks'],
} as const;

// Supply Chain Status
export const PRODUCT_STATUS = {
  HARVESTED: 'harvested',
  PROCESSING: 'processing',
  PACKAGED: 'packaged',
  IN_TRANSIT: 'in_transit',
  DISTRIBUTED: 'distributed',
  RETAIL_READY: 'retail_ready',
  SOLD: 'sold',
  RECALLED: 'recalled',
} as const;

export const STATUS_COLORS = {
  [PRODUCT_STATUS.HARVESTED]: '#28a745',
  [PRODUCT_STATUS.PROCESSING]: '#ffc107',
  [PRODUCT_STATUS.PACKAGED]: '#17a2b8',
  [PRODUCT_STATUS.IN_TRANSIT]: '#fd7e14',
  [PRODUCT_STATUS.DISTRIBUTED]: '#6f42c1',
  [PRODUCT_STATUS.RETAIL_READY]: '#20c997',
  [PRODUCT_STATUS.SOLD]: '#6c757d',
  [PRODUCT_STATUS.RECALLED]: '#dc3545',
} as const;

export const STATUS_LABELS = {
  [PRODUCT_STATUS.HARVESTED]: 'Harvested',
  [PRODUCT_STATUS.PROCESSING]: 'Processing',
  [PRODUCT_STATUS.PACKAGED]: 'Packaged',
  [PRODUCT_STATUS.IN_TRANSIT]: 'In Transit',
  [PRODUCT_STATUS.DISTRIBUTED]: 'Distributed',
  [PRODUCT_STATUS.RETAIL_READY]: 'Retail Ready',
  [PRODUCT_STATUS.SOLD]: 'Sold',
  [PRODUCT_STATUS.RECALLED]: 'Recalled',
} as const;

// Event Types
export const EVENT_TYPES = {
  HARVEST: 'harvest',
  PROCESSING_START: 'processing_start',
  PROCESSING_COMPLETE: 'processing_complete',
  QUALITY_CHECK: 'quality_check',
  PACKAGING: 'packaging',
  SHIPMENT: 'shipment',
  DELIVERY: 'delivery',
  STORAGE: 'storage',
  RETAIL_RECEIVED: 'retail_received',
  SALE: 'sale',
  RECALL: 'recall',
} as const;

export const EVENT_LABELS = {
  [EVENT_TYPES.HARVEST]: 'Harvested',
  [EVENT_TYPES.PROCESSING_START]: 'Processing Started',
  [EVENT_TYPES.PROCESSING_COMPLETE]: 'Processing Complete',
  [EVENT_TYPES.QUALITY_CHECK]: 'Quality Check',
  [EVENT_TYPES.PACKAGING]: 'Packaged',
  [EVENT_TYPES.SHIPMENT]: 'Shipped',
  [EVENT_TYPES.DELIVERY]: 'Delivered',
  [EVENT_TYPES.STORAGE]: 'Stored',
  [EVENT_TYPES.RETAIL_RECEIVED]: 'Received at Retail',
  [EVENT_TYPES.SALE]: 'Sold',
  [EVENT_TYPES.RECALL]: 'Recalled',
} as const;

// Organization Types
export const ORGANIZATION_TYPES = {
  FARM: 'farm',
  PROCESSING_FACILITY: 'processing_facility',
  LOGISTICS_COMPANY: 'logistics_company',
  RETAIL_STORE: 'retail_store',
  CERTIFICATION_BODY: 'certification_body',
} as const;

// UI Constants
export const UI_CONSTANTS = {
  ITEMS_PER_PAGE: 20,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  SUPPORTED_IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/webp'],
  SUPPORTED_DOCUMENT_FORMATS: ['application/pdf', 'image/jpeg', 'image/png'],
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 200,
  TOAST_DURATION: 5000,
} as const;

// Validation Rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]{10,}$/,
  PASSWORD_MIN_LENGTH: 8,
  PRODUCT_NAME_MIN_LENGTH: 2,
  PRODUCT_NAME_MAX_LENGTH: 100,
  DESCRIPTION_MAX_LENGTH: 1000,
  BATCH_NUMBER_PATTERN: /^[A-Z0-9\-]{3,20}$/,
} as const;

// Date and Time Constants
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  DISPLAY_WITH_TIME: 'MMM DD, YYYY HH:mm',
  ISO: 'YYYY-MM-DD',
  API: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
} as const;

export const TIME_ZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney',
] as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied. Insufficient permissions.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Internal server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  FILE_SIZE_ERROR: 'File size exceeds the maximum limit.',
  FILE_FORMAT_ERROR: 'Unsupported file format.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} characters long.`,
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  PRODUCT_CREATED: 'Product created successfully.',
  PRODUCT_UPDATED: 'Product updated successfully.',
  EVENT_ADDED: 'Event added successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  ORGANIZATION_UPDATED: 'Organization updated successfully.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  EMAIL_SENT: 'Email sent successfully.',
  LOGIN_SUCCESS: 'Welcome back!',
  LOGOUT_SUCCESS: 'You have been logged out successfully.',
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
  BLOCKCHAIN_INTEGRATION: process.env.REACT_APP_ENABLE_BLOCKCHAIN === 'true',
  ANALYTICS_DASHBOARD: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
  MOBILE_APP_INTEGRATION: process.env.REACT_APP_ENABLE_MOBILE === 'true',
  IOT_INTEGRATION: process.env.REACT_APP_ENABLE_IOT === 'true',
  MULTI_LANGUAGE: process.env.REACT_APP_ENABLE_I18N === 'true',
} as const;