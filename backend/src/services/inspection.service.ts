import prisma from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { QualityInspectionStatus, QualityInspectionType, QualityGrade, UserRole } from '@prisma/client';
import logger from '../utils/logger';
import * as notificationService from './notification.service';

interface CreateInspectionInput {
  inspectionType: QualityInspectionType;
  harvestId?: string;
  productId?: string;
  batchId?: string;
  inspectionDate: Date | string;
  notes?: string;
}

interface UpdateInspectionInput {
  status?: QualityInspectionStatus;
  appearanceScore?: number;
  freshnessScore?: number;
  sizeScore?: number;
  colorScore?: number;
  textureScore?: number;
  aromaScore?: number;
  defectPercentage?: number;
  moistureContent?: number;
  sugarContent?: number;
  pesticideResidues?: boolean;
  organicCertified?: boolean;
  notes?: string;
}

interface CompleteInspectionInput {
  appearanceScore: number;
  freshnessScore: number;
  sizeScore: number;
  colorScore: number;
  textureScore: number;
  aromaScore: number;
  defectPercentage?: number;
  moistureContent?: number;
  sugarContent?: number;
  pesticideResidues?: boolean;
  organicCertified?: boolean;
  notes?: string;
}

interface ListInspectionsFilters {
  inspectorId?: string;
  inspectionType?: QualityInspectionType;
  status?: QualityInspectionStatus;
  harvestId?: string;
  productId?: string;
  batchId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  overallGrade?: QualityGrade;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface AddImageInput {
  imageUrl: string;
  imageType?: string;
}

/**
 * Calculate overall grade based on average score
 * Average 4.5-5.0 = PREMIUM
 * Average 3.5-4.4 = A
 * Average 2.5-3.4 = B
 * Average 1.0-2.4 = C
 */
const calculateGrade = (averageScore: number): QualityGrade => {
  if (averageScore >= 4.5) return QualityGrade.PREMIUM;
  if (averageScore >= 3.5) return QualityGrade.A;
  if (averageScore >= 2.5) return QualityGrade.B;
  return QualityGrade.C;
};

/**
 * Calculate average score from all quality parameters
 */
const calculateAverageScore = (scores: {
  appearanceScore: number;
  freshnessScore: number;
  sizeScore: number;
  colorScore: number;
  textureScore: number;
  aromaScore: number;
}): number => {
  const { appearanceScore, freshnessScore, sizeScore, colorScore, textureScore, aromaScore } = scores;
  const total = appearanceScore + freshnessScore + sizeScore + colorScore + textureScore + aromaScore;
  return total / 6;
};

/**
 * Create a new quality inspection
 */
export const createInspection = async (inspectorId: string, input: CreateInspectionInput) => {
  const { inspectionType, harvestId, productId, batchId, inspectionDate, notes } = input;

  return await prisma.$transaction(async (tx) => {
    // 1. Verify inspector role
    const inspector = await tx.user.findUnique({
      where: { id: inspectorId },
      select: { id: true, role: true, organizationId: true },
    });

    if (!inspector || inspector.role !== UserRole.INSPECTOR) {
      throw new AppError('Only inspectors can create inspections', 403);
    }

    // 2. Verify target exists based on inspection type
    let targetExists = false;
    if (inspectionType === QualityInspectionType.HARVEST && harvestId) {
      const harvest = await tx.harvest.findUnique({ where: { id: harvestId } });
      targetExists = !!harvest;
    } else if (inspectionType === QualityInspectionType.PRODUCT && productId) {
      const product = await tx.product.findUnique({ where: { id: productId } });
      targetExists = !!product;
    } else if (inspectionType === QualityInspectionType.BATCH && batchId) {
      const batch = await tx.productBatch.findUnique({ where: { id: batchId } });
      targetExists = !!batch;
    }

    if (!targetExists) {
      throw new AppError(`${inspectionType} not found`, 404);
    }

    // 3. Check if target already has a pending inspection
    const existingInspection = await tx.qualityInspection.findFirst({
      where: {
        inspectionType,
        ...(harvestId && { harvestId }),
        ...(productId && { productId }),
        ...(batchId && { batchId }),
        status: { in: [QualityInspectionStatus.PENDING, QualityInspectionStatus.IN_PROGRESS] },
      },
    });

    if (existingInspection) {
      throw new AppError('An active inspection already exists for this item', 409);
    }

    // 4. Create the inspection
    const inspection = await tx.qualityInspection.create({
      data: {
        inspectionType,
        harvestId: harvestId || null,
        productId: productId || null,
        batchId: batchId || null,
        inspectorId,
        organizationId: inspector.organizationId || null,
        inspectionDate: new Date(inspectionDate),
        status: QualityInspectionStatus.PENDING,
        isBlockchainVerified: false,
        notes,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: {
        inspector: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        harvest: {
          select: {
            id: true,
            cropType: true,
            quantity: true,
            unit: true,
            qualityGrade: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            productType: true,
            batchNumber: true,
            status: true,
          },
        },
        batch: {
          select: {
            id: true,
            batchName: true,
            batchCode: true,
            status: true,
            totalQuantity: true,
          },
        },
      },
    });

    logger.info(`Inspection created: ${inspection.id} for ${inspectionType} by inspector ${inspectorId}`);

    return inspection;
  });
};

/**
 * List inspections with filters
 */
export const listInspections = async (userId: string, userRole: UserRole, filters: ListInspectionsFilters) => {
  const {
    inspectorId,
    inspectionType,
    status,
    harvestId,
    productId,
    batchId,
    startDate,
    endDate,
    overallGrade,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = filters;

  // Build where clause
  const where: any = {};

  // If user is inspector, only show their inspections
  if (userRole === UserRole.INSPECTOR) {
    where.inspectorId = userId;
  } else if (inspectorId) {
    where.inspectorId = inspectorId;
  }

  if (inspectionType) where.inspectionType = inspectionType;
  if (status) where.status = status;
  if (harvestId) where.harvestId = harvestId;
  if (productId) where.productId = productId;
  if (batchId) where.batchId = batchId;
  if (overallGrade) where.overallGrade = overallGrade;

  if (startDate || endDate) {
    where.inspectionDate = {};
    if (startDate) where.inspectionDate.gte = new Date(startDate);
    if (endDate) where.inspectionDate.lte = new Date(endDate);
  }

  // Get total count
  const total = await prisma.qualityInspection.count({ where });

  // Get inspections
  const inspections = await prisma.qualityInspection.findMany({
    where,
    include: {
      inspector: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      harvest: {
        select: {
          id: true,
          cropType: true,
          quantity: true,
          unit: true,
          qualityGrade: true,
        },
      },
      product: {
        select: {
          id: true,
          name: true,
          productType: true,
          batchNumber: true,
        },
      },
      batch: {
        select: {
          id: true,
          batchName: true,
          batchCode: true,
          status: true,
        },
      },
      images: {
        select: {
          id: true,
          imageUrl: true,
          imageType: true,
          uploadedAt: true,
        },
      },
    },
    orderBy: { [sortBy]: sortOrder },
    skip: (page - 1) * limit,
    take: limit,
  });

  return {
    inspections,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get inspection by ID
 */
export const getInspectionById = async (inspectionId: string) => {
  const inspection = await prisma.qualityInspection.findUnique({
    where: { id: inspectionId },
    include: {
      inspector: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      },
      harvest: {
        select: {
          id: true,
          cropType: true,
          quantity: true,
          unit: true,
          qualityGrade: true,
          harvestDate: true,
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
      product: {
        select: {
          id: true,
          name: true,
          description: true,
          productType: true,
          batchNumber: true,
          status: true,
          farmName: true,
          farmerName: true,
        },
      },
      batch: {
        select: {
          id: true,
          batchName: true,
          batchCode: true,
          status: true,
          totalQuantity: true,
          unit: true,
        },
      },
      images: {
        select: {
          id: true,
          imageUrl: true,
          imageType: true,
          uploadedAt: true,
        },
        orderBy: {
          uploadedAt: 'asc',
        },
      },
    },
  });

  if (!inspection) {
    throw new AppError('Inspection not found', 404);
  }

  // Calculate average score if all scores are present
  let averageScore = null;
  if (
    inspection.appearanceScore &&
    inspection.freshnessScore &&
    inspection.sizeScore &&
    inspection.colorScore &&
    inspection.textureScore &&
    inspection.aromaScore
  ) {
    averageScore = calculateAverageScore({
      appearanceScore: inspection.appearanceScore,
      freshnessScore: inspection.freshnessScore,
      sizeScore: inspection.sizeScore,
      colorScore: inspection.colorScore,
      textureScore: inspection.textureScore,
      aromaScore: inspection.aromaScore,
    });
  }

  return {
    ...inspection,
    averageScore,
  };
};

/**
 * Update inspection
 */
export const updateInspection = async (
  inspectorId: string,
  inspectionId: string,
  input: UpdateInspectionInput
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check ownership
    const existingInspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: { id: true, inspectorId: true, status: true },
    });

    if (!existingInspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (existingInspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to update this inspection', 403);
    }

    // 2. Check if inspection can be updated
    if (existingInspection.status === QualityInspectionStatus.COMPLETED) {
      throw new AppError('Cannot update a completed inspection', 400);
    }

    if (existingInspection.status === QualityInspectionStatus.FAILED) {
      throw new AppError('Cannot update a failed inspection', 400);
    }

    // 3. Calculate grade if all scores are provided
    let overallGrade = null;
    if (
      input.appearanceScore &&
      input.freshnessScore &&
      input.sizeScore &&
      input.colorScore &&
      input.textureScore &&
      input.aromaScore
    ) {
      const averageScore = calculateAverageScore({
        appearanceScore: input.appearanceScore,
        freshnessScore: input.freshnessScore,
        sizeScore: input.sizeScore,
        colorScore: input.colorScore,
        textureScore: input.textureScore,
        aromaScore: input.aromaScore,
      });
      overallGrade = calculateGrade(averageScore);
    }

    // 4. Update inspection
    const inspection = await tx.qualityInspection.update({
      where: { id: inspectionId },
      data: {
        ...input,
        ...(overallGrade && { overallGrade }),
        updatedAt: new Date(),
      },
      include: {
        inspector: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        harvest: { select: { id: true, cropType: true, qualityGrade: true } },
        product: { select: { id: true, name: true, productType: true } },
        batch: { select: { id: true, batchName: true, batchCode: true } },
        images: true,
      },
    });

    logger.info(`Inspection updated: ${inspectionId} by inspector ${inspectorId}`);

    return inspection;
  });
};

/**
 * Complete inspection with final scores
 */
export const completeInspection = async (
  inspectorId: string,
  inspectionId: string,
  input: CompleteInspectionInput
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check ownership and status
    const existingInspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: {
        id: true,
        inspectorId: true,
        status: true,
        inspectionType: true,
        harvestId: true,
        productId: true,
        batchId: true,
      },
    });

    if (!existingInspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (existingInspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to complete this inspection', 403);
    }

    if (existingInspection.status === QualityInspectionStatus.COMPLETED) {
      throw new AppError('Inspection is already completed', 400);
    }

    if (existingInspection.status === QualityInspectionStatus.FAILED) {
      throw new AppError('Cannot complete a failed inspection', 400);
    }

    // 2. Calculate average score and grade
    const averageScore = calculateAverageScore({
      appearanceScore: input.appearanceScore,
      freshnessScore: input.freshnessScore,
      sizeScore: input.sizeScore,
      colorScore: input.colorScore,
      textureScore: input.textureScore,
      aromaScore: input.aromaScore,
    });

    const overallGrade = calculateGrade(averageScore);

    // 3. Update inspection to completed
    const inspection = await tx.qualityInspection.update({
      where: { id: inspectionId },
      data: {
        appearanceScore: input.appearanceScore,
        freshnessScore: input.freshnessScore,
        sizeScore: input.sizeScore,
        colorScore: input.colorScore,
        textureScore: input.textureScore,
        aromaScore: input.aromaScore,
        defectPercentage: input.defectPercentage || null,
        moistureContent: input.moistureContent || null,
        sugarContent: input.sugarContent || null,
        pesticideResidues: input.pesticideResidues || false,
        organicCertified: input.organicCertified || false,
        overallGrade,
        status: QualityInspectionStatus.COMPLETED,
        notes: input.notes || null,
        updatedAt: new Date(),
      },
      include: {
        inspector: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        harvest: true,
        product: true,
        batch: true,
        images: true,
      },
    });

    // 4. Update target's quality grade
    if (existingInspection.inspectionType === QualityInspectionType.HARVEST && existingInspection.harvestId) {
      await tx.harvest.update({
        where: { id: existingInspection.harvestId },
        data: { qualityGrade: overallGrade },
      });
    } else if (existingInspection.inspectionType === QualityInspectionType.PRODUCT && existingInspection.productId) {
      await tx.product.update({
        where: { id: existingInspection.productId },
        data: { qualityGrade: overallGrade },
      });
    } else if (existingInspection.inspectionType === QualityInspectionType.BATCH && existingInspection.batchId) {
      await tx.productBatch.update({
        where: { id: existingInspection.batchId },
        data: { qualityGrade: overallGrade },
      });
    }

    logger.info(
      `Inspection completed: ${inspectionId} with grade ${overallGrade} (avg: ${averageScore.toFixed(2)})`
    );

    // Determine the owner based on inspection type
    let ownerId: string | null = null;
    if (inspection.harvest) {
      ownerId = inspection.harvest.farmerId;
    } else if (inspection.product) {
      ownerId = inspection.product.currentOwnerId;
    } else if (inspection.batch) {
      ownerId = inspection.batch.createdBy;
    }

    // Send INSPECTION_COMPLETED notification to the owner
    if (ownerId) {
      notificationService.createNotification({
        userId: ownerId,
        type: 'INSPECTION_COMPLETED',
        title: 'Quality Inspection Completed',
        message: `Your ${existingInspection.inspectionType.toLowerCase()} inspection has been completed with grade ${overallGrade}`,
        data: {
          inspectionId,
          inspectionType: existingInspection.inspectionType,
          overallGrade,
          averageScore: averageScore.toFixed(2),
        },
        emailContext: {
          inspectionType: existingInspection.inspectionType,
          grade: overallGrade,
          averageScore: averageScore.toFixed(2),
          appearanceScore: input.appearanceScore,
          freshnessScore: input.freshnessScore,
          sizeScore: input.sizeScore,
          colorScore: input.colorScore,
          textureScore: input.textureScore,
          aromaScore: input.aromaScore,
          inspectorName: `${inspection.inspector.firstName} ${inspection.inspector.lastName}`,
          completionDate: new Date().toLocaleDateString(),
        },
      }).catch(err => console.error('Failed to send inspection notification:', err));
    }

    return {
      ...inspection,
      averageScore: parseFloat(averageScore.toFixed(2)),
    };
  });
};

