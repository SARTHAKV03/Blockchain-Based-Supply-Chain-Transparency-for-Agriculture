import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Order Types and Interfaces
export interface IOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerCompany: string;
  customerEmail: string;
  customerPhone: string;
  products: IOrderProduct[];
  totalAmount: number;
  status: OrderStatus;
  priority: OrderPriority;
  orderDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  shippingAddress: IAddress;
  billingAddress: IAddress;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  notes?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string; // Producer ID
}

export interface IOrderProduct {
  productId: string;
  productName: string;
  productType: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  batchNumber?: string;
  specifications?: string;
}

export interface IAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export enum OrderStatus {
  RECEIVED = 'received',
  CONFIRMED = 'confirmed', 
  PROCESSING = 'processing',
  READY_TO_SHIP = 'ready_to_ship',
  SHIPPED = 'shipped',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned'
}

export enum OrderPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  PARTIAL = 'partial',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

interface OrderState {
  orders: IOrder[];
  currentOrder: IOrder | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status: OrderStatus | '';
    priority: OrderPriority | '';
    customerId: string;
    dateRange: { start: string; end: string } | null;
    searchTerm: string;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  statistics: {
    totalOrders: number;
    receivedOrders: number;
    processingOrders: number;
    readyToShipOrders: number;
    shippedOrders: number;
    inTransitOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    deliverySuccessRate: number;
  };
}

