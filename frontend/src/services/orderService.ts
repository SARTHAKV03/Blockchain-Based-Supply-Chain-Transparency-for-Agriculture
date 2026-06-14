import { ConsumerOrder, OrderStatus, OrderItem, PaymentStatus, PaymentMethod } from '../types/consumer';
import { Cart } from '../types/consumer';

/**
 * Order Service
 * Manages order creation, retrieval, and tracking
 * Currently uses localStorage - will be replaced with API calls
 */

const ORDERS_KEY = 'agrichain_orders';

export class OrderService {
  /**
   * Create a new order from cart
   */
  createOrder(
    cart: Cart,
    userId: string,
    deliveryAddress: any,
    paymentMethod: PaymentMethod,
    orderNotes?: string
  ): ConsumerOrder {
    // Generate order items from cart
    const orderItems: OrderItem[] = cart.items.map(item => ({
      id: `item-${Date.now()}-${Math.random()}`,
      productId: item.product.id,
      productName: item.product.name,
      productImage: item.product.images?.[0] || '',
      quantity: item.quantity,
      unit: 'kg',
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
      farmName: item.product.origin.farmName,
      batchNumber: item.product.batchNumber,
      batchId: item.batchId,
    }));

    // Generate estimated delivery date (3-5 days from now)
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + Math.floor(Math.random() * 3) + 3);

    // Create order
    const order: ConsumerOrder = {
      id: `order-${Date.now()}`,
      orderNumber: this.generateOrderNumber(),
      customerId: userId,
      customerName: 'Consumer', // TODO: Get from user profile
      items: orderItems,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      paymentMethod,
      deliveryAddress,
      orderDate: new Date().toISOString(),
      estimatedDelivery: estimatedDelivery.toISOString(),
      subtotal: cart.subtotal,
      tax: cart.tax,
      deliveryFee: cart.deliveryFee,
      discount: cart.discount,
      total: cart.total,
      notes: orderNotes,
      trackingEvents: [
        {
          id: `event-${Date.now()}`,
          status: OrderStatus.PENDING,
          timestamp: new Date().toISOString(),
          location: 'Order Processing Center',
          description: 'Your order has been received and is being processed',
          updatedBy: 'System',
        },
      ],
    };

    // Simulate order progression with automatic status updates
    this.simulateOrderProgression(order);

