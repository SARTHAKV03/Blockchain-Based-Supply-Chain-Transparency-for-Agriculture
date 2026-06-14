/**
 * Mock Data Seeder for Testing
 * Populates localStorage with sample products, harvests, batches, and quality inspections
 */

import { IProduct, IHarvest, ProductStatus, HarvestStatus, QualityGrade, ProductType } from '../types';
import { IQualityInspection, QualityInspectionStatus, QualityInspectionType, QualityScore } from '../types';
import { ProductBatch } from '../services/batchService';
import { ConsumerOrder, OrderStatus, PaymentStatus, PaymentMethod } from '../types/consumer';

export const seedMockData = () => {
  console.log('🌱 Seeding mock data...');

  // Clear existing data
  localStorage.removeItem('harvests');
  localStorage.removeItem('products');
  localStorage.removeItem('productBatches');
  localStorage.removeItem('qualityInspections');

  // Generate mock data
  const harvests = generateMockHarvests();
  const qualityInspections = generateMockQualityInspections(harvests);
  const products = generateMockProducts(harvests);
  const batches = generateMockBatches(products);
  const orders = generateMockOrders(products);

  // Save to localStorage
  localStorage.setItem('harvests', JSON.stringify(harvests));
  localStorage.setItem('qualityInspections', JSON.stringify(qualityInspections));
  localStorage.setItem('products', JSON.stringify(products));
  localStorage.setItem('productBatches', JSON.stringify(batches));
  localStorage.setItem('agrichain_orders', JSON.stringify(orders));

  console.log('✅ Mock data seeded successfully!');
  console.log(`   📦 ${products.length} products`);
  console.log(`   🌾 ${harvests.length} harvests`);
  console.log(`   📊 ${batches.length} batches`);
  console.log(`   ✅ ${qualityInspections.length} quality inspections`);
  console.log(`   🛒 ${orders.length} orders`);
  
  return { harvests, products, batches, qualityInspections, orders };
};

// Generate mock harvests
const generateMockHarvests = (): IHarvest[] => {
  const crops = [
    { type: ProductType.VEGETABLES, name: 'Tomatoes', unit: 'kg' },
    { type: ProductType.VEGETABLES, name: 'Carrots', unit: 'kg' },
    { type: ProductType.VEGETABLES, name: 'Potatoes', unit: 'kg' },
    { type: ProductType.FRUITS, name: 'Apples', unit: 'kg' },
    { type: ProductType.FRUITS, name: 'Oranges', unit: 'kg' },
    { type: ProductType.FRUITS, name: 'Bananas', unit: 'kg' },
    { type: ProductType.FRUITS, name: 'Strawberries', unit: 'kg' },
    { type: ProductType.VEGETABLES, name: 'Lettuce', unit: 'kg' },
    { type: ProductType.VEGETABLES, name: 'Cucumbers', unit: 'kg' },
    { type: ProductType.FRUITS, name: 'Mangoes', unit: 'kg' },
  ];

  const farms = [
    { name: 'Green Valley Farm', farmer: 'John Smith', organic: true },
    { name: 'Sunrise Organic Fields', farmer: 'Mary Johnson', organic: true },
    { name: 'Hilltop Orchards', farmer: 'David Brown', organic: false },
    { name: 'Riverside Gardens', farmer: 'Sarah Davis', organic: true },
    { name: 'Mountain View Farm', farmer: 'Michael Wilson', organic: false },
  ];

  const harvests: IHarvest[] = [];
  const now = new Date();

  crops.forEach((crop, index) => {
    const farm = farms[index % farms.length];
    const harvestDate = new Date(now);
    harvestDate.setDate(harvestDate.getDate() - (index * 3 + 5)); // Stagger harvest dates

    const harvest: IHarvest = {
      id: `harvest-${Date.now()}-${index}`,
      cropType: crop.type,
      harvestDate: harvestDate.toISOString().split('T')[0],
      quantity: Math.floor(Math.random() * 400) + 100, // 100-500 kg
      unit: crop.unit,
      fieldName: `Field ${String.fromCharCode(65 + (index % 5))}`,
      plotLocation: `Plot ${index + 1}`,
      qualityGrade: [QualityGrade.A, QualityGrade.A, QualityGrade.B, QualityGrade.B, QualityGrade.C][index % 5],
      notes: `Fresh ${crop.name.toLowerCase()} harvest from ${farm.name}`,
      status: HarvestStatus.CONVERTED,
      farmerId: 'user-123',
      farmerName: farm.farmer,
      farmName: farm.name,
      createdAt: harvestDate.toISOString(),
      updatedAt: new Date().toISOString(),
    };

    harvests.push(harvest);
  });

  return harvests;
};

