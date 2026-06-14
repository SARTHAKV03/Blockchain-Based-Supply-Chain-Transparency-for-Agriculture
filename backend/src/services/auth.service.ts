import prisma from '../config/database';
import redis, { isRedisConnected } from '../config/redis';
import { hashPassword, comparePassword } from '../utils/encryption';
import { generateTokens, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../middleware/error.middleware';
import { UserRole } from '@prisma/client';

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 409);
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role,
        isVerified: false,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token in Redis with 7 days expiry (if Redis is available)
    if (isRedisConnected) {
      try {
        await redis.setex(
          `refresh_token:${user.id}`,
          7 * 24 * 60 * 60,
          tokens.refreshToken
        );
      } catch (error) {
        console.warn('⚠️  Failed to store refresh token in Redis:', error);
      }
    }

    return { user, tokens };
  }

  /**
   * Login user
   */
  async login(data: LoginData) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated', 403);
    }

    // Verify password
    const isPasswordValid = await comparePassword(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store refresh token in Redis (if available)
    if (isRedisConnected) {
      try {
        await redis.setex(
          `refresh_token:${user.id}`,
          7 * 24 * 60 * 60,
          tokens.refreshToken
        );
      } catch (error) {
        console.warn('⚠️  Failed to store refresh token in Redis:', error);
      }
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        isActive: user.isActive,
        profileImageUrl: user.profileImageUrl,
        organizationId: user.organizationId,
        createdAt: user.createdAt,
      },
      tokens,
    };
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Check if refresh token exists in Redis (if Redis is available)
      if (isRedisConnected) {
        const storedToken = await redis.get(`refresh_token:${decoded.userId}`);

        if (!storedToken || storedToken !== refreshToken) {
          throw new AppError('Invalid refresh token', 401);
        }
      }

      // Get user
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new AppError('User not found or inactive', 401);
      }

      // Generate new tokens
      const tokens = generateTokens({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      // Update refresh token in Redis (if available)
      if (isRedisConnected) {
        try {
          await redis.setex(
            `refresh_token:${user.id}`,
            7 * 24 * 60 * 60,
            tokens.refreshToken
          );
        } catch (error) {
          console.warn('⚠️  Failed to update refresh token in Redis:', error);
        }
      }

      return tokens;
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401);
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string) {
    // Delete refresh token from Redis (if available)
    if (isRedisConnected) {
      try {
        await redis.del(`refresh_token:${userId}`);
      } catch (error) {
        console.warn('⚠️  Failed to delete refresh token from Redis:', error);
      }
    }
    return { message: 'Logged out successfully' };
  }

  /**
   * Get current user profile
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isVerified: true,
        isActive: true,
        profileImageUrl: true,
        organizationId: true,
        organization: {
          select: {
            id: true,
            name: true,
            type: true,
            isVerified: true,
          },
        },
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }
}

export default new AuthService();
