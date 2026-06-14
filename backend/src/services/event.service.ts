import { PrismaClient, SupplyChainEventType, EventStatus, UserRole } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient();

/**
 * Create a new supply chain event
 */
export async function createEvent(data: {
  productId: string;
  eventType: SupplyChainEventType;
  eventDate: Date;
  location?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  metadata?: any;
  performedBy: string;
}) {
  try {
    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      include: { producer: true },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // Verify user has permission
    const user = await prisma.user.findUnique({
      where: { id: data.performedBy },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Producers can create any event for their products
    if (product.producedBy !== data.performedBy && user.role !== UserRole.ADMIN) {
      // Allow DISTRIBUTOR and RETAILER roles to create events
      const allowedRoles: UserRole[] = [UserRole.PRODUCER, UserRole.DISTRIBUTOR, UserRole.RETAILER, UserRole.ADMIN];
      if (!allowedRoles.includes(user.role as UserRole)) {
        throw new Error('You do not have permission to create events for this product');
      }
    }

    // Check for duplicate active event
    const existingActiveEvent = await prisma.supplyChainEvent.findFirst({
      where: {
        productId: data.productId,
        eventType: data.eventType,
        status: {
          in: [EventStatus.PENDING, EventStatus.IN_PROGRESS],
        },
      },
    });

    if (existingActiveEvent) {
      throw new Error(`An active ${data.eventType} event already exists for this product`);
    }

    // Create the event
    const event = await prisma.supplyChainEvent.create({
      data: {
        productId: data.productId,
        eventType: data.eventType,
        eventDate: data.eventDate,
        location: data.location,
        latitude: data.latitude,
        longitude: data.longitude,
        description: data.description,
        metadata: data.metadata || {},
        performedBy: data.performedBy,
        status: EventStatus.PENDING,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
            productType: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    logger.info(`Supply chain event created: ${event.id} (${event.eventType})`);
    return event;
  } catch (error: any) {
    logger.error('Error creating supply chain event:', error);
    throw error;
  }
}

/**
 * List supply chain events with filters and pagination
 */
export async function listEvents(filters: {
  page?: number;
  limit?: number;
  productId?: string;
  eventType?: SupplyChainEventType;
  status?: EventStatus;
  startDate?: Date;
  endDate?: Date;
  performedBy?: string;
  location?: string;
}) {
  try {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters.productId) {
      where.productId = filters.productId;
    }

    if (filters.eventType) {
      where.eventType = filters.eventType;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.startDate || filters.endDate) {
      where.eventDate = {};
      if (filters.startDate) {
        where.eventDate.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.eventDate.lte = filters.endDate;
      }
    }

    if (filters.performedBy) {
      where.performedBy = filters.performedBy;
    }

    if (filters.location) {
      where.location = {
        contains: filters.location,
        mode: 'insensitive',
      };
    }

    const total = await prisma.supplyChainEvent.count({ where });

    const events = await prisma.supplyChainEvent.findMany({
      where,
      skip,
      take: limit,
      orderBy: { eventDate: 'desc' },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
            productType: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    logger.error('Error listing supply chain events:', error);
    throw error;
  }
}

/**
 * Get a single supply chain event by ID
 */
export async function getEventById(eventId: string) {
  try {
    const event = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
            productType: true,
            status: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    if (!event) {
      throw new Error('Event not found');
    }

    return event;
  } catch (error: any) {
    logger.error('Error getting supply chain event:', error);
    throw error;
  }
}

/**
 * Update a supply chain event
 */
export async function updateEvent(
  eventId: string,
  userId: string,
  data: {
    status?: EventStatus;
    description?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
    metadata?: any;
  }
) {
  try {
    const existingEvent = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      throw new Error('Event not found');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (existingEvent.performedBy !== userId && user.role !== UserRole.ADMIN) {
      throw new Error('You do not have permission to update this event');
    }

    if (existingEvent.status === EventStatus.COMPLETED || existingEvent.status === EventStatus.FAILED) {
      throw new Error('Cannot update a completed or failed event');
    }

    const updatedEvent = await prisma.supplyChainEvent.update({
      where: { id: eventId },
      data: {
        status: data.status,
        description: data.description,
        location: data.location,
        latitude: data.latitude,
        longitude: data.longitude,
        metadata: data.metadata,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info(`Supply chain event updated: ${eventId}`);
    return updatedEvent;
  } catch (error: any) {
    logger.error('Error updating supply chain event:', error);
    throw error;
  }
}

/**
 * Complete a supply chain event
 */
export async function completeEvent(
  eventId: string,
  userId: string,
  data: {
    blockchainTxHash?: string;
    notes?: string;
  }
) {
  try {
    const existingEvent = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      throw new Error('Event not found');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (existingEvent.performedBy !== userId && user.role !== UserRole.ADMIN) {
      throw new Error('You do not have permission to complete this event');
    }

    if (existingEvent.status !== EventStatus.PENDING && existingEvent.status !== EventStatus.IN_PROGRESS) {
      throw new Error('Only pending or in-progress events can be completed');
    }

    const updatedDescription = data.notes 
      ? `${existingEvent.description || ''}\n\nCompleted: ${data.notes}`.trim()
      : existingEvent.description;

    const completedEvent = await prisma.supplyChainEvent.update({
      where: { id: eventId },
      data: {
        status: EventStatus.COMPLETED,
        blockchainTxHash: data.blockchainTxHash || null,
        description: updatedDescription,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // TODO: Phase 10 - Add blockchain recording service call here
    logger.info(`Supply chain event completed: ${eventId}`);
    return completedEvent;
  } catch (error: any) {
    logger.error('Error completing supply chain event:', error);
    throw error;
  }
}

/**
 * Fail a supply chain event
 */
export async function failEvent(
  eventId: string,
  userId: string,
  reason: string
) {
  try {
    const existingEvent = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      throw new Error('Event not found');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (existingEvent.performedBy !== userId && user.role !== UserRole.ADMIN) {
      throw new Error('You do not have permission to fail this event');
    }

    if (existingEvent.status !== EventStatus.PENDING && existingEvent.status !== EventStatus.IN_PROGRESS) {
      throw new Error('Only pending or in-progress events can be failed');
    }

    const updatedDescription = `${existingEvent.description || ''}\n\nFailed: ${reason}`.trim();

    const failedEvent = await prisma.supplyChainEvent.update({
      where: { id: eventId },
      data: {
        status: EventStatus.FAILED,
        description: updatedDescription,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
          },
        },
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info(`Supply chain event failed: ${eventId}`);
    return failedEvent;
  } catch (error: any) {
    logger.error('Error failing supply chain event:', error);
    throw error;
  }
}

/**
 * Get complete product timeline
 */
export async function getProductTimeline(productId: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        batchNumber: true,
        productType: true,
        status: true,
      },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const events = await prisma.supplyChainEvent.findMany({
      where: { productId },
      orderBy: { eventDate: 'asc' },
      include: {
        performer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    return {
      product,
      events,
      totalEvents: events.length,
    };
  } catch (error: any) {
    logger.error('Error getting product timeline:', error);
    throw error;
  }
}

/**
 * Get complete traceability report for a product
 */
export async function getTraceabilityReport(productId: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        producer: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        harvest: {
          include: {
            farmer: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        batches: {
          include: {
            batch: {
              select: {
                id: true,
                batchName: true,
                batchCode: true,
                status: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const supplyChainEvents = await prisma.supplyChainEvent.findMany({
      where: { productId },
      orderBy: { eventDate: 'asc' },
      include: {
        performer: {
          select: {
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    const qualityInspections = await prisma.qualityInspection.findMany({
      where: {
        productId: productId,
        inspectionType: 'PRODUCT' as any,
      },
      orderBy: { inspectionDate: 'asc' },
      include: {
        inspector: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    const eventsWithBlockchain = supplyChainEvents.filter(e => e.blockchainTxHash);
    const blockchainVerification = {
      isVerified: eventsWithBlockchain.length > 0,
      transactionCount: eventsWithBlockchain.length,
      lastVerified: eventsWithBlockchain.length > 0 
        ? eventsWithBlockchain[eventsWithBlockchain.length - 1].updatedAt
        : null,
    };

    return {
      product: {
        id: product.id,
        name: product.name,
        productType: product.productType,
        batchNumber: product.batchNumber,
        status: product.status,
        createdAt: product.createdAt,
        producer: product.producer,
      },
      harvest: product.harvest ? {
        id: product.harvest.id,
        cropType: product.harvest.cropType,
        harvestDate: product.harvest.harvestDate,
        quantity: product.harvest.quantity,
        unit: product.harvest.unit,
        qualityGrade: product.harvest.qualityGrade,
        fieldName: product.harvest.fieldName,
        farmer: product.harvest.farmer,
      } : null,
      batches: product.batches.map((bp: any) => bp.batch),
      qualityInspections: qualityInspections.map(inspection => ({
        id: inspection.id,
        inspectionDate: inspection.inspectionDate,
        overallGrade: inspection.overallGrade,
        status: inspection.status,
        inspector: `${inspection.inspector.firstName} ${inspection.inspector.lastName}`,
      })),
      supplyChainEvents: supplyChainEvents.map(event => ({
        eventType: event.eventType,
        eventDate: event.eventDate,
        location: event.location,
        latitude: event.latitude,
        longitude: event.longitude,
        status: event.status,
        blockchainTxHash: event.blockchainTxHash,
        performer: `${event.performer.firstName} ${event.performer.lastName}`,
        description: event.description,
      })),
      blockchainVerification,
    };
  } catch (error: any) {
    logger.error('Error generating traceability report:', error);
    throw error;
  }
}

/**
 * Delete a supply chain event
 */
export async function deleteEvent(eventId: string, userId: string) {
  try {
    const existingEvent = await prisma.supplyChainEvent.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      throw new Error('Event not found');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (existingEvent.performedBy !== userId && user.role !== UserRole.ADMIN) {
      throw new Error('You do not have permission to delete this event');
    }

    if (existingEvent.status !== EventStatus.PENDING) {
      throw new Error('Only pending events can be deleted');
    }

    await prisma.supplyChainEvent.delete({
      where: { id: eventId },
    });

    logger.info(`Supply chain event deleted: ${eventId}`);
    return { success: true };
  } catch (error: any) {
    logger.error('Error deleting supply chain event:', error);
    throw error;
  }
}

/**
 * Get event statistics
 */
export async function getEventStatistics(filters: {
  startDate?: Date;
  endDate?: Date;
  productId?: string;
}) {
  try {
    const where: any = {};

    if (filters.productId) {
      where.productId = filters.productId;
    }

    if (filters.startDate || filters.endDate) {
      where.eventDate = {};
      if (filters.startDate) {
        where.eventDate.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.eventDate.lte = filters.endDate;
      }
    }

    const totalEvents = await prisma.supplyChainEvent.count({ where });

    const byType = await prisma.supplyChainEvent.groupBy({
      by: ['eventType'],
      where,
      _count: true,
    });

    const byStatus = await prisma.supplyChainEvent.groupBy({
      by: ['status'],
      where,
      _count: true,
    });

    const recentEvents = await prisma.supplyChainEvent.findMany({
      where,
      orderBy: { eventDate: 'desc' },
      take: 5,
      select: {
        id: true,
        eventType: true,
        eventDate: true,
        status: true,
        product: {
          select: {
            name: true,
            batchNumber: true,
          },
        },
      },
    });

    return {
      totalEvents,
      byType: byType.map(item => ({
        eventType: item.eventType,
        count: item._count,
      })),
      byStatus: byStatus.map(item => ({
        status: item.status,
        count: item._count,
      })),
      recentEvents,
    };
  } catch (error: any) {
    logger.error('Error getting event statistics:', error);
    throw error;
  }
}
