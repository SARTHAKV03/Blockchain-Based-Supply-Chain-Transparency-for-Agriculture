import prisma from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { HarvestStatus, QualityGrade, Prisma } from '@prisma/client';

interface CreateHarvestData {
  cropType: string;
  harvestDate: string;
  quantity: number;
  unit: string;
  fieldName: string;
  plotLocation?: string;
  qualityGrade?: QualityGrade;
  notes?: string;
}

interface UpdateHarvestData {
  cropType?: string;
  harvestDate?: string;
  quantity?: number;
  unit?: string;
  fieldName?: string;
  plotLocation?: string;
  qualityGrade?: QualityGrade;
  status?: HarvestStatus;
  notes?: string;
}

interface ListHarvestsQuery {
  page?: number;
  limit?: number;
  cropType?: string;
  status?: HarvestStatus;
  qualityGrade?: QualityGrade;
}

export class HarvestService {
  /**
   * Transform harvest data for frontend (convert enums to lowercase)
   */
  private transformHarvestForFrontend(harvest: any): any {
    if (!harvest) return harvest;
    
    // Transform single harvest
    if (!Array.isArray(harvest)) {
      return {
        ...harvest,
        status: harvest.status?.toLowerCase(),
        qualityGrade: harvest.qualityGrade?.toLowerCase(),
      };
    }
    
    // Transform array of harvests
    return harvest.map((h: any) => ({
      ...h,
      status: h.status?.toLowerCase(),
      qualityGrade: h.qualityGrade?.toLowerCase(),
    }));
  }

  /**
   * Create a new harvest
   */
  async createHarvest(farmerId: string, data: CreateHarvestData) {
    // Verify user is a producer
    const user = await prisma.user.findUnique({
      where: { id: farmerId },
    });

    if (!user || user.role !== 'PRODUCER') {
      throw new AppError('Only producers can create harvests', 403);
    }

    const harvest = await prisma.harvest.create({
      data: {
        farmerId,
        organizationId: user.organizationId,
        cropType: data.cropType,
        harvestDate: new Date(data.harvestDate),
        quantity: new Prisma.Decimal(data.quantity),
        unit: data.unit,
        fieldName: data.fieldName,
        plotLocation: data.plotLocation,
        qualityGrade: data.qualityGrade || QualityGrade.B,
        status: HarvestStatus.HARVESTED,
        notes: data.notes,
        totalConverted: new Prisma.Decimal(0),
      },
      include: {
        farmer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
    });

    return this.transformHarvestForFrontend(harvest);
  }

  /**
   * Get all harvests for a farmer with pagination and filters
   */
  async listHarvests(farmerId: string, query: ListHarvestsQuery) {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.HarvestWhereInput = {
      farmerId,
    };

    if (query.cropType) {
      where.cropType = {
        contains: query.cropType,
        mode: 'insensitive',
      };
    }

    if (query.status) {
      where.status = query.status.toUpperCase() as any; // Convert to uppercase for Prisma enum
    }

    if (query.qualityGrade) {
      where.qualityGrade = query.qualityGrade;
    }

    // Get total count
    const total = await prisma.harvest.count({ where });

    // Get harvests
    const harvests = await prisma.harvest.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        farmer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return {
      data: this.transformHarvestForFrontend(harvests),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get a single harvest by ID
   */
  async getHarvest(harvestId: string, farmerId: string) {
    const harvest = await prisma.harvest.findFirst({
      where: {
        id: harvestId,
        farmerId,
      },
      include: {
        farmer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            type: true,
            addressStreet: true,
            addressCity: true,
            addressState: true,
          },
        },
        products: {
          select: {
            id: true,
            name: true,
            batchNumber: true,
            status: true,
          },
        },
        qualityInspections: {
          select: {
            id: true,
            inspectionDate: true,
            overallGrade: true,
            status: true,
          },
          orderBy: {
            inspectionDate: 'desc',
          },
        },
      },
    });

    if (!harvest) {
      throw new AppError('Harvest not found', 404);
    }

    return this.transformHarvestForFrontend(harvest);
  }

  /**
   * Update a harvest
   */
  async updateHarvest(
    harvestId: string,
    farmerId: string,
    data: UpdateHarvestData
  ) {
    // Check if harvest exists and belongs to farmer
    const existingHarvest = await prisma.harvest.findFirst({
      where: {
        id: harvestId,
        farmerId,
      },
    });

    if (!existingHarvest) {
      throw new AppError('Harvest not found', 404);
    }

    const updateData: any = {};

    if (data.cropType) updateData.cropType = data.cropType;
    if (data.harvestDate) updateData.harvestDate = new Date(data.harvestDate);
    if (data.quantity) updateData.quantity = new Prisma.Decimal(data.quantity);
    if (data.unit) updateData.unit = data.unit;
    if (data.fieldName !== undefined) updateData.fieldName = data.fieldName;
    if (data.plotLocation !== undefined) updateData.plotLocation = data.plotLocation;
    if (data.qualityGrade) updateData.qualityGrade = data.qualityGrade;
    if (data.status) updateData.status = data.status.toUpperCase(); // Convert to uppercase for Prisma enum
    if (data.notes !== undefined) updateData.notes = data.notes;

    const harvest = await prisma.harvest.update({
      where: { id: harvestId },
      data: updateData,
      include: {
        farmer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return this.transformHarvestForFrontend(harvest);
  }

  /**
   * Delete a harvest
   */
  async deleteHarvest(harvestId: string, farmerId: string) {
    // Check if harvest exists and belongs to farmer
    const harvest = await prisma.harvest.findFirst({
      where: {
        id: harvestId,
        farmerId,
      },
      include: {
        products: true,
      },
    });

    if (!harvest) {
      throw new AppError('Harvest not found', 404);
    }

    // Check if harvest has products
    if (harvest.products.length > 0) {
      throw new AppError(
        'Cannot delete harvest with associated products. Delete products first.',
        400
      );
    }

    await prisma.harvest.delete({
      where: { id: harvestId },
    });

    return { message: 'Harvest deleted successfully' };
  }
}

export default new HarvestService();
