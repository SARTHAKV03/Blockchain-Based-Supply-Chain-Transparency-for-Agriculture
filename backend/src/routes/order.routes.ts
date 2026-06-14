import { Router } from 'express';
import {
  createOrder,
  listOrders,
  getOrder,
  cancelOrder,
  getOrderInvoice,
  getOrderTracking,
  addTrackingEvent,
  getOrderStats,
} from '../controllers/order.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createOrderValidator,
  listOrdersValidator,
  getOrderValidator,
  cancelOrderValidator,
  getOrderInvoiceValidator,
  getOrderTrackingValidator,
  addTrackingEventValidator,
  getOrderStatsValidator,
} from '../validators/order.validator';

const router = Router();

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  CONSUMER
 */
router.post(
  '/',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(createOrderValidator),
  createOrder
);

/**
 * @route   GET /api/orders/stats
 * @desc    Get order statistics
 * @access  CONSUMER, ADMIN
 */
router.get(
  '/stats',
  authenticateToken,
  authorizeRoles('CONSUMER', 'ADMIN'),
  validate(getOrderStatsValidator),
  getOrderStats
);

/**
 * @route   GET /api/orders
 * @desc    List all orders (paginated)
 * @access  CONSUMER
 */
router.get(
  '/',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(listOrdersValidator),
  listOrders
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get order by ID
 * @access  CONSUMER, PRODUCER, ADMIN
 */
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles('CONSUMER', 'PRODUCER', 'ADMIN'),
  validate(getOrderValidator),
  getOrder
);

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  CONSUMER
 */
router.put(
  '/:id/cancel',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(cancelOrderValidator),
  cancelOrder
);

/**
 * @route   GET /api/orders/:id/invoice
 * @desc    Get order invoice
 * @access  CONSUMER
 */
router.get(
  '/:id/invoice',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(getOrderInvoiceValidator),
  getOrderInvoice
);

/**
 * @route   GET /api/orders/:id/tracking
 * @desc    Get order tracking history
 * @access  CONSUMER
 */
router.get(
  '/:id/tracking',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(getOrderTrackingValidator),
  getOrderTracking
);

/**
 * @route   POST /api/orders/:id/tracking
 * @desc    Add tracking event
 * @access  PRODUCER, ADMIN
 */
router.post(
  '/:id/tracking',
  authenticateToken,
  authorizeRoles('PRODUCER', 'ADMIN'),
  validate(addTrackingEventValidator),
  addTrackingEvent
);

export default router;
