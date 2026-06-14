import { PrismaClient, AddressType } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateAddressData {
  userId: string;
  fullName: string;
  phone: string;
  email?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  landmark?: string;
  addressType?: AddressType;
  isDefault?: boolean;
  latitude?: number;
  longitude?: number;
}

interface UpdateAddressData {
  fullName?: string;
  phone?: string;
  email?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  landmark?: string;
  addressType?: AddressType;
  isDefault?: boolean;
  latitude?: number;
  longitude?: number;
}

export class AddressService {
  /**
   * Create a new delivery address
   */
  async createAddress(data: CreateAddressData) {
    const { userId, isDefault, ...addressData } = data;

    // If this is set as default, unset other default addresses
    if (isDefault) {
      await prisma.deliveryAddress.updateMany({
        where: {
          userId,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    // Check if this is the first address for the user
    const existingCount = await prisma.deliveryAddress.count({
      where: { userId },
    });

    // If no addresses exist, make this the default
    const shouldBeDefault = isDefault || existingCount === 0;

    const address = await prisma.deliveryAddress.create({
      data: {
        userId,
        ...addressData,
        isDefault: shouldBeDefault,
      },
    });

    return address;
  }

  /**
   * List all delivery addresses for a user
   */
  async listAddresses(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [addresses, total] = await Promise.all([
      prisma.deliveryAddress.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.deliveryAddress.count({ where: { userId } }),
    ]);

    return {
      addresses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get address by ID
   */
  async getAddressById(addressId: string, userId: string) {
    const address = await prisma.deliveryAddress.findUnique({
      where: { id: addressId },
    });

    if (!address) {
      throw new Error('Address not found');
    }

    if (address.userId !== userId) {
      throw new Error('Unauthorized: You do not have access to this address');
    }

    return address;
  }

  /**
   * Update a delivery address
   */
  async updateAddress(
    addressId: string,
    userId: string,
    data: UpdateAddressData
  ) {
    // Check if address exists and belongs to user
    await this.getAddressById(addressId, userId);

    // If setting as default, unset other default addresses
    if (data.isDefault) {
      await prisma.deliveryAddress.updateMany({
        where: {
          userId,
          isDefault: true,
          id: { not: addressId },
        },
        data: {
          isDefault: false,
        },
      });
    }

    const updatedAddress = await prisma.deliveryAddress.update({
      where: { id: addressId },
      data,
    });

    return updatedAddress;
  }

  /**
   * Delete a delivery address
   */
  async deleteAddress(addressId: string, userId: string) {
    // Check if address exists and belongs to user
    const address = await this.getAddressById(addressId, userId);

    // Check if address is being used in any active orders
    const activeOrders = await prisma.order.count({
      where: {
        deliveryDetails: {
          addressLine1: address.addressLine1,
          city: address.city,
          zipCode: address.zipCode,
        },
        status: {
          notIn: ['DELIVERED', 'CANCELLED'],
        },
      },
    });

    if (activeOrders > 0) {
      throw new Error(
        'Cannot delete address: It is being used in active orders'
      );
    }

    // If deleting default address, set another address as default
    if (address.isDefault) {
      const otherAddress = await prisma.deliveryAddress.findFirst({
        where: {
          userId,
          id: { not: addressId },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (otherAddress) {
        await prisma.deliveryAddress.update({
          where: { id: otherAddress.id },
          data: { isDefault: true },
        });
      }
    }

    await prisma.deliveryAddress.delete({
      where: { id: addressId },
    });

    return { message: 'Address deleted successfully' };
  }

  /**
   * Get default address for a user
   */
  async getDefaultAddress(userId: string) {
    const address = await prisma.deliveryAddress.findFirst({
      where: {
        userId,
        isDefault: true,
      },
    });

    return address;
  }

  /**
   * Set an address as default
   */
  async setDefaultAddress(addressId: string, userId: string) {
    // Check if address exists and belongs to user
    await this.getAddressById(addressId, userId);

    // Unset other default addresses
    await prisma.deliveryAddress.updateMany({
      where: {
        userId,
        isDefault: true,
        id: { not: addressId },
      },
      data: {
        isDefault: false,
      },
    });

    // Set this address as default
    const updatedAddress = await prisma.deliveryAddress.update({
      where: { id: addressId },
      data: { isDefault: true },
    });

    return updatedAddress;
  }
}

export default new AddressService();
