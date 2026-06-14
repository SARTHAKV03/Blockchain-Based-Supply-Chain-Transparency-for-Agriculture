import { PrismaClient } from '@prisma/client';
import { hashPassword } from './src/utils/encryption';

const prisma = new PrismaClient();

async function createTestProduct() {
  try {
    console.log('Creating test producer and product...\n');

    // Create or get test producer
    const producerEmail = 'testproducer@agrichain.com';
    let producer = await prisma.user.findUnique({
      where: { email: producerEmail },
    });

    if (!producer) {
      const hashedPassword = await hashPassword('TestPass123!');
      producer = await prisma.user.create({
        data: {
          email: producerEmail,
          passwordHash: hashedPassword,
          firstName: 'Test',
          lastName: 'Producer',
          phone: '9876543210',
          role: 'PRODUCER',
          isVerified: true,
          isActive: true,
        },
      });
      console.log(`✅ Producer created: ${producer.email}`);
    } else {
      console.log(`✅ Using existing producer: ${producer.email}`);
    }

    // Generate unique identifiers
    const timestamp = Date.now();
    const batchNumber = `BATCH-${timestamp}`;
    const qrCode = `QR-${timestamp}`;

    // Create product
    const product = await prisma.product.create({
      data: {
        name: 'Fresh Organic Mangoes',
        productType: 'FRUITS',
        batchNumber: batchNumber,
        qrCode: qrCode,
        description: 'Premium quality organic mangoes harvested fresh from our farm',
        currentOwnerId: producer.id,
        producedBy: producer.id,
        status: 'READY_PRODUCT',
        farmName: 'Green Valley Organic Farm',
        farmerName: `${producer.firstName} ${producer.lastName}`,
        harvestDate: new Date(),
        farmLatitude: 19.0760,
        farmLongitude: 72.8777,
        farmingMethod: 'ORGANIC',
        qualityGrade: 'A',
      },
    });

    console.log(`✅ Product created successfully!`);
    console.log(`   ID: ${product.id}`);
    console.log(`   Name: ${product.name}`);
    console.log(`   Batch: ${product.batchNumber}`);
    console.log(`   Type: ${product.productType}`);
    console.log(`   Producer: ${producer.email}\n`);

    // Verify product can be queried
    const productsCount = await prisma.product.count({
      where: { producedBy: producer.id },
    });
    console.log(`✅ Total products for this producer: ${productsCount}`);

  } catch (error) {
    console.error('❌ Error creating test product:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createTestProduct()
  .then(() => {
    console.log('\n✅ Test product creation completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Failed to create test product:', error);
    process.exit(1);
  });
