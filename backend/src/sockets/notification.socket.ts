import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyAccessToken } from '../utils/jwt';
import logger from '../utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let io: SocketIOServer;

/**
 * Initialize Socket.IO server for real-time notifications
 */
export const initializeSocketServer = (httpServer: HTTPServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        logger.warn('Socket connection rejected: No token provided');
        return next(new Error('Authentication required'));
      }

      // Verify JWT token
      const decoded = verifyAccessToken(token);

      if (!decoded || !decoded.userId) {
        logger.warn('Socket connection rejected: Invalid token');
        return next(new Error('Invalid token'));
      }

      // Attach user info to socket
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;

      logger.info(`Socket authenticated: User ${decoded.userId} (${decoded.role})`);
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId;
    const userRole = socket.userRole;

    logger.info(`Client connected: Socket ${socket.id}, User ${userId} (${userRole})`);

    // Join user-specific room for targeted notifications
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info(`User ${userId} joined room: user:${userId}`);
    }

    // Join role-specific room (e.g., all inspectors)
    if (userRole) {
      socket.join(`role:${userRole}`);
      logger.info(`User ${userId} joined room: role:${userRole}`);
    }

    // Handle client events
    socket.on('notification:mark-read', async (data: { notificationId: string }) => {
      try {
        logger.info(`Notification marked as read: ${data.notificationId} by user ${userId}`);
        // Emit confirmation back to client
        socket.emit('notification:read-confirmed', { notificationId: data.notificationId });
      } catch (error) {
        logger.error('Error marking notification as read:', error);
        socket.emit('error', { message: 'Failed to mark notification as read' });
      }
    });

    socket.on('notification:delete', async (data: { notificationId: string }) => {
      try {
        logger.info(`Notification deleted: ${data.notificationId} by user ${userId}`);
        socket.emit('notification:delete-confirmed', { notificationId: data.notificationId });
      } catch (error) {
        logger.error('Error deleting notification:', error);
        socket.emit('error', { message: 'Failed to delete notification' });
      }
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      logger.info(`Client disconnected: Socket ${socket.id}, User ${userId}, Reason: ${reason}`);
    });

    // Handle connection errors
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${userId}:`, error);
    });

    // Send welcome message
    socket.emit('connected', {
      message: 'Connected to notification server',
      userId,
      userRole,
      timestamp: new Date().toISOString(),
    });
  });

  logger.info('Socket.IO notification server initialized');
  return io;
};

/**
 * Get Socket.IO server instance
 */
export const getSocketServer = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO server not initialized. Call initializeSocketServer first.');
  }
  return io;
};

/**
 * Emit notification to a specific user
 */
export const emitNotificationToUser = (
  userId: string,
  event: string,
  data: any
): void => {
  try {
    if (!io) {
      logger.warn('Cannot emit notification: Socket.IO not initialized');
      return;
    }

    io.to(`user:${userId}`).emit(event, data);
    logger.info(`Notification emitted to user ${userId}: ${event}`);
  } catch (error) {
    logger.error(`Failed to emit notification to user ${userId}:`, error);
  }
};

/**
 * Emit notification to all users with a specific role
 */
export const emitNotificationToRole = (
  role: string,
  event: string,
  data: any
): void => {
  try {
    if (!io) {
      logger.warn('Cannot emit notification: Socket.IO not initialized');
      return;
    }

    io.to(`role:${role}`).emit(event, data);
    logger.info(`Notification emitted to role ${role}: ${event}`);
  } catch (error) {
    logger.error(`Failed to emit notification to role ${role}:`, error);
  }
};

/**
 * Broadcast notification to all connected clients
 */
export const broadcastNotification = (event: string, data: any): void => {
  try {
    if (!io) {
      logger.warn('Cannot broadcast notification: Socket.IO not initialized');
      return;
    }

    io.emit(event, data);
    logger.info(`Notification broadcasted: ${event}`);
  } catch (error) {
    logger.error('Failed to broadcast notification:', error);
  }
};

/**
 * Get count of connected clients for a user
 */
export const getUserConnectionCount = (userId: string): number => {
  try {
    if (!io) {
      return 0;
    }

    const room = io.sockets.adapter.rooms.get(`user:${userId}`);
    return room ? room.size : 0;
  } catch (error) {
    logger.error(`Failed to get connection count for user ${userId}:`, error);
    return 0;
  }
};

/**
 * Check if user is currently connected
 */
export const isUserConnected = (userId: string): boolean => {
  return getUserConnectionCount(userId) > 0;
};
