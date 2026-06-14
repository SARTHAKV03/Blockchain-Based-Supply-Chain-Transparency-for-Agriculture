import { Request, Response, NextFunction } from 'express';
import orderService from '../services/order.service';
import logger from '../utils/logger';
import prisma from '../config/database';

/**
 * Create a new order
 * POST /api/orders
 */
export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { items, deliveryAddressId, paymentMethod, estimatedDeliveryDays, notes } = req.body;

    const orderData = {
      customerId: userId,
      customerName: `${user.firstName} ${user.lastName}`,
      customerEmail: user.email,
      customerPhone: user.phone || '',
      items,
      deliveryAddressId,
      paymentMethod,
      estimatedDeliveryDays,
      notes,
    };

    const order = await orderService.createOrder(orderData);

    logger.info(`Order created: ${order.orderNumber} by user ${userId}`);

    res.status(201).json({
      message: 'Order created successfully',
      order,
    });
  } catch (error: any) {
    logger.error('Error creating order:', error);
    return next(error);
  }
};

/**
 * List orders with pagination and filters
 * GET /api/orders
 */
export const listOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as any;
    const paymentStatus = req.query.paymentStatus as any;
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';

    const filters: any = {};
    if (status) filters.status = status;
    if (paymentStatus) filters.paymentStatus = paymentStatus;

    const result = await orderService.listOrders(
      userId,
      page,
      limit,
      filters,
      sortBy,
      sortOrder
    );

    res.json(result);
  } catch (error: any) {
    logger.error('Error listing orders:', error);
    return next(error);
  }
};

/**
 * Get order by ID
 * GET /api/orders/:id
 */
export const getOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = await orderService.getOrderById(id, userId);

    res.json({ order });
  } catch (error: any) {
    logger.error('Error getting order:', error);
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Cancel an order
 * PUT /api/orders/:id/cancel
 */
export const cancelOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { reason } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = await orderService.cancelOrder(id, userId, reason);

    logger.info(`Order cancelled: ${order.orderNumber} by user ${userId}`);

    res.json({
      message: 'Order cancelled successfully',
      order,
    });
  } catch (error: any) {
    logger.error('Error cancelling order:', error);
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized') || error.message.includes('Cannot cancel')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Get order invoice
 * GET /api/orders/:id/invoice
 */
export const getOrderInvoice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const invoice = await orderService.getOrderInvoice(id, userId);

    res.json({ invoice });
  } catch (error: any) {
    logger.error('Error getting invoice:', error);
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Get order tracking history
 * GET /api/orders/:id/tracking
 */
export const getOrderTracking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tracking = await orderService.getOrderTracking(id, userId);

    res.json(tracking);
  } catch (error: any) {
    logger.error('Error getting tracking:', error);
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Add tracking event (Producer/Admin only)
 * POST /api/orders/:id/tracking
 */
export const addTrackingEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, location, notes } = req.body;

    const order = await orderService.addTrackingEvent(id, status, location, notes);

    logger.info(`Tracking event added for order ${id}: ${status}`);

    res.json({
      message: 'Tracking event added successfully',
      order,
    });
  } catch (error: any) {
    logger.error('Error adding tracking event:', error);
    if (error.message === 'Order not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Invalid status')) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Get order statistics
 * GET /api/orders/stats
 */
export const getOrderStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const stats = await orderService.getOrderStats(userId, startDate, endDate);

    res.json({ stats });
  } catch (error: any) {
    logger.error('Error getting order stats:', error);
    return next(error);
  }
};