/**
 * Fail an inspection
 */
export const failInspection = async (inspectorId: string, inspectionId: string, reason: string) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check ownership
    const existingInspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: { id: true, inspectorId: true, status: true, notes: true },
    });

    if (!existingInspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (existingInspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to fail this inspection', 403);
    }

    if (existingInspection.status === QualityInspectionStatus.COMPLETED) {
      throw new AppError('Cannot fail a completed inspection', 400);
    }

    // 2. Update inspection to failed
    const inspection = await tx.qualityInspection.update({
      where: { id: inspectionId },
      data: {
        status: QualityInspectionStatus.FAILED,
        notes: existingInspection.notes ? `${existingInspection.notes}\n\nFailed: ${reason}` : `Failed: ${reason}`,
        updatedAt: new Date(),
      },
      include: {
        inspector: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        harvest: { select: { id: true, cropType: true } },
        product: { select: { id: true, name: true } },
        batch: { select: { id: true, batchName: true } },
      },
    });

    logger.info(`Inspection failed: ${inspectionId} - Reason: ${reason}`);

    // Determine the owner based on inspection data
    let ownerId: string | null = null;
    const fullInspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      include: {
        harvest: { select: { farmerId: true } },
        product: { select: { currentOwnerId: true } },
        batch: { select: { createdBy: true } },
      },
    });

    if (fullInspection?.harvest) {
      ownerId = fullInspection.harvest.farmerId;
    } else if (fullInspection?.product) {
      ownerId = fullInspection.product.currentOwnerId;
    } else if (fullInspection?.batch) {
      ownerId = fullInspection.batch.createdBy;
    }

    // Send INSPECTION_FAILED notification to the owner
    if (ownerId) {
      notificationService.createNotification({
        userId: ownerId,
        type: 'INSPECTION_FAILED',
        title: 'Quality Inspection Failed',
        message: `Your inspection has failed: ${reason}`,
        data: {
          inspectionId,
          reason,
        },
        emailContext: {
          failureReason: reason,
          failureDate: new Date().toLocaleDateString(),
          inspectorName: `${inspection.inspector.firstName} ${inspection.inspector.lastName}`,
        },
      }).catch(err => console.error('Failed to send inspection failure notification:', err));
    }

    return inspection;
  });
};