// Generate mock quality inspections
const generateMockQualityInspections = (harvests: IHarvest[]): IQualityInspection[] => {
  return harvests.map((harvest, index) => {
    const inspectionDate = new Date(harvest.harvestDate);
    inspectionDate.setHours(inspectionDate.getHours() + 2);

    return {
      id: `inspection-${Date.now()}-${index}`,
      harvestId: harvest.id,
      productId: undefined,
      batchId: harvest.id,
      inspectorId: 'inspector-001',
      inspectionDate: inspectionDate.toISOString(),
      inspectionType: QualityInspectionType.HARVEST,
      status: QualityInspectionStatus.APPROVED,
      metrics: {
        appearance: QualityScore.EXCELLENT,
        freshness: QualityScore.EXCELLENT,
        size: QualityScore.GOOD,
        color: QualityScore.EXCELLENT,
        texture: QualityScore.GOOD,
        aroma: QualityScore.GOOD,
        overallGrade: harvest.qualityGrade,
        defectPercentage: Math.random() * 5,
        moistureContent: Math.random() * 20 + 60,
        pesticideResidues: false,
        organicCertified: harvest.farmName.includes('Organic'),
      },
      notes: 'Quality inspection passed. Product meets standards.',
      images: [],
      blockchainHash: `0x${Math.random().toString(36).substring(2, 15)}`,
      isBlockchainVerified: true,
      createdAt: inspectionDate.toISOString(),
      updatedAt: inspectionDate.toISOString(),
    };
  });
};

// Generate mock products from harvests
const generateMockProducts = (harvests: IHarvest[]): IProduct[] => {
  const productImages: Record<ProductType, string[]> = {
    [ProductType.VEGETABLES]: [
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400',
      'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=400',
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400',
    ],
    [ProductType.FRUITS]: [
      'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400',
      'https://images.unsplash.com/photo-1557800636-894a64c1696f?w=400',
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',
    ],
    [ProductType.GRAINS]: [
      'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400',
    ],
    [ProductType.DAIRY]: [
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
    ],
    [ProductType.MEAT]: [
      'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400',
    ],
    [ProductType.SEAFOOD]: [
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=400',
    ],
    [ProductType.PROCESSED_FOOD]: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
    ],
    [ProductType.BEVERAGES]: [
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
    ],
  };

  return harvests.map((harvest, index) => {
    const images = productImages[harvest.cropType as ProductType] || productImages[ProductType.VEGETABLES];
    const productName = harvest.cropType === ProductType.VEGETABLES 
      ? ['Tomatoes', 'Carrots', 'Potatoes', 'Lettuce', 'Cucumbers'][index % 5]
      : ['Apples', 'Oranges', 'Bananas', 'Strawberries', 'Mangoes'][index % 5];

    return {
      id: `product-${Date.now()}-${index}`,
      name: `Fresh ${productName}`,
      type: harvest.cropType as ProductType,
      batchNumber: `${productName.substring(0, 3).toUpperCase()}-${harvest.harvestDate.replace(/-/g, '')}-${harvest.qualityGrade}`,
      description: `Premium quality ${productName.toLowerCase()} harvested from ${harvest.farmName}. Grade ${harvest.qualityGrade} certified.`,
      images: [images[index % images.length]],
      origin: {
        farmName: harvest.farmName,
        farmerName: harvest.farmerName,
        harvestDate: harvest.harvestDate,
        coordinates: {
          latitude: 28.6139 + (Math.random() - 0.5) * 2,
          longitude: 77.2090 + (Math.random() - 0.5) * 2,
        },
        farmingMethod: harvest.farmName.includes('Organic') ? 'organic' : 'conventional',
        certifications: harvest.farmName.includes('Organic') ? ['Organic Certified', 'USDA Organic'] : ['Good Agricultural Practices'],
      },
      currentOwner: 'user-123',
      status: ProductStatus.PACKAGED,
      qrCode: `QR-${productName.substring(0, 3).toUpperCase()}-${index + 1}`,
      certifications: [],
      harvestId: harvest.id,
      qualityGrade: harvest.qualityGrade,
      producedBy: 'user-123',
      createdAt: new Date(harvest.harvestDate).toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [harvest.qualityGrade, harvest.farmName.includes('Organic') ? 'organic' : 'conventional'],
    };
  });
};

