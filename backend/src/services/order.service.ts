import { PrismaClient, OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client';
import * as notificationService from './notification.service';

const prisma = new PrismaClient();

interface OrderItem {
  productId: string;
  batchId?: string;
  quantity: number;
  unit: string;
}

interface CreateOrderData {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  deliveryAddressId: string;
  paymentMethod: PaymentMethod;
  estimatedDeliveryDays: number;
  notes?: string;
}

interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

export class OrderService {
  /**
   * Generate unique order number: ORD-YYYYMMDD-XXXX
   */
  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Get count of orders today to generate sequence
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));
    
    const todayCount = await prisma.order.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
    
    const sequence = String(todayCount + 1).padStart(4, '0');
    return `ORD-${dateStr}-${sequence}`;
  }

  /**
   * Create a new order
   */
  async createOrder(data: CreateOrderData) {
    const {
      customerId,
      customerName,
      customerEmail,
      customerPhone,
      items,
      deliveryAddressId,
      paymentMethod,
      estimatedDeliveryDays,
      notes,
    } = data;

    // Fetch delivery address
    const deliveryAddress = await prisma.deliveryAddress.findUnique({
      where: { id: deliveryAddressId },
    });

    if (!deliveryAddress) {
      throw new Error('Delivery address not found');
    }

    if (deliveryAddress.userId !== customerId) {
      throw new Error('Unauthorized: Address does not belong to this user');
    }

    // Fetch product details and calculate totals
    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: {
          harvest: true,
        },
      });

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      // Check if product is available
      if (product.status !== 'READY_PRODUCT' && product.status !== 'READY_FOR_SHIPMENT') {
        throw new Error(`Product ${product.name} is not available for order`);
      }

      // For MVP, use a default price of 100 per kg
      // In production, this should come from a ProductPricing table
      const unitPrice = 100;
      const itemSubtotal = unitPrice * item.quantity;
      subtotal += itemSubtotal;

      // Fetch batch details if batchId provided
      let batch = null;
      if (item.batchId) {
        batch = await prisma.productBatch.findUnique({
          where: { id: item.batchId },
        });
      }

      orderItems.push({
        productId: item.productId,
        batchId: item.batchId,
        productName: product.name,
        productImageUrl: null, // Will come from ProductImage relation later
        batchNumber: batch?.batchName || null,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: unitPrice,
        subtotal: itemSubtotal,
        farmName: product.farmName,
        qualityGrade: product.qualityGrade || null,
      });
    }

    // Calculate totals (simplified - can be enhanced)
    const tax = subtotal * 0.05; // 5% tax
    const deliveryFee = subtotal > 1000 ? 0 : 50; // Free delivery above 1000
    const discount = 0; // Can be applied based on promo codes
    const total = subtotal + tax + deliveryFee - discount;

    // Generate order number
    const orderNumber = await this.generateOrderNumber();

    // Calculate estimated delivery date
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + estimatedDeliveryDays);

    // Create order with items and delivery details in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          customerName,
          customerEmail,
          customerPhone,
          subtotal,
          tax,
          deliveryFee,
          discount,
          total,
          paymentMethod,
          paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PROCESSING',
          status: 'PENDING',
          estimatedDelivery,
          notes,
          items: {
            create: orderItems,
          },
          deliveryDetails: {
            create: {
              fullName: deliveryAddress.fullName,
              phone: deliveryAddress.phone,
              email: deliveryAddress.email,
              addressLine1: deliveryAddress.addressLine1,
              addressLine2: deliveryAddress.addressLine2,
              city: deliveryAddress.city,
              state: deliveryAddress.state,
              zipCode: deliveryAddress.zipCode,
              landmark: deliveryAddress.landmark,
              addressType: deliveryAddress.addressType,
              latitude: deliveryAddress.latitude,
              longitude: deliveryAddress.longitude,
            },
          },
          trackingEvents: {
            create: {
              status: 'PENDING',
              location: 'Order Placed',
              description: 'Order has been placed successfully',
              timestamp: new Date(),
            },
          },
        },
        include: {
          items: true,
          deliveryDetails: true,
          trackingEvents: {
            orderBy: { timestamp: 'desc' },
          },
        },
      });

      // NOTE: Product quantity updates removed - not part of current schema
      // In production, implement inventory management system

      return newOrder;
    });

    // Send ORDER_CREATED notification
    notificationService.createNotification({
      userId: customerId,
      type: 'ORDER_CREATED',
      title: 'Order Placed Successfully',
      message: `Your order ${orderNumber} has been placed successfully`,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: order.total.toString(),
      },
      emailContext: {
        orderNumber: order.orderNumber,
        orderDate: order.createdAt.toLocaleDateString(),
        total: `$${order.total.toString()}`,
        estimatedDelivery: estimatedDelivery.toLocaleDateString(),
        itemCount: order.items.length,
      },
    }).catch(err => console.error('Failed to send order notification:', err));

    return order;
  }

  /**
   * List orders with pagination and filters
   */
  async listOrders(
    userId: string,
    page: number = 1,
    limit: number = 10,
    filters: OrderFilters = {},
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc'
  ) {
    const skip = (page - 1) * limit;

    const where: any = {
      customerId: userId,
    };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.paymentStatus) {
      where.paymentStatus = filters.paymentStatus;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  images: {
                    select: {
                      imageUrl: true,
                    },
                    take: 1,
                  },
                },
              },
            },
          },
          deliveryDetails: true,
        },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId: string, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
            batch: true,
          },
        },
        deliveryDetails: true,
        trackingEvents: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Check authorization (customer or admin)
    if (order.customerId !== userId) {
      throw new Error('Unauthorized: You do not have access to this order');
    }

    return order;
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string, userId: string, reason: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.customerId !== userId) {
      throw new Error('Unauthorized: You cannot cancel this order');
    }

    // Check if order can be cancelled
    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      throw new Error(`Cannot cancel order in ${order.status} status`);
    }

    // Cancel order
    const cancelledOrder = await prisma.$transaction(async (tx) => {
      // NOTE: Product quantity restore removed - not part of current schema
      
      // Update order status
      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CANCELLED',
          cancellationReason: reason,
          cancelledAt: new Date(),
          trackingEvents: {
            create: {
              status: 'CANCELLED',
              location: 'Order Cancelled',
              description: reason,
              timestamp: new Date(),
            },
          },
        },
        include: {
          items: true,
          deliveryDetails: true,
          trackingEvents: {
            orderBy: { timestamp: 'desc' },
          },
        },
      });

      return updated;
    });

    // Send ORDER_CANCELLED notification
    notificationService.createNotification({
      userId,
      type: 'ORDER_CANCELLED',
      title: 'Order Cancelled',
      message: `Your order ${order.orderNumber} has been cancelled`,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        reason,
      },
      emailContext: {
        orderNumber: order.orderNumber,
        cancellationReason: reason,
        cancellationDate: new Date().toLocaleDateString(),
      },
    }).catch(err => console.error('Failed to send cancellation notification:', err));

    return cancelledOrder;
  }

  /**
   * Get order invoice
   */
  async getOrderInvoice(orderId: string, userId: string) {
    const order = await this.getOrderById(orderId, userId);

    const invoice = {
      invoiceNumber: `INV-${order.orderNumber}`,
      invoiceDate: order.createdAt,
      orderNumber: order.orderNumber,
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
      deliveryAddress: order.deliveryDetails,
      items: order.items.map((item: any) => ({
        productName: item.productName,
        quantity: parseFloat(item.quantity.toString()),
        unit: item.unit,
        unitPrice: parseFloat(item.unitPrice.toString()),
        subtotal: parseFloat(item.subtotal.toString()),
      })),
      subtotal: parseFloat(order.subtotal.toString()),
      tax: parseFloat(order.tax.toString()),
      deliveryFee: parseFloat(order.deliveryFee.toString()),
      discount: parseFloat(order.discount.toString()),
      total: parseFloat(order.total.toString()),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.status,
    };

    return invoice;
  }

  /**
   * Get order tracking history
   */
  async getOrderTracking(orderId: string, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        customerId: true,
        orderNumber: true,
        status: true,
        trackingNumber: true,
        trackingEvents: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.customerId !== userId) {
      throw new Error('Unauthorized: You cannot view tracking for this order');
    }

    return {
      orderNumber: order.orderNumber,
      currentStatus: order.status,
      trackingNumber: order.trackingNumber,
      events: order.trackingEvents,
    };
  }

  /**
   * Add tracking event (for producers/admin)
   */
  async addTrackingEvent(
    orderId: string,
    status: string,
    location?: string,
    notes?: string
  ) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Validate status transition
    const validStatuses = ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid status for tracking event');
    }

    // Update order and create tracking event
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: status as OrderStatus,
        actualDelivery: status === 'DELIVERED' ? new Date() : undefined,
        paymentStatus:
          status === 'DELIVERED' && order.paymentMethod === 'COD'
            ? 'COMPLETED'
            : undefined,
        trackingEvents: {
          create: {
            status,
            location: location || status,
            description: notes || `Order status updated to ${status}`,
            timestamp: new Date(),
          },
        },
      },
      include: {
        trackingEvents: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    // Send notifications based on order status
    if (status === 'CONFIRMED') {
      notificationService.createNotification({
        userId: order.customerId,
        type: 'ORDER_CONFIRMED',
        title: 'Order Confirmed',
        message: `Your order ${order.orderNumber} has been confirmed by the seller`,
        data: { orderId, orderNumber: order.orderNumber },
        emailContext: {
          orderNumber: order.orderNumber,
          confirmationDate: new Date().toLocaleDateString(),
        },
      }).catch(err => console.error('Failed to send confirmation notification:', err));
    } else if (status === 'SHIPPED') {
      notificationService.createNotification({
        userId: order.customerId,
        type: 'ORDER_SHIPPED',
        title: 'Order Shipped',
        message: `Your order ${order.orderNumber} has been shipped`,
        data: { orderId, orderNumber: order.orderNumber, trackingNumber: order.trackingNumber },
        emailContext: {
          orderNumber: order.orderNumber,
          trackingNumber: order.trackingNumber || 'N/A',
          shippingDate: new Date().toLocaleDateString(),
        },
      }).catch(err => console.error('Failed to send shipping notification:', err));
    } else if (status === 'DELIVERED') {
      notificationService.createNotification({
        userId: order.customerId,
        type: 'ORDER_DELIVERED',
        title: 'Order Delivered',
        message: `Your order ${order.orderNumber} has been delivered successfully`,
        data: { orderId, orderNumber: order.orderNumber },
        emailContext: {
          orderNumber: order.orderNumber,
          deliveryDate: new Date().toLocaleDateString(),
        },
      }).catch(err => console.error('Failed to send delivery notification:', err));
    }

    return updatedOrder;
  }

  /**
   * Get order statistics for a user
   */
  async getOrderStats(userId: string, startDate?: Date, endDate?: Date) {
    const where: any = {
      customerId: userId,
    };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalOrders, orders, statusCounts] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        select: {
          total: true,
          status: true,
          paymentStatus: true,
        },
      }),
      prisma.order.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
    ]);

    const totalRevenue = orders.reduce(
      (sum, order) => sum + parseFloat(order.total.toString()),
      0
    );

    const completedOrders = orders.filter((o) => o.status === 'DELIVERED').length;
    const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED').length;
    const pendingOrders = orders.filter((o) =>
      ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(
        o.status
      )
    ).length;

    return {
      totalOrders,
      completedOrders,
      cancelledOrders,
      pendingOrders,
      totalRevenue,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      statusBreakdown: statusCounts.map((s) => ({
        status: s.status,
        count: s._count,
      })),
    };
  }
}

export default new OrderService();
