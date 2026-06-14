import { Request, Response, NextFunction } from 'express';
import addressService from '../services/address.service';
import logger from '../utils/logger';

/**
 * Create a new delivery address
 * POST /api/delivery-addresses
 */
export const createAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      fullName,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      landmark,
      addressType,
      isDefault,
      latitude,
      longitude,
    } = req.body;

    const addressData = {
      userId,
      fullName,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      landmark,
      addressType,
      isDefault,
      latitude,
      longitude,
    };

    const address = await addressService.createAddress(addressData);

    logger.info(`Delivery address created by user ${userId}`);

    res.status(201).json({
      message: 'Address created successfully',
      address,
    });
  } catch (error: any) {
    logger.error('Error creating address:', error);
    return next(error);
  }
};

/**
 * List all delivery addresses
 * GET /api/delivery-addresses
 */
export const listAddresses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await addressService.listAddresses(userId, page, limit);

    res.json(result);
  } catch (error: any) {
    logger.error('Error listing addresses:', error);
    return next(error);
  }
};

/**
 * Get address by ID
 * GET /api/delivery-addresses/:id
 */
export const getAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const address = await addressService.getAddressById(id, userId);

    res.json({ address });
  } catch (error: any) {
    logger.error('Error getting address:', error);
    if (error.message === 'Address not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Update a delivery address
 * PUT /api/delivery-addresses/:id
 */
export const updateAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      fullName,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      landmark,
      addressType,
      isDefault,
      latitude,
      longitude,
    } = req.body;

    const updateData = {
      fullName,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      landmark,
      addressType,
      isDefault,
      latitude,
      longitude,
    };

    // Remove undefined fields
    Object.keys(updateData).forEach(
      (key) => updateData[key as keyof typeof updateData] === undefined && delete updateData[key as keyof typeof updateData]
    );

    const address = await addressService.updateAddress(id, userId, updateData);

    logger.info(`Delivery address updated: ${id} by user ${userId}`);

    res.json({
      message: 'Address updated successfully',
      address,
    });
  } catch (error: any) {
    logger.error('Error updating address:', error);
    if (error.message === 'Address not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};

/**
 * Delete a delivery address
 * DELETE /api/delivery-addresses/:id
 */
export const deleteAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await addressService.deleteAddress(id, userId);

    logger.info(`Delivery address deleted: ${id} by user ${userId}`);

    res.json(result);
  } catch (error: any) {
    logger.error('Error deleting address:', error);
    if (error.message === 'Address not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.includes('Unauthorized') || error.message.includes('Cannot delete')) {
      return res.status(403).json({ error: error.message });
    }
    return next(error);
  }
};