// Generate mock batches (ready for shipment)
const generateMockBatches = (products: IProduct[]): ProductBatch[] => {
  const batches: ProductBatch[] = [];
  
  // Create batches of 2-3 products each
  for (let i = 0; i < products.length; i += 2) {
    const batchProducts = products.slice(i, i + 2);
    const totalQuantity = batchProducts.reduce((sum, p) => sum + 150, 0); // Mock quantity
    const avgQuality = batchProducts[0].qualityGrade || 'B';
    
    const batch: ProductBatch = {
      id: `batch-${Date.now()}-${i}`,
      batchNumber: `BATCH-${new Date().getFullYear()}-${String(i + 1).padStart(3, '0')}`,
      products: batchProducts,
      totalQuantity,
      averageQualityGrade: avgQuality,
      status: i % 4 === 0 ? 'ready_for_shipment' : 'registered', // 25% ready for shipment
      createdBy: 'user-123',
      createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString(),
      updatedAt: new Date().toISOString(),
      notes: `Batch of ${batchProducts.length} products ready for distribution`,
      totalValue: totalQuantity * (50 + Math.random() * 50), // ₹50-100 per unit
      averageUnitPrice: 50 + Math.random() * 50,
      destinationType: i % 4 === 0 ? 'retail' : undefined,
      destination: i % 4 === 0 ? {
        name: 'Fresh Foods Market',
        address: '123 Market Street, Delhi',
        contactPerson: 'Rajesh Kumar',
        phone: '+91-9876543210',
        email: 'rajesh@freshfoods.com',
      } : undefined,
      shippingMethod: i % 4 === 0 ? 'ground' : undefined,
      estimatedShipDate: i % 4 === 0 ? new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() : undefined,
    };
    
    batches.push(batch);
  }
  
  return batches;
};

