import { Request, Response, NextFunction } from 'express';
import harvestService from '../services/harvest.service';
import logger from '../utils/logger';

export class HarvestController {
  /**
   * Create a new harvest
   */
  async createHarvest(req: Request, res: Response, next: NextFunction) {
    try {
      const harvest = await harvestService.createHarvest(
        req.user!.userId,
        req.body
      );

      logger.info(`New harvest created by user: ${req.user!.email}`);

      res.status(201).json({
        success: true,
        message: 'Harvest created successfully',
        data: harvest,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all harvests for the current farmer
   */
  async listHarvests(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await harvestService.listHarvests(
        req.user!.userId,
        req.query
      );

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single harvest by ID
   */
  async getHarvest(req: Request, res: Response, next: NextFunction) {
    try {
      const harvest = await harvestService.getHarvest(
        req.params.id,
        req.user!.userId
      );

      res.status(200).json({
        success: true,
        data: harvest,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a harvest
   */
  async updateHarvest(req: Request, res: Response, next: NextFunction) {
    try {
      const harvest = await harvestService.updateHarvest(
        req.params.id,
        req.user!.userId,
        req.body
      );

      logger.info(`Harvest updated: ${req.params.id} by ${req.user!.email}`);

      res.status(200).json({
        success: true,
        message: 'Harvest updated successfully',
        data: harvest,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a harvest
   */
  async deleteHarvest(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await harvestService.deleteHarvest(
        req.params.id,
        req.user!.userId
      );

      logger.info(`Harvest deleted: ${req.params.id} by ${req.user!.email}`);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new HarvestController();
