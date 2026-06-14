import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ConsumerOrder, OrderStatus } from '../../types/consumer';

interface OrdersState {
  orders: ConsumerOrder[];
  activeOrder: ConsumerOrder | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  orders: [],
  activeOrder: null,
  loading: false,
  error: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<ConsumerOrder[]>) => {
      state.orders = action.payload;
      state.loading = false;
      state.error = null;
    },
    
    setActiveOrder: (state, action: PayloadAction<ConsumerOrder | null>) => {
      state.activeOrder = action.payload;
    },
    
    addOrder: (state, action: PayloadAction<ConsumerOrder>) => {
      state.orders.unshift(action.payload);
    },
    
    updateOrderStatus: (state, action: PayloadAction<{ orderId: string; status: OrderStatus }>) => {
      const { orderId, status } = action.payload;
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        order.status = status;
      }
      if (state.activeOrder && state.activeOrder.id === orderId) {
        state.activeOrder.status = status;
      }
    },
    
    cancelOrder: (state, action: PayloadAction<string>) => {
      const orderId = action.payload;
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        order.status = OrderStatus.CANCELLED;
        order.cancelledAt = new Date().toISOString();
      }
      if (state.activeOrder && state.activeOrder.id === orderId) {
        state.activeOrder.status = OrderStatus.CANCELLED;
        state.activeOrder.cancelledAt = new Date().toISOString();
      }
    },
    
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    
    clearOrders: (state) => {
      state.orders = [];
      state.activeOrder = null;
      state.error = null;
    },
  },
});

export const {
  setOrders,
  setActiveOrder,
  addOrder,
  updateOrderStatus,
  cancelOrder,
  setLoading,
  setError,
  clearOrders,
} = ordersSlice.actions;

export default ordersSlice.reducer;