// Generate mock orders
const generateMockOrders = (products: IProduct[]): ConsumerOrder[] => {
  const orders: ConsumerOrder[] = [];
  const now = new Date();
  
  // Generate 5 orders with different statuses
  const orderStatuses = [
    OrderStatus.DELIVERED,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.PROCESSING,
    OrderStatus.CONFIRMED,
    OrderStatus.PENDING,
  ];
  
  orderStatuses.forEach((status, index) => {
    const orderDate = new Date(now);
    orderDate.setDate(orderDate.getDate() - (index * 3 + 2));
    
    const estimatedDelivery = new Date(orderDate);
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);
    
    // Select 2-3 products for this order
    const orderProducts = products.slice(index * 2, index * 2 + 2);
    
    const orderItems = orderProducts.map((product, itemIndex) => {
      const quantity = Math.floor(Math.random() * 3) + 1;
      const pricePerUnit = 50 + Math.random() * 100;
      
      return {
        id: `item-${Date.now()}-${index}-${itemIndex}`,
        productId: product.id,
        productName: product.name,
        productImage: product.images?.[0] || '',
        batchId: product.id,
        batchNumber: product.batchNumber,
        quantity,
        unit: 'kg',
        unitPrice: pricePerUnit,
        subtotal: quantity * pricePerUnit,
        farmName: product.origin.farmName,
      };
    });
    
    const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = subtotal * 0.05;
    const deliveryFee = subtotal > 500 ? 0 : 40;
    const total = subtotal + tax + deliveryFee;
    
    // Create tracking events based on status
    const trackingEvents = [];
    const statusProgression = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.PACKED,
      OrderStatus.SHIPPED,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED,
    ];
    
    const currentStatusIndex = statusProgression.indexOf(status);
    for (let i = 0; i <= currentStatusIndex; i++) {
      const eventDate = new Date(orderDate);
      eventDate.setHours(eventDate.getHours() + (i * 6));
      
      trackingEvents.push({
        id: `event-${Date.now()}-${index}-${i}`,
        status: statusProgression[i],
        timestamp: eventDate.toISOString(),
        location: getLocationForStatus(statusProgression[i]),
        description: getDescriptionForStatus(statusProgression[i]),
        updatedBy: i === 0 ? 'Customer' : 'System',
      });
    }
    
    const order: ConsumerOrder = {
      id: `order-${Date.now()}-${index}`,
      orderNumber: `AG${new Date().getFullYear().toString().slice(-2)}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(index + 1).padStart(4, '0')}`,
      customerId: 'user-consumer-123',
      customerName: 'John Consumer',
      items: orderItems,
      status,
      paymentStatus: status === OrderStatus.DELIVERED ? PaymentStatus.PAID : PaymentStatus.PENDING,
      paymentMethod: [PaymentMethod.UPI, PaymentMethod.CREDIT_CARD, PaymentMethod.CASH_ON_DELIVERY][index % 3],
      deliveryAddress: {
        id: `addr-${index}`,
        fullName: 'John Consumer',
        phone: '+91-9876543210',
        addressLine1: `${index + 1}/23, MG Road`,
        city: 'Bangalore',
        state: 'Karnataka',
        zipCode: '560001',
        addressType: 'home' as const,
        isDefault: index === 0,
      },
      orderDate: orderDate.toISOString(),
      estimatedDelivery: estimatedDelivery.toISOString(),
      actualDelivery: status === OrderStatus.DELIVERED ? new Date(orderDate.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      subtotal,
      tax,
      deliveryFee,
      discount: 0,
      total,
      trackingEvents,
    };
    
    orders.push(order);
  });
  
  return orders;
};

const getLocationForStatus = (status: OrderStatus): string => {
  const locations: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'Order Processing Center',
    [OrderStatus.CONFIRMED]: 'Warehouse - Bangalore',
    [OrderStatus.PROCESSING]: 'Fulfillment Center',
    [OrderStatus.PACKED]: 'Distribution Hub',
    [OrderStatus.SHIPPED]: 'In Transit',
    [OrderStatus.OUT_FOR_DELIVERY]: 'Bangalore Local Area',
    [OrderStatus.DELIVERED]: 'Delivery Address',
    [OrderStatus.CANCELLED]: 'Order Management',
    [OrderStatus.RETURNED]: 'Return Center',
    [OrderStatus.REFUNDED]: 'Refund Processing Center',
  };
  return locations[status] || 'Unknown';
};

const getDescriptionForStatus = (status: OrderStatus): string => {
  const descriptions: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'Order received and awaiting confirmation',
    [OrderStatus.CONFIRMED]: 'Order confirmed by seller',
    [OrderStatus.PROCESSING]: 'Your order is being prepared',
    [OrderStatus.PACKED]: 'Order packed and ready for dispatch',
    [OrderStatus.SHIPPED]: 'Order shipped and in transit',
    [OrderStatus.OUT_FOR_DELIVERY]: 'Order out for delivery to your address',
    [OrderStatus.DELIVERED]: 'Order delivered successfully',
    [OrderStatus.CANCELLED]: 'Order has been cancelled',
    [OrderStatus.RETURNED]: 'Order returned',
    [OrderStatus.REFUNDED]: 'Order refunded',
  };
  return descriptions[status] || 'Status updated';
};

// Export function to clear all data
export const clearMockData = () => {
  console.log('🗑️ Clearing all mock data...');
  localStorage.removeItem('harvests');
  localStorage.removeItem('products');
  localStorage.removeItem('productBatches');
  localStorage.removeItem('qualityInspections');
  localStorage.removeItem('agrichain_cart');
  localStorage.removeItem('favorites');
  console.log('✅ All data cleared!');
};

// Make it available globally for easy access from console
if (typeof window !== 'undefined') {
  (window as any).seedMockData = seedMockData;
  (window as any).clearMockData = clearMockData;
}
