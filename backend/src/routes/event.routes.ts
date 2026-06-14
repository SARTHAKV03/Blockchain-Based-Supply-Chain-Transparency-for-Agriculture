import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import * as eventController from '../controllers/event.controller';
import * as eventValidator from '../validators/event.validator';

const router = Router();

/**
 * @route   POST /api/events
 * @desc    Create a new supply chain event
 * @access  Private (PRODUCER, DISTRIBUTOR, RETAILER, ADMIN)
 */
router.post(
  '/',
  authenticateToken,
  authorizeRoles('PRODUCER', 'DISTRIBUTOR', 'RETAILER', 'ADMIN'),
  validate(eventValidator.createEventValidator),
  eventController.createEvent
);

/**
 * @route   GET /api/events
 * @desc    List all supply chain events with filters
 * @access  Private (All authenticated users)
 */
router.get(
  '/',
  authenticateToken,
  validate(eventValidator.listEventsValidator),
  eventController.listEvents
);

/**
 * @route   GET /api/events/stats
 * @desc    Get event statistics
 * @access  Private (All authenticated users)
 */
router.get(
  '/stats',
  authenticateToken,
  validate(eventValidator.getEventStatsValidator),
  eventController.getEventStats
);

/**
 * @route   GET /api/events/:id
 * @desc    Get a single supply chain event
 * @access  Private (All authenticated users)
 */
router.get(
  '/:id',
  authenticateToken,
  validate(eventValidator.getEventValidator),
  eventController.getEvent
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update a supply chain event
 * @access  Private (Event performer or ADMIN)
 */
router.put(
  '/:id',
  authenticateToken,
  validate(eventValidator.updateEventValidator),
  eventController.updateEvent
);

/**
 * @route   POST /api/events/:id/complete
 * @desc    Complete a supply chain event
 * @access  Private (Event performer or ADMIN)
 */
router.post(
  '/:id/complete',
  authenticateToken,
  validate(eventValidator.completeEventValidator),
  eventController.completeEvent
);

/**
 * @route   POST /api/events/:id/fail
 * @desc    Mark a supply chain event as failed
 * @access  Private (Event performer or ADMIN)
 */
router.post(
  '/:id/fail',
  authenticateToken,
  validate(eventValidator.failEventValidator),
  eventController.failEvent
);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete a supply chain event (PENDING only)
 * @access  Private (Event performer or ADMIN)
 */
router.delete(
  '/:id',
  authenticateToken,
  validate(eventValidator.deleteEventValidator),
  eventController.deleteEvent
);

/**
 * @route   GET /api/products/:id/timeline
 * @desc    Get complete timeline for a product
 * @access  Private (All authenticated users)
 */
router.get(
  '/products/:id/timeline',
  authenticateToken,
  validate(eventValidator.getProductTimelineValidator),
  eventController.getProductTimeline
);

/**
 * @route   GET /api/products/:id/trace
 * @desc    Get complete traceability report for a product
 * @access  Private (All authenticated users)
 */
router.get(
  '/products/:id/trace',
  authenticateToken,
  validate(eventValidator.getTraceabilityReportValidator),
  eventController.getTraceabilityReport
);

export default router;