const initialState: OrderState = {
  orders: [
    // Mock data for testing - will be replaced with API calls
    {
      id: '1',
      orderNumber: 'ORD-2024-001',
      customerId: 'cust-001',
      customerName: 'John Smith',
      customerCompany: 'Fresh Foods Ltd',
      customerEmail: 'john@freshfoods.com',
      customerPhone: '+1-555-0123',
      products: [
        {
          productId: 'prod-001',
          productName: 'Organic Tomatoes',
          productType: 'vegetables',
          quantity: 50,
          unitPrice: 2.50,
          totalPrice: 125.00,
          batchNumber: 'TOM-2024-001'
        }
      ],
      totalAmount: 125.00,
      status: OrderStatus.IN_TRANSIT,
      priority: OrderPriority.HIGH,
      orderDate: '2024-11-01',
      expectedDeliveryDate: '2024-11-06',
      shippingAddress: {
        street: '123 Market Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      billingAddress: {
        street: '123 Market Street',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: 'Credit Card',
      trackingNumber: 'TRK-001',
      createdAt: '2024-11-01T08:00:00Z',
      updatedAt: '2024-11-04T10:30:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '2',
      orderNumber: 'ORD-2024-002',
      customerId: 'cust-002',
      customerName: 'Sarah Johnson',
      customerCompany: 'Green Valley Co',
      customerEmail: 'sarah@greenvalley.com',
      customerPhone: '+1-555-0456',
      products: [
        {
          productId: 'prod-002',
          productName: 'Fresh Lettuce',
          productType: 'vegetables',
          quantity: 30,
          unitPrice: 1.80,
          totalPrice: 54.00,
          batchNumber: 'LET-2024-002'
        }
      ],
      totalAmount: 54.00,
      status: OrderStatus.DELIVERED,
      priority: OrderPriority.MEDIUM,
      orderDate: '2024-10-28',
      expectedDeliveryDate: '2024-11-02',
      actualDeliveryDate: '2024-11-02',
      shippingAddress: {
        street: '456 Green Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        country: 'USA'
      },
      billingAddress: {
        street: '456 Green Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: 'Bank Transfer',
      trackingNumber: 'TRK-002',
      createdAt: '2024-10-28T09:15:00Z',
      updatedAt: '2024-11-02T16:45:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '3',
      orderNumber: 'ORD-2024-003',
      customerId: 'cust-003',
      customerName: 'Mike Wilson',
      customerCompany: 'Farm Direct Inc',
      customerEmail: 'mike@farmdirect.com',
      customerPhone: '+1-555-0789',
      products: [
        {
          productId: 'prod-003',
          productName: 'Organic Carrots',
          productType: 'vegetables',
          quantity: 25,
          unitPrice: 2.20,
          totalPrice: 55.00,
          batchNumber: 'CAR-2024-003'
        }
      ],
      totalAmount: 55.00,
      status: OrderStatus.READY_TO_SHIP,
      priority: OrderPriority.HIGH,
      orderDate: '2024-11-03',
      expectedDeliveryDate: '2024-11-08',
      shippingAddress: {
        street: '789 Farm Road',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60001',
        country: 'USA'
      },
      billingAddress: {
        street: '789 Farm Road',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60001',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: 'PayPal',
      createdAt: '2024-11-03T11:30:00Z',
      updatedAt: '2024-11-03T11:30:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '4',
      orderNumber: 'ORD-2024-004',
      customerId: 'cust-004',
      customerName: 'Lisa Brown',
      customerCompany: 'Urban Harvest',
      customerEmail: 'lisa@urbanharvest.com',
      customerPhone: '+1-555-0321',
      products: [
        {
          productId: 'prod-004',
          productName: 'Bell Peppers',
          productType: 'vegetables',
          quantity: 40,
          unitPrice: 3.00,
          totalPrice: 120.00,
          batchNumber: 'PEP-2024-004'
        }
      ],
      totalAmount: 120.00,
      status: OrderStatus.PROCESSING,
      priority: OrderPriority.MEDIUM,
      orderDate: '2024-11-04',
      expectedDeliveryDate: '2024-11-09',
      shippingAddress: {
        street: '321 Urban Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98001',
        country: 'USA'
      },
      billingAddress: {
        street: '321 Urban Street',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98001',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PENDING,
      paymentMethod: 'Credit Card',
      createdAt: '2024-11-04T14:20:00Z',
      updatedAt: '2024-11-04T14:20:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '5',
      orderNumber: 'ORD-2024-005',
      customerId: 'cust-005',
      customerName: 'David Chen',
      customerCompany: 'Organic Market Hub',
      customerEmail: 'david@organicmarket.com',
      customerPhone: '+1-555-0654',
      products: [
        {
          productId: 'prod-005',
          productName: 'Organic Spinach',
          productType: 'vegetables',
          quantity: 35,
          unitPrice: 2.80,
          totalPrice: 98.00,
          batchNumber: 'SPN-2024-005'
        }
      ],
      totalAmount: 98.00,
      status: OrderStatus.SHIPPED,
      priority: OrderPriority.LOW,
      orderDate: '2024-11-02',
      expectedDeliveryDate: '2024-11-07',
      shippingAddress: {
        street: '654 Market Plaza',
        city: 'Boston',
        state: 'MA',
        zipCode: '02101',
        country: 'USA'
      },
      billingAddress: {
        street: '654 Market Plaza',
        city: 'Boston',
        state: 'MA',
        zipCode: '02101',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: 'Debit Card',
      trackingNumber: 'TRK-005',
      createdAt: '2024-11-02T16:30:00Z',
      updatedAt: '2024-11-04T09:15:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '6',
      orderNumber: 'ORD-2024-006',
      customerId: 'cust-006',
      customerName: 'Emma Wilson',
      customerCompany: 'Fresh & Local Co',
      customerEmail: 'emma@freshandlocal.com',
      customerPhone: '+1-555-0987',
      products: [
        {
          productId: 'prod-006',
          productName: 'Cherry Tomatoes',
          productType: 'vegetables',
          quantity: 20,
          unitPrice: 4.50,
          totalPrice: 90.00,
          batchNumber: 'CHT-2024-006'
        }
      ],
      totalAmount: 90.00,
      status: OrderStatus.CONFIRMED,
      priority: OrderPriority.MEDIUM,
      orderDate: '2024-11-04',
      expectedDeliveryDate: '2024-11-09',
      shippingAddress: {
        street: '987 Local Street',
        city: 'Portland',
        state: 'OR',
        zipCode: '97201',
        country: 'USA'
      },
      billingAddress: {
        street: '987 Local Street',
        city: 'Portland',
        state: 'OR',
        zipCode: '97201',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: 'Bank Transfer',
      createdAt: '2024-11-04T11:45:00Z',
      updatedAt: '2024-11-04T11:45:00Z',
      createdBy: 'producer-001'
    },
    {
      id: '7',
      orderNumber: 'ORD-2024-007',
      customerId: 'cust-007',
      customerName: 'Robert Martinez',
      customerCompany: 'Healthy Harvest',
      customerEmail: 'robert@healthyharvest.com',
      customerPhone: '+1-555-0147',
      products: [
        {
          productId: 'prod-007',
          productName: 'Organic Broccoli',
          productType: 'vegetables',
          quantity: 28,
          unitPrice: 3.20,
          totalPrice: 89.60,
          batchNumber: 'BRC-2024-007'
        }
      ],
      totalAmount: 89.60,
      status: OrderStatus.RECEIVED,
      priority: OrderPriority.HIGH,
      orderDate: '2024-11-04',
      expectedDeliveryDate: '2024-11-10',
      shippingAddress: {
        street: '147 Harvest Lane',
        city: 'Denver',
        state: 'CO',
        zipCode: '80201',
        country: 'USA'
      },
      billingAddress: {
        street: '147 Harvest Lane',
        city: 'Denver',
        state: 'CO',
        zipCode: '80201',
        country: 'USA'
      },
      paymentStatus: PaymentStatus.PENDING,
      paymentMethod: 'Credit Card',
      createdAt: '2024-11-04T15:30:00Z',
      updatedAt: '2024-11-04T15:30:00Z',
      createdBy: 'producer-001'
    }
  ],
  currentOrder: null,
  isLoading: false,
  error: null,
  filters: {
    status: '',
    priority: '',
    customerId: '',
    dateRange: null,
    searchTerm: '',
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 7,
    itemsPerPage: 20,
  },
  statistics: {
    totalOrders: 7,
    receivedOrders: 1, // Order 7 (Healthy Harvest)
    processingOrders: 1, // Order 4 (Urban Harvest)
    readyToShipOrders: 1, // Order 3 (Farm Direct Inc)
    shippedOrders: 1, // Order 5 (Organic Market Hub)
    inTransitOrders: 1, // Order 1 (Fresh Foods Ltd)
    deliveredOrders: 1, // Order 2 (Green Valley Co)
    cancelledOrders: 0,
    totalRevenue: 531.60, // Sum of all 7 orders
    averageOrderValue: 75.94, // 531.60 / 7
    deliverySuccessRate: 100, // 1 delivered out of 1 completed
  },
};

// Async Thunks for API calls
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params: any, { rejectWithValue }) => {
    try {
      // Mock API call - replace with real API
      return {
        orders: initialState.orders,
        total: initialState.orders.length,
        page: 1,
        limit: 20
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId: string, { rejectWithValue }) => {
    try {
      // Mock API call
      const order = initialState.orders.find(o => o.id === orderId);
      if (!order) throw new Error('Order not found');
      return order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: Partial<IOrder>, { rejectWithValue }) => {
    try {
      // Mock API call
      const newOrder: IOrder = {
        id: `order-${Date.now()}`,
        orderNumber: `ORD-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
        ...orderData,
        status: OrderStatus.RECEIVED,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as IOrder;
      return newOrder;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create order');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ orderId, status, notes }: { orderId: string; status: OrderStatus; notes?: string }, { rejectWithValue }) => {
    try {
      // Mock API call
      return {
        id: orderId,
        status,
        notes,
        updatedAt: new Date().toISOString(),
        ...(status === OrderStatus.DELIVERED && { actualDeliveryDate: new Date().toISOString() })
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
    }
  }
);

export const deleteOrder = createAsyncThunk(
  'orders/deleteOrder',
  async (orderId: string, { rejectWithValue }) => {
    try {
      // Mock API call
      return orderId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete order');
    }
  }
);

// Calculate statistics from orders
const calculateStatistics = (orders: IOrder[]) => {
  const stats = {
    totalOrders: orders.length,
    receivedOrders: orders.filter(o => o.status === OrderStatus.RECEIVED).length,
    processingOrders: orders.filter(o => o.status === OrderStatus.PROCESSING).length,
    readyToShipOrders: orders.filter(o => o.status === OrderStatus.READY_TO_SHIP).length,
    shippedOrders: orders.filter(o => o.status === OrderStatus.SHIPPED).length,
    inTransitOrders: orders.filter(o => o.status === OrderStatus.IN_TRANSIT).length,
    deliveredOrders: orders.filter(o => o.status === OrderStatus.DELIVERED).length,
    cancelledOrders: orders.filter(o => o.status === OrderStatus.CANCELLED).length,
    totalRevenue: orders.reduce((sum, order) => sum + order.totalAmount, 0),
    averageOrderValue: 0,
    deliverySuccessRate: 0,
  };

  stats.averageOrderValue = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0;
  
  const completedOrders = stats.deliveredOrders + stats.cancelledOrders;
  stats.deliverySuccessRate = completedOrders > 0 ? (stats.deliveredOrders / completedOrders) * 100 : 0;

  return stats;
};

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    ...initialState,
    statistics: calculateStatistics(initialState.orders)
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentOrder: (state, action: PayloadAction<IOrder | null>) => {
      state.currentOrder = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.currentPage = action.payload;
    },
    clearOrders: (state) => {
      state.orders = [];
      state.currentOrder = null;
      state.statistics = calculateStatistics([]);
    },
    updateOrderStatusLocal: (state, action: PayloadAction<{ orderId: string; status: OrderStatus }>) => {
      const order = state.orders.find(o => o.id === action.payload.orderId);
      if (order) {
        order.status = action.payload.status;
        order.updatedAt = new Date().toISOString();
        if (action.payload.status === OrderStatus.DELIVERED) {
          order.actualDeliveryDate = new Date().toISOString();
        }
        state.statistics = calculateStatistics(state.orders);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch orders cases
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.statistics = calculateStatistics(action.payload.orders);
        state.pagination = {
          ...state.pagination,
          totalItems: action.payload.total,
          totalPages: Math.ceil(action.payload.total / action.payload.limit),
          currentPage: action.payload.page,
          itemsPerPage: action.payload.limit,
        };
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch order by ID cases
      .addCase(fetchOrderById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create order cases
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders.unshift(action.payload);
        state.statistics = calculateStatistics(state.orders);
        state.pagination.totalItems += 1;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update order status cases
      .addCase(updateOrderStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const order = state.orders.find(o => o.id === action.payload.id);
        if (order) {
          Object.assign(order, action.payload);
          state.statistics = calculateStatistics(state.orders);
        }
        if (state.currentOrder?.id === action.payload.id) {
          Object.assign(state.currentOrder, action.payload);
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Delete order cases
      .addCase(deleteOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = state.orders.filter(o => o.id !== action.payload);
        state.statistics = calculateStatistics(state.orders);
        if (state.currentOrder?.id === action.payload) {
          state.currentOrder = null;
        }
        state.pagination.totalItems -= 1;
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setCurrentOrder,
  setFilters,
  resetFilters,
  setPage,
  clearOrders,
  updateOrderStatusLocal,
} = orderSlice.actions;

export default orderSlice.reducer;