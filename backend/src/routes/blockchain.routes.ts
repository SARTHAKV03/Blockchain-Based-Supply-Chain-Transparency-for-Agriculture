import { Router } from 'express';
import * as blockchainController from '../controllers/blockchain.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { param, body, query } from 'express-validator';
import { validate } from '../middleware/validate.middleware';

const router = Router();

// ============================================
// PUBLIC ROUTES - No authentication required
// ============================================

// Health check
router.get('/health', blockchainController.healthCheck);

// Network information
router.get('/network', blockchainController.getNetworkInfo);

// Verify product (public - for consumers)
router.get(
  '/verify/product/:id',
  validate([param('id').isUUID().withMessage('Invalid product ID')]),
  blockchainController.verifyProduct
);

// Get product from blockchain (public)
router.get(
  '/product/:id',
  validate([param('id').isString().withMessage('Invalid product ID')]),
  blockchainController.getProductFromBlockchain
);

// Get product history/timeline (public)
router.get(
  '/product/:id/history',
  validate([param('id').isString().withMessage('Invalid product ID')]),
  blockchainController.getProductHistory
);

// Get batch from blockchain (public)
router.get(
  '/batch/:id',
  validate([param('id').isString().withMessage('Invalid batch ID')]),
  blockchainController.getBatchFromBlockchain
);

// Get transaction details (public)
router.get(
  '/transaction/:txHash',
  validate([param('txHash').isString().withMessage('Invalid transaction hash')]),
  blockchainController.getTransaction
);

// ============================================
// QR CODE ROUTES (PUBLIC)
// ============================================

// Generate QR code for product (public)
router.get(
  '/qr/product/:id',
  validate([param('id').isUUID().withMessage('Invalid product ID')]),
  blockchainController.generateProductQR
);

// Verify QR code data (public)
router.post(
  '/verify/qr',
  validate([body('qrData').isString().notEmpty().withMessage('QR data is required')]),
  blockchainController.verifyQRCode
);

// Get QR information (public)
router.get(
  '/qr/info/:id',
  validate([param('id').isUUID().withMessage('Invalid product ID')]),
  blockchainController.getQRInfo
);

// ============================================
// PROTECTED ROUTES - Authentication required
// ============================================

// All routes below require authentication
router.use(authenticateToken);

// ============================================
// PRODUCER ROUTES - Product/Batch registration
// ============================================

// Register product on blockchain (PRODUCER only)
router.post(
  '/register/product/:id',
  authorizeRoles('PRODUCER'),
  validate([param('id').isUUID().withMessage('Invalid product ID')]),
  blockchainController.registerProduct
);

// Register batch on blockchain (PRODUCER only)
router.post(
  '/register/batch/:id',
  authorizeRoles('PRODUCER'),
  validate([param('id').isUUID().withMessage('Invalid batch ID')]),
  blockchainController.registerBatch
);

// Record supply chain event (PRODUCER, DISTRIBUTOR, or ADMIN)
router.post(
  '/event/:eventId',
  authorizeRoles('PRODUCER', 'DISTRIBUTOR', 'ADMIN'),
  validate([
    param('eventId').isUUID().withMessage('Invalid event ID'),
  ]),
  blockchainController.recordEvent
);

// ============================================
// QUERY ROUTES - All authenticated users
// ============================================

// Get entity transactions
router.get(
  '/transactions/:entityId',
  validate([
    param('entityId').isUUID().withMessage('Invalid entity ID'),
    query('entityType').optional().isIn(['PRODUCT', 'BATCH', 'EVENT']).withMessage('Invalid entity type'),
  ]),
  blockchainController.getEntityTransactions
);

// Regenerate all QR codes (ADMIN only)
router.post(
  '/qr/regenerate-all',
  authorizeRoles('ADMIN'),
  blockchainController.regenerateAllQRCodes
);

// ============================================================================
// MONITORING & DASHBOARD ROUTES
// ============================================================================

// Get blockchain statistics (public)
router.get('/statistics', blockchainController.getStatistics);

// Get recent transactions (ADMIN only)
router.get(
  '/transactions/recent',
  authenticateToken,
  authorizeRoles('ADMIN'),
  blockchainController.getRecentTransactions
);

// Get complete dashboard (ADMIN only)
router.get(
  '/dashboard',
  authenticateToken,
  authorizeRoles('ADMIN'),
  blockchainController.getDashboard
);

// Get transaction details by hash (public)
router.get('/transactions/:txHash', blockchainController.getTransactionDetailsByHash);

// Get blockchain alerts (ADMIN only)
router.get(
  '/alerts',
  authenticateToken,
  authorizeRoles('ADMIN'),
  blockchainController.getAlerts
);

// Get statistics by date range (ADMIN only)
router.get(
  '/statistics/range',
  authenticateToken,
  authorizeRoles('ADMIN'),
  blockchainController.getStatisticsByDateRange
);

export default router;