/**
 * Add image to inspection
 */
export const addInspectionImage = async (inspectorId: string, inspectionId: string, input: AddImageInput) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check ownership
    const inspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: { id: true, inspectorId: true, status: true },
    });

    if (!inspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (inspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to add images to this inspection', 403);
    }

    // 2. Create image record
    const image = await tx.qualityInspectionImage.create({
      data: {
        inspectionId,
        imageUrl: input.imageUrl,
        imageType: input.imageType || null,
        uploadedAt: new Date(),
      },
    });

    logger.info(`Image added to inspection: ${inspectionId}`);

    return image;
  });
};

/**
 * Delete inspection image
 */
export const deleteInspectionImage = async (inspectorId: string, inspectionId: string, imageId: string) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check inspection ownership
    const inspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: { id: true, inspectorId: true, status: true },
    });

    if (!inspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (inspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to delete images from this inspection', 403);
    }

    if (inspection.status === QualityInspectionStatus.COMPLETED) {
      throw new AppError('Cannot delete images from a completed inspection', 400);
    }

    // 2. Check if image exists and belongs to this inspection
    const image = await tx.qualityInspectionImage.findUnique({
      where: { id: imageId },
      select: { id: true, inspectionId: true },
    });

    if (!image) {
      throw new AppError('Image not found', 404);
    }

    if (image.inspectionId !== inspectionId) {
      throw new AppError('Image does not belong to this inspection', 400);
    }

    // 3. Delete image
    await tx.qualityInspectionImage.delete({
      where: { id: imageId },
    });

    logger.info(`Image deleted from inspection: ${inspectionId}`);

    return { success: true, message: 'Image deleted successfully' };
  });
};

