import { Request, Response, NextFunction } from 'express';
import * as eventService from '../services/event.service';
import { SupplyChainEventType, EventStatus } from '@prisma/client';

/**
 * Create a new supply chain event
 */
export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { productId, eventType, eventDate, location, latitude, longitude, description, metadata } = req.body;

    const event = await eventService.createEvent({
      productId,
      eventType: eventType as SupplyChainEventType,
      eventDate: new Date(eventDate),
      location,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
      description,
      metadata,
      performedBy: req.user!.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Supply chain event created successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * List supply chain events with filters
 */
export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const {
      page,
      limit,
      productId,
      eventType,
      status,
      startDate,
      endDate,
      performedBy,
      location,
    } = req.query;

    const result = await eventService.listEvents({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      productId: productId as string,
      eventType: eventType as SupplyChainEventType,
      status: status as EventStatus,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      performedBy: performedBy as string,
      location: location as string,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Get event statistics
 */
export async function getEventStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { startDate, endDate, productId } = req.query;

    const stats = await eventService.getEventStatistics({
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      productId: productId as string,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Get a single supply chain event
 */
export async function getEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    const event = await eventService.getEventById(id);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Update a supply chain event
 */
export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { status, description, location, latitude, longitude, metadata } = req.body;

    const event = await eventService.updateEvent(id, req.user!.userId, {
      status: status as EventStatus,
      description,
      location,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
      metadata,
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Complete a supply chain event
 */
export async function completeEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { blockchainTxHash, notes } = req.body;

    const event = await eventService.completeEvent(id, req.user!.userId, {
      blockchainTxHash,
      notes,
    });

    res.status(200).json({
      success: true,
      message: 'Event completed successfully',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Fail a supply chain event
 */
export async function failEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const event = await eventService.failEvent(id, req.user!.userId, reason);

    res.status(200).json({
      success: true,
      message: 'Event marked as failed',
      data: event,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Delete a supply chain event
 */
export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    await eventService.deleteEvent(id, req.user!.userId);

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Get product timeline
 */
export async function getProductTimeline(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    const timeline = await eventService.getProductTimeline(id);

    res.status(200).json({
      success: true,
      data: timeline,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * Get traceability report
 */
export async function getTraceabilityReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;

    const report = await eventService.getTraceabilityReport(id);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error: any) {
    next(error);
  }
}