    // Save order
    const orders = this.getAllOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    return order;
  }

  /**
   * Simulate order progression by adding tracking events
   * This creates a realistic tracking timeline for demo purposes
   */
  private simulateOrderProgression(order: ConsumerOrder): void {
    const now = new Date();
    
    // Simulate tracking events with realistic timestamps
    const progressionSteps = [
      {
        status: OrderStatus.CONFIRMED,
        location: 'Warehouse - Mumbai',
        description: 'Order confirmed by seller. Items are being prepared.',
        minutesAfter: 15,
      },
      {
        status: OrderStatus.PROCESSING,
        location: 'Fulfillment Center - Mumbai',
        description: 'Your order is being prepared and quality checked.',
        minutesAfter: 60,
      },
      {
        status: OrderStatus.PACKED,
        location: 'Distribution Hub - Mumbai',
        description: 'Order packed and ready for dispatch. Shipment label created.',
        minutesAfter: 120,
      },
      {
        status: OrderStatus.SHIPPED,
        location: 'In Transit via BlueDart',
        description: 'Order shipped and in transit to your location.',
        minutesAfter: 240,
      },
      {
        status: OrderStatus.OUT_FOR_DELIVERY,
        location: 'Local Delivery Hub - Your City',
        description: 'Order out for delivery. Delivery partner will contact you soon.',
        minutesAfter: 2880, // ~2 days
      },
    ];

    // Add tracking events with progressive timestamps
    progressionSteps.forEach((step, index) => {
      const eventTime = new Date(now.getTime() + step.minutesAfter * 60000);
      
      order.trackingEvents.push({
        id: `event-${Date.now()}-${index}`,
        status: step.status,
        timestamp: eventTime.toISOString(),
        location: step.location,
        description: step.description,
        updatedBy: 'System',
      });
    });

    // Update order status to latest
    order.status = OrderStatus.OUT_FOR_DELIVERY;
  }

  /**
   * Get all orders for current user
   */
  getAllOrders(): ConsumerOrder[] {
    try {
      const ordersJson = localStorage.getItem(ORDERS_KEY);
      if (!ordersJson) return [];
      return JSON.parse(ordersJson);
    } catch (error) {
      console.error('Error loading orders:', error);
      return [];
    }
  }

  /**
   * Get order by ID
   */
  getOrderById(orderId: string): ConsumerOrder | null {
    const orders = this.getAllOrders();
    const order = orders.find(order => order.id === orderId) || null;
    
    // Enrich order with tracking events if missing
    if (order && order.trackingEvents.length < 2) {
      this.enrichOrderTracking(order);
      // Save the enriched order
      const orderIndex = orders.findIndex(o => o.id === orderId);
      if (orderIndex !== -1) {
        orders[orderIndex] = order;
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      }
    }
    
    return order;
  }

  /**
   * Enrich order with tracking events if they're missing
   */
  private enrichOrderTracking(order: ConsumerOrder): void {
    if (order.trackingEvents.length >= 2) return; // Already has events
    
    const orderDate = new Date(order.orderDate);
    
    // Generate realistic tracking events based on order age
    const trackingSteps = [
      {
        status: OrderStatus.CONFIRMED,
        location: 'Warehouse - Mumbai',
        description: 'Order confirmed by seller. Items are being prepared.',
        hoursAfter: 0.25, // 15 minutes
      },
      {
        status: OrderStatus.PROCESSING,
        location: 'Fulfillment Center - Mumbai',
        description: 'Your order is being prepared and quality checked.',
        hoursAfter: 1,
      },
      {
        status: OrderStatus.PACKED,
        location: 'Distribution Hub - Mumbai',
        description: 'Order packed and ready for dispatch. Shipment label created.',
        hoursAfter: 2,
      },
      {
        status: OrderStatus.SHIPPED,
        location: 'In Transit via BlueDart',
        description: 'Order shipped and in transit to your location.',
        hoursAfter: 4,
      },
      {
        status: OrderStatus.OUT_FOR_DELIVERY,
        location: 'Local Delivery Hub - Your City',
        description: 'Order out for delivery. Delivery partner will contact you soon.',
        hoursAfter: 48,
      },
    ];

    // Add tracking events
    trackingSteps.forEach((step, index) => {
      const eventTime = new Date(orderDate.getTime() + step.hoursAfter * 60 * 60000);
      
      order.trackingEvents.push({
        id: `event-${Date.now()}-${index}`,
        status: step.status,
        timestamp: eventTime.toISOString(),
        location: step.location,
        description: step.description,
        updatedBy: 'System',
      });
    });

    // Update order status based on age
    const orderAgeHours = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60);
    if (orderAgeHours < 1) {
      order.status = OrderStatus.CONFIRMED;
    } else if (orderAgeHours < 2) {
      order.status = OrderStatus.PROCESSING;
    } else if (orderAgeHours < 4) {
      order.status = OrderStatus.PACKED;
    } else if (orderAgeHours < 48) {
      order.status = OrderStatus.SHIPPED;
    } else {
      order.status = OrderStatus.OUT_FOR_DELIVERY;
    }
  }

  /**
   * Get order by order number
   */
  getOrderByNumber(orderNumber: string): ConsumerOrder | null {
    const orders = this.getAllOrders();
    return orders.find(order => order.orderNumber === orderNumber) || null;
  }

  /**
   * Filter orders by status
   */
  getOrdersByStatus(status: OrderStatus): ConsumerOrder[] {
    const orders = this.getAllOrders();
    return orders.filter(order => order.status === status);
  }

  /**
   * Get recent orders (last 30 days)
   */
  getRecentOrders(days: number = 30): ConsumerOrder[] {
    const orders = this.getAllOrders();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return orders.filter(order => new Date(order.orderDate) >= cutoffDate);
  }

  /**
   * Update order status and add tracking event
   */
  updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    location?: string,
    description?: string
  ): ConsumerOrder | null {
    const orders = this.getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === orderId);

    if (orderIndex === -1) return null;

    const order = orders[orderIndex];
    order.status = newStatus;

    // Add tracking event
    const trackingEvent = {
      id: `event-${Date.now()}`,
      status: newStatus,
      timestamp: new Date().toISOString(),
      location: location || this.getDefaultLocation(newStatus),
      description: description || this.getDefaultDescription(newStatus),
      updatedBy: 'System',
    };

    order.trackingEvents.push(trackingEvent);

    // Update delivery date for delivered status
    if (newStatus === OrderStatus.DELIVERED) {
      order.actualDelivery = new Date().toISOString();
    }

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order;
  }

  /**
   * Cancel order
   */
  cancelOrder(orderId: string, reason?: string): ConsumerOrder | null {
    const orders = this.getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === orderId);

    if (orderIndex === -1) return null;

    const order = orders[orderIndex];
    
    // Check if order can be cancelled
    if ([OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.status)) {
      throw new Error('Cannot cancel this order');
    }

    order.status = OrderStatus.CANCELLED;
    order.cancellationReason = reason;
    order.cancelledAt = new Date().toISOString();

    // Add tracking event
    const trackingEvent = {
      id: `event-${Date.now()}`,
      status: OrderStatus.CANCELLED,
      timestamp: new Date().toISOString(),
      location: 'Order Management',
      description: reason || 'Order cancelled by customer',
      updatedBy: 'Customer',
    };

    order.trackingEvents.push(trackingEvent);

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order;
  }

  /**
   * Generate unique order number
   */
  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `AG${year}${month}${day}${random}`;
  }

  /**
   * Get default location for status
   */
  private getDefaultLocation(status: OrderStatus): string {
    const locations: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'Order Processing Center',
      [OrderStatus.CONFIRMED]: 'Warehouse',
      [OrderStatus.PROCESSING]: 'Fulfillment Center',
      [OrderStatus.PACKED]: 'Distribution Hub',
      [OrderStatus.SHIPPED]: 'In Transit',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Local Area',
      [OrderStatus.DELIVERED]: 'Delivery Address',
      [OrderStatus.CANCELLED]: 'Order Management',
      [OrderStatus.RETURNED]: 'Return Center',
      [OrderStatus.REFUNDED]: 'Refund Center',
    };
    return locations[status] || 'Unknown';
  }

  /**
   * Get default description for status
   */
  private getDefaultDescription(status: OrderStatus): string {
    const descriptions: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'Order received and awaiting confirmation',
      [OrderStatus.CONFIRMED]: 'Order confirmed by seller',
      [OrderStatus.PROCESSING]: 'Your order is being prepared',
      [OrderStatus.PACKED]: 'Order packed and ready for dispatch',
      [OrderStatus.SHIPPED]: 'Order shipped and in transit',
      [OrderStatus.OUT_FOR_DELIVERY]: 'Order out for delivery',
      [OrderStatus.DELIVERED]: 'Order delivered successfully',
      [OrderStatus.CANCELLED]: 'Order has been cancelled',
      [OrderStatus.RETURNED]: 'Order returned',
      [OrderStatus.REFUNDED]: 'Order refunded',
    };
    return descriptions[status] || 'Status updated';
  }

  /**
   * Get order statistics
   */
  getOrderStats() {
    const orders = this.getAllOrders();
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === OrderStatus.PENDING).length,
      processing: orders.filter(o => [OrderStatus.PROCESSING, OrderStatus.PACKED].includes(o.status)).length,
      delivered: orders.filter(o => o.status === OrderStatus.DELIVERED).length,
      cancelled: orders.filter(o => o.status === OrderStatus.CANCELLED).length,
      totalSpent: orders
        .filter(o => o.status === OrderStatus.DELIVERED)
        .reduce((sum, order) => sum + order.total, 0),
    };
  }
}

export const orderService = new OrderService();