/**
 * Get all inspections for a specific target
 */
export const getInspectionsByTarget = async (
  targetType: QualityInspectionType,
  targetId: string
) => {
  const where: any = { inspectionType: targetType };

  if (targetType === QualityInspectionType.HARVEST) {
    where.harvestId = targetId;
  } else if (targetType === QualityInspectionType.PRODUCT) {
    where.productId = targetId;
  } else if (targetType === QualityInspectionType.BATCH) {
    where.batchId = targetId;
  }

  const inspections = await prisma.qualityInspection.findMany({
    where,
    include: {
      inspector: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      images: {
        select: {
          id: true,
          imageUrl: true,
          imageType: true,
          uploadedAt: true,
        },
      },
    },
    orderBy: {
      inspectionDate: 'desc',
    },
  });

  return inspections;
};

/**
 * Get inspector statistics
 */
export const getInspectorStatistics = async (inspectorId: string) => {
  // Total inspections
  const totalInspections = await prisma.qualityInspection.count({
    where: { inspectorId },
  });

  // Inspections by status
  const byStatus = await prisma.qualityInspection.groupBy({
    by: ['status'],
    where: { inspectorId },
    _count: true,
  });

  // Grade distribution
  const byGrade = await prisma.qualityInspection.groupBy({
    by: ['overallGrade'],
    where: {
      inspectorId,
      overallGrade: { not: null },
    },
    _count: true,
  });

  // Recent inspections
  const recentInspections = await prisma.qualityInspection.findMany({
    where: { inspectorId },
    take: 10,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      inspectionType: true,
      status: true,
      overallGrade: true,
      inspectionDate: true,
      createdAt: true,
    },
  });

  return {
    totalInspections,
    byStatus: byStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    byGrade: byGrade.map((g) => ({
      grade: g.overallGrade,
      count: g._count,
    })),
    recentInspections,
  };
};

