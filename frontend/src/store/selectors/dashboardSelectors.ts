import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { OrderStatus } from '../slices/orderSlice';

// Base selectors
export const selectOrdersState = (state: RootState) => state.orders;
export const selectProductsState = (state: RootState) => state.products;

// Order selectors
export const selectAllOrders = createSelector(
  [selectOrdersState],
  (ordersState) => ordersState.orders
);

export const selectOrderStatistics = createSelector(
  [selectOrdersState],
  (ordersState) => ordersState.statistics
);

export const selectOrdersByStatus = createSelector(
  [selectAllOrders],
  (orders) => {
    const ordersByStatus = {
      [OrderStatus.RECEIVED]: orders.filter(order => order.status === OrderStatus.RECEIVED),
      [OrderStatus.CONFIRMED]: orders.filter(order => order.status === OrderStatus.CONFIRMED),
      [OrderStatus.PROCESSING]: orders.filter(order => order.status === OrderStatus.PROCESSING),
      [OrderStatus.READY_TO_SHIP]: orders.filter(order => order.status === OrderStatus.READY_TO_SHIP),
      [OrderStatus.SHIPPED]: orders.filter(order => order.status === OrderStatus.SHIPPED),
      [OrderStatus.IN_TRANSIT]: orders.filter(order => order.status === OrderStatus.IN_TRANSIT),
      [OrderStatus.DELIVERED]: orders.filter(order => order.status === OrderStatus.DELIVERED),
      [OrderStatus.CANCELLED]: orders.filter(order => order.status === OrderStatus.CANCELLED),
      [OrderStatus.RETURNED]: orders.filter(order => order.status === OrderStatus.RETURNED)
    };
    
    return ordersByStatus;
  }
);

// Dashboard metrics selectors
export const selectDashboardMetrics = createSelector(
  [selectOrderStatistics, selectProductsState],
  (orderStats, productsState) => {
    return {
      // Main stats cards
      myProducts: productsState.products?.length || 0,
      readyToShip: orderStats.readyToShipOrders,
      thisMonthIncome: orderStats.totalRevenue,
      qualityRating: 4.8, // This could come from a separate rating system
      
      // Order metrics for Recent Orders section
      newOrders: orderStats.receivedOrders,
      processingOrders: orderStats.processingOrders,
      completedOrders: orderStats.deliveredOrders,
      
      // Supply Chain Status metrics
      inTransit: orderStats.inTransitOrders + orderStats.shippedOrders,
      delivered: orderStats.deliveredOrders,
      pendingShip: orderStats.readyToShipOrders,
      totalOrders: orderStats.totalOrders,
      deliverySuccessRate: Math.round(orderStats.deliverySuccessRate),
      averageDeliveryTime: 2.3, // This could be calculated from actual delivery data
      
      // Revenue metrics
      totalRevenue: orderStats.totalRevenue,
      averageOrderValue: orderStats.averageOrderValue,
    };
  }
);

// Recent orders for dashboard display
export const selectRecentOrders = createSelector(
  [selectAllOrders],
  (orders) => {
    return [...orders] // Create a copy to avoid mutating the original array
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5); // Get 5 most recent orders
  }
);

// High priority orders
export const selectHighPriorityOrders = createSelector(
  [selectAllOrders],
  (orders) => {
    return orders.filter(order => 
      order.priority === 'high' || order.priority === 'urgent'
    ).length;
  }
);

// Orders requiring attention (pending, processing, ready to ship)
export const selectOrdersRequiringAttention = createSelector(
  [selectAllOrders],
  (orders) => {
    const actionableStatuses = [
      OrderStatus.RECEIVED,
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.READY_TO_SHIP
    ];
    
    return orders.filter(order => 
      actionableStatuses.includes(order.status)
    );
  }
);

// Revenue by month (for analytics)
export const selectMonthlyRevenue = createSelector(
  [selectAllOrders],
  (orders) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const thisMonthOrders = orders.filter(order => {
      const orderDate = new Date(order.orderDate);
      return orderDate.getMonth() === currentMonth && 
             orderDate.getFullYear() === currentYear;
    });
    
    return thisMonthOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  }
);

// Export all selectors
export const dashboardSelectors = {
  selectDashboardMetrics,
  selectRecentOrders,
  selectOrdersByStatus,
  selectHighPriorityOrders,
  selectOrdersRequiringAttention,
  selectMonthlyRevenue,
  selectOrderStatistics
};