import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import http from 'http';

// Import configurations
import './config/database';
import './config/redis';
import logger from './utils/logger';

// Import socket server
import { initializeSocketServer } from './sockets/notification.socket';

// Import routes
import authRoutes from './routes/auth.routes';
import harvestRoutes from './routes/harvest.routes';
import productRoutes from './routes/product.routes';
import batchRoutes from './routes/batch.routes';
import inspectionRoutes from './routes/inspection.routes';
import eventRoutes from './routes/event.routes';
import orderRoutes from './routes/order.routes';
import addressRoutes from './routes/address.routes';
import notificationRoutes from './routes/notification.routes';
import blockchainRoutes from './routes/blockchain.routes';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app: Application = express();
const server = http.createServer(app);

// Environment variables
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Middleware
app.use(helmet());
app.use(cors({
  origin: CORS_ORIGIN,
  credentials: true
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API root
app.get('/api', (_req, res) => {
  res.json({
    message: 'AgriChain Backend API',
    version: '1.0.0',
    status: 'running'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/harvests', harvestRoutes);
app.use('/api/products', productRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/delivery-addresses', addressRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/blockchain', blockchainRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Initialize Socket.IO server for real-time notifications
initializeSocketServer(server);

// Start server
server.listen(PORT, () => {
  logger.info(`🚀 Server is running on http://localhost:${PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV}`);
  logger.info(`🔗 CORS enabled for: ${CORS_ORIGIN}`);
  logger.info(`🔔 WebSocket server initialized for notifications`);
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 CORS enabled for: ${CORS_ORIGIN}`);
  console.log(`🔔 WebSocket server initialized for notifications`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

export { app, server };