/**
 * Delete inspection (only if PENDING)
 */
export const deleteInspection = async (inspectorId: string, inspectionId: string) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check ownership and status
    const inspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: { id: true, inspectorId: true, status: true },
    });

    if (!inspection) {
      throw new AppError('Inspection not found', 404);
    }

    if (inspection.inspectorId !== inspectorId) {
      throw new AppError('You do not have permission to delete this inspection', 403);
    }

    if (inspection.status !== QualityInspectionStatus.PENDING) {
      throw new AppError('Can only delete inspections with PENDING status', 400);
    }

    // 2. Delete associated images first
    await tx.qualityInspectionImage.deleteMany({
      where: { inspectionId },
    });

    // 3. Delete inspection
    await tx.qualityInspection.delete({
      where: { id: inspectionId },
    });

    logger.info(`Inspection deleted: ${inspectionId} by inspector ${inspectorId}`);

    return { success: true, message: 'Inspection deleted successfully' };
  });
};

/**
 * Calculate weighted final score (70% inspector, 30% farmer)
 */
const calculateWeightedScore = (
  inspectorScore: number,
  farmerScore: number
): number => {
  const weighted = (inspectorScore * 0.7) + (farmerScore * 0.3);
  return Math.round(weighted * 100) / 100; // Round to 2 decimals
};

