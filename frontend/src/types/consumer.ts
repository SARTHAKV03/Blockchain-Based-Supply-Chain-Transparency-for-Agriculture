// Consumer-specific type definitions for AgriChain

import { IProduct, ProductType, QualityGrade } from './index';

// ============================================
// CART TYPES
// ============================================

export interface CartItem {
  id: string;
  product: IProduct;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  batchId: string;
  farmName: string;
  addedAt: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  itemCount: number;
  lastUpdated: string;
}

// ============================================
// ORDER TYPES
// ============================================

export interface DeliveryAddress {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  landmark?: string;
  addressType: 'home' | 'work' | 'other';
  isDefault: boolean;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  batchId: string;
  batchNumber: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
  farmName: string;
  qualityGrade?: string;
}

export interface ConsumerOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  orderDate: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  trackingNumber?: string;
  trackingEvents: TrackingEvent[];
  notes?: string;
  cancellationReason?: string;
  cancelledAt?: string;
}

export interface TrackingEvent {
  id: string;
  status: OrderStatus;
  timestamp: string;
  location: string;
  description: string;
  updatedBy?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  PACKED = 'packed',
  SHIPPED = 'shipped',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
  REFUNDED = 'refunded'
}

export enum PaymentMethod {
  CASH_ON_DELIVERY = 'cash_on_delivery',
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  UPI = 'upi',
  NET_BANKING = 'net_banking',
  WALLET = 'wallet'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

// ============================================
// MARKETPLACE TYPES
// ============================================

export interface MarketplaceProduct extends IProduct {
  // Additional marketplace-specific fields
  availableQuantity: number;
  unit: string;
  unitPrice: number;
  totalValue: number;
  farmLocation: string;
  distanceFromConsumer?: number; // in km
  deliveryAvailable: boolean;
  estimatedDeliveryDays: number;
  inStock: boolean;
  lowStock: boolean; // quantity < 10
  isOrganic: boolean;
  isFavorite?: boolean;
  rating?: number;
  reviewCount?: number;
}

export interface MarketplaceFilter {
  productType: ProductType | '';
  qualityGrade: QualityGrade | '';
  priceRange: {
    min: number;
    max: number;
  } | null;
  organic: boolean | null;
  inStock: boolean | null;
  searchTerm: string;
  sortBy: 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'date_desc' | 'rating_desc';
}

// ============================================
// FAVORITES TYPES
// ============================================

export interface FavoriteProduct {
  id: string;
  productId: string;
  product: IProduct;
  addedAt: string;
  notes?: string;
}

// ============================================
// NUTRITION TYPES
// ============================================

export interface NutritionalInfo {
  servingSize: string;
  servingsPerContainer: number;
  calories: number;
  totalFat: number;
  saturatedFat: number;
  transFat: number;
  cholesterol: number;
  sodium: number;
  totalCarbohydrates: number;
  dietaryFiber: number;
  sugars: number;
  addedSugars: number;
  protein: number;
  vitamins: {
    vitaminA?: number;
    vitaminC?: number;
    vitaminD?: number;
    calcium?: number;
    iron?: number;
    potassium?: number;
  };
  allergens: string[];
  ingredients: string[];
  healthBenefits?: string[];
}

export interface DietaryPreference {
  id: string;
  userId: string;
  preferences: {
    vegetarian: boolean;
    vegan: boolean;
    glutenFree: boolean;
    dairyFree: boolean;
    nutFree: boolean;
    organic: boolean;
  };
  allergens: string[];
  healthGoals: string[];
  notes?: string;
}

// ============================================
// CONSUMER STATS TYPES
// ============================================

export interface ConsumerDashboardStats {
  totalOrders: number;
  activeOrders: number;
  deliveredOrders: number;
  totalSpent: number;
  favoriteProducts: number;
  scannedProducts: number;
  recentOrdersCount: number;
  monthlySpending: number;
}

// ============================================
// PRODUCT REVIEW TYPES
// ============================================

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  images?: string[];
  verified: boolean; // verified purchase
  helpful: number; // helpful count
  createdAt: string;
  updatedAt: string;
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface ConsumerNotification {
  id: string;
  userId: string;
  type: 'order_update' | 'delivery' | 'promotion' | 'price_drop' | 'back_in_stock';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  expiresAt?: string;
}