/**
 * Determine quality grade from final score
 */
const determineGradeFromScore = (score: number): QualityGrade => {
  if (score >= 4.5) return QualityGrade.PREMIUM;
  if (score >= 3.5) return QualityGrade.A;
  if (score >= 2.5) return QualityGrade.B;
  return QualityGrade.C;
};

interface FarmerEvaluationInput {
  appearanceScore: number;
  freshnessScore: number;
  sizeScore: number;
  colorScore: number;
  textureScore: number;
  aromaScore: number;
  notes?: string;
}

/**
 * Add farmer evaluation (30% weight) to inspection
 */
export const addFarmerEvaluation = async (
  farmerId: string,
  inspectionId: string,
  input: FarmerEvaluationInput
) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Get inspection and verify it exists
    const inspection = await tx.qualityInspection.findUnique({
      where: { id: inspectionId },
      select: {
        id: true,
        status: true,
        productId: true,
        batchId: true,
        harvestId: true,
        appearanceScore: true,
        freshnessScore: true,
        sizeScore: true,
        colorScore: true,
        textureScore: true,
        aromaScore: true,
        farmerEvaluatedBy: true,
        product: {
          select: { currentOwnerId: true, producedBy: true }
        },
        batch: {
          select: { createdBy: true }
        },
        harvest: {
          select: { farmerId: true }
        }
      },
    });

    if (!inspection) {
      throw new AppError('Inspection not found', 404);
    }

    // 2. Verify farmer owns the product/batch/harvest
    let isOwner = false;
    if (inspection.productId && inspection.product) {
      isOwner = inspection.product.currentOwnerId === farmerId || 
                inspection.product.producedBy === farmerId;
    } else if (inspection.batchId && inspection.batch) {
      isOwner = inspection.batch.createdBy === farmerId;
    } else if (inspection.harvestId && inspection.harvest) {
      isOwner = inspection.harvest.farmerId === farmerId;
    }

    if (!isOwner) {
      throw new AppError('You can only evaluate your own products/batches/harvests', 403);
    }

    // 3. Check if inspection has inspector scores
    if (!inspection.appearanceScore || !inspection.freshnessScore || 
        !inspection.sizeScore || !inspection.colorScore || 
        !inspection.textureScore || !inspection.aromaScore) {
      throw new AppError('Inspector must complete evaluation first before farmer can add evaluation', 400);
    }

    // 4. Check if farmer already evaluated
    if (inspection.farmerEvaluatedBy) {
      throw new AppError('Farmer evaluation already submitted for this inspection', 409);
    }

    // 5. Check inspection is completed by inspector
    if (inspection.status !== QualityInspectionStatus.COMPLETED) {
      throw new AppError('Can only add farmer evaluation to completed inspections', 400);
    }

    // 6. Calculate inspector average score
    const inspectorAvgScore = calculateAverageScore({
      appearanceScore: inspection.appearanceScore,
      freshnessScore: inspection.freshnessScore,
      sizeScore: inspection.sizeScore,
      colorScore: inspection.colorScore,
      textureScore: inspection.textureScore,
      aromaScore: inspection.aromaScore,
    });

    // 7. Calculate farmer average score
    const farmerAvgScore = calculateAverageScore({
      appearanceScore: input.appearanceScore,
      freshnessScore: input.freshnessScore,
      sizeScore: input.sizeScore,
      colorScore: input.colorScore,
      textureScore: input.textureScore,
      aromaScore: input.aromaScore,
    });

    // 8. Calculate weighted final score (70% inspector + 30% farmer)
    const finalScore = calculateWeightedScore(inspectorAvgScore, farmerAvgScore);

    // 9. Determine final grade
    const finalGrade = determineGradeFromScore(finalScore);

    // 10. Update inspection with farmer evaluation
    const updatedInspection = await tx.qualityInspection.update({
      where: { id: inspectionId },
      data: {
        farmerAppearanceScore: input.appearanceScore,
        farmerFreshnessScore: input.freshnessScore,
        farmerSizeScore: input.sizeScore,
        farmerColorScore: input.colorScore,
        farmerTextureScore: input.textureScore,
        farmerAromaScore: input.aromaScore,
        farmerEvaluatedBy: farmerId,
        farmerEvaluatedAt: new Date(),
        farmerNotes: input.notes,
        finalScore,
        overallGrade: finalGrade,
        updatedAt: new Date(),
      },
      include: {
        inspector: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
          },
        },
        batch: {
          select: {
            id: true,
            batchName: true,
            batchCode: true,
          },
        },
        harvest: {
          select: {
            id: true,
            cropType: true,
          },
        },
      },
    });

    logger.info(`Farmer evaluation added to inspection ${inspectionId} by farmer ${farmerId}. Final score: ${finalScore}, Grade: ${finalGrade}`);

    return updatedInspection;
  });
};
