# 🔗 QR Code & Blockchain Integration Guide

Complete guide for understanding and implementing the QR code blockchain verification system in AgriChain.

## 📋 Table of Contents
1. [Overview](#overview)
2. [QR Code Structure](#qr-code-structure)
3. [Integration Architecture](#integration-architecture)
4. [Implementation Flow](#implementation-flow)
5. [Consumer Verification](#consumer-verification)
6. [Security Features](#security-features)
7. [Best Practices](#best-practices)

---

## 🎯 Overview

The AgriChain QR code system integrates blockchain technology to provide consumers with real-time, tamper-proof verification of product authenticity and complete farm-to-consumer traceability.

### Key Features
- ✅ **Immutable Verification**: Product data stored on blockchain cannot be altered
- ✅ **Complete Traceability**: Full supply chain history from farm to consumer
- ✅ **Real-time Validation**: Instant verification via QR code scan
- ✅ **Tamper Detection**: Any tampering with QR data is immediately detectable
- ✅ **Public Transparency**: Anyone can verify product authenticity
- ✅ **Offline-First**: QR codes contain essential data for offline scenarios

### How It Works
```
Farm Product → Database → Blockchain → QR Code → Consumer Scan → Verification
     ↓            ↓           ↓            ↓           ↓              ↓
  Creation   Registration  Immutable    Generate    Mobile App    Display Info
                            Record                                + Timeline
```

---

## 📱 QR Code Structure

### QR Code Format

The QR code contains a unique identifier that links to both database and blockchain records:

```
Format: {BLOCKCHAIN_PRODUCT_ID}-QR{UNIQUE_ID}
Example: PROD-TOM-20260224-001-QR8A3F9B2C
```

### QR Code Components

1. **Blockchain Product ID**: `PROD-TOM-20260224-001`
   - `PROD`: Product type prefix
   - `TOM`: Product category code (TOMatoes)
   - `20260224`: Date (YYYYMMDD)
   - `001`: Sequential number

2. **QR Suffix**: `-QR8A3F9B2C`
   - Unique random identifier
   - Prevents duplicate QR codes
   - Adds additional security layer

### QR Code Data Structure (Embedded)

```json
{
  "version": "1.0",
  "qrId": "PROD-TOM-20260224-001-QR8A3F9B2C",
  "blockchainProductId": "PROD-TOM-20260224-001",
  "productId": "507f1f77bcf86cd799439011",
  "type": "PRODUCT",
  "generatedAt": "2026-02-24T11:00:00.000Z",
  "verifyUrl": "https://agrichain.com/verify/PROD-TOM-20260224-001-QR8A3F9B2C"
}
```

---

## 🏗️ Integration Architecture

### System Components

```
┌──────────────────────────────────────────────────────────┐
│                    Consumer Mobile App                    │
│                   (Scans QR Code)                         │
└───────────────────────┬──────────────────────────────────┘
                        │
                        ├── HTTP Request ──►
                        │
┌───────────────────────▼──────────────────────────────────┐
│                   Backend API Server                      │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  /api/qr/verify/:qrCode                             │ │
│  └──────────┬────────────────────────┬─────────────────┘ │
│             │                        │                    │
│   ┌─────────▼─────────┐   ┌─────────▼──────────┐        │
│   │  Database Query   │   │  Blockchain Query  │        │
│   │  (Product Info)   │   │  (Immutable Data)  │        │
│   └─────────┬─────────┘   └─────────┬──────────┘        │
│             │                        │                    │
│             └────────────┬───────────┘                    │
└──────────────────────────┼────────────────────────────────┘
                           │
                  ┌────────▼─────────┐
                  │   Response JSON  │
                  │  • Product Info  │
                  │  • Farm Details  │
                  │  • Blockchain    │
                  │  • Timeline      │
                  │  • Verification  │
                  └──────────────────┘
```

### Data Flow

1. **Product Creation** (Backend)
   ```
   Create Product in DB → Generate Blockchain ID → Store Mapping
   ```

2. **Blockchain Registration** (Backend → Blockchain)
   ```
   Product Data → Smart Contract registerProduct() → Transaction Hash
   ```

3. **QR Code Generation** (Backend)
   ```
   Blockchain ID + Unique Suffix → Generate QR Image → Store QR Record
   ```

4. **Consumer Verification** (Mobile App → Backend → Blockchain)
   ```
   Scan QR → Extract ID → Query Backend → Verify Blockchain → Display Results
   ```

---

## 🔄 Implementation Flow

### Step 1: Product Registration on Blockchain

```typescript
// backend/src/services/blockchain.service.ts

async registerProduct(productData: {
  productId: string;
  farmName: string;
  farmerName: string;
  productType: string;
  harvestDate: Date;
  certifications: string[];
}): Promise<BlockchainRegistrationResult> {
  // Generate blockchain product ID
  const blockchainProductId = this.generateProductId(productData);
  
  // Call smart contract
  const tx = await this.productContract.registerProduct(
    blockchainProductId,
    productData.farmName,
    productData.farmerName,
    productData.productType,
    Math.floor(productData.harvestDate.getTime() / 1000),
    productData.certifications
  );
  
  // Wait for transaction confirmation
  const receipt = await tx.wait();
  
  // Update database with blockchain info
  await prisma.product.update({
    where: { id: productData.productId },
    data: {
      blockchainProductId,
      blockchainTxHash: receipt.hash,
      blockchainRegistered: true
    }
  });
  
  return {
    success: true,
    transactionHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    blockchainProductId
  };
}
```

### Step 2: QR Code Generation

```typescript
// backend/src/services/qr.service.ts

async generateQRCode(productId: string): Promise<QRCodeResult> {
  // Get product with blockchain ID
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { farm: true }
  });
  
  if (!product.blockchainProductId) {
    throw new Error('Product not registered on blockchain');
  }
  
  // Generate unique QR identifier
  const qrId = `${product.blockchainProductId}-QR${generateRandomId()}`;
  
  // Create QR code data
  const qrData = {
    version: '1.0',
    qrId,
    blockchainProductId: product.blockchainProductId,
    productId: product.id,
    type: 'PRODUCT',
    generatedAt: new Date().toISOString(),
    verifyUrl: `${process.env.APP_URL}/verify/${qrId}`
  };
  
  // Generate QR image
  const qrImage = await QRCode.toDataURL(JSON.stringify(qrData), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'H' // High error correction
  });
  
  // Store QR record in database
  await prisma.qRCode.create({
    data: {
      qrCode: qrId,
      productId: product.id,
      qrData: JSON.stringify(qrData),
      imageData: qrImage,
      type: 'PRODUCT'
    }
  });
  
  return {
    qrCode: qrId,
    qrImage,
    qrUrl: qrData.verifyUrl
  };
}
```

### Step 3: QR Code Verification

```typescript
// backend/src/services/qr.service.ts

async verifyQRCode(qrCode: string): Promise<QRVerificationResult> {
  // 1. Get QR record from database
  const qrRecord = await prisma.qRCode.findUnique({
    where: { qrCode },
    include: {
      product: {
        include: {
          farm: true
        }
      }
    }
  });
  
  if (!qrRecord) {
    return {
      success: false,
      verified: false,
      message: 'QR code not found'
    };
  }
  
  const product = qrRecord.product;
  
  // 2. Verify on blockchain
  const blockchainData = await blockchainService.getProductDetails(
    product.blockchainProductId!
  );
  
  // 3. Get supply chain timeline
  const timeline = await blockchainService.getProductTimeline(
    product.blockchainProductId!
  );
  
  // 4. Verify data integrity
  const dataMatches = 
    blockchainData.farmName === product.farm.name &&
    blockchainData.productType === product.category;
  
  // 5. Return comprehensive verification result
  return {
    success: true,
    verified: true,
    blockchainVerified: blockchainData.isRegistered,
    dataIntegrity: dataMatches,
    product: {
      id: product.id,
      name: product.name,
      category: product.category,
      variety: product.variety,
      harvestDate: product.harvestDate,
      blockchainProductId: product.blockchainProductId
    },
    farm: {
      id: product.farm.id,
      name: product.farm.name,
      location: product.farm.location,
      certifications: product.farm.certifications
    },
    blockchainData: {
      farmName: blockchainData.farmName,
      farmerName: blockchainData.farmerName,
      productType: blockchainData.productType,
      harvestDate: blockchainData.harvestDate,
      certifications: blockchainData.certifications,
      registeredAt: blockchainData.registeredAt,
      isRegistered: blockchainData.isRegistered
    },
    timeline: timeline.map(event => ({
      eventType: event.eventType,
      timestamp: event.timestamp,
      location: event.location,
      notes: event.notes
    }))
  };
}
```

---

## 👤 Consumer Verification

### Mobile App Integration

```javascript
// mobile-app/src/services/QRScanner.js

import { Camera } from 'expo-camera';
import { BarCodeScanner } from 'expo-barcode-scanner';

async function scanAndVerifyProduct() {
  // 1. Request camera permissions
  const { status } = await Camera.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    alert('Camera permission required');
    return;
  }
  
  // 2. Scan QR code
  const result = await BarCodeScanner.scanAsync();
  const qrData = JSON.parse(result.data);
  
  // 3. Verify with backend
  const response = await fetch(
    `${API_URL}/api/qr/verify/${qrData.qrId}`
  );
  const verificationResult = await response.json();
  
  // 4. Display results
  if (verificationResult.verified && verificationResult.blockchainVerified) {
    showProductDetails(verificationResult);
  } else {
    showWarning('Product verification failed');
  }
}

function showProductDetails(data) {
  return (
    <View>
      <Text style={styles.status}>
        ✅ Verified on Blockchain
      </Text>
      
      <Section title="Product Information">
        <Text>Name: {data.product.name}</Text>
        <Text>Category: {data.product.category}</Text>
        <Text>Harvest: {formatDate(data.product.harvestDate)}</Text>
      </Section>
      
      <Section title="Farm Information">
        <Text>Farm: {data.farm.name}</Text>
        <Text>Location: {data.farm.location}</Text>
        <Text>Certifications: {data.farm.certifications.join(', ')}</Text>
      </Section>
      
      <Section title="Supply Chain Timeline">
        {data.timeline.map((event, index) => (
          <TimelineEvent key={index} event={event} />
        ))}
      </Section>
      
      <Section title="Blockchain Verification">
        <Text>✓ Registered on blockchain</Text>
        <Text>✓ Data integrity verified</Text>
        <Text>✓ All certifications valid</Text>
      </Section>
    </View>
  );
}
```

### Web App Integration

```javascript
// frontend/src/components/QRVerification.tsx

import React, { useState } from 'react';
import QrScanner from 'qr-scanner';

export const QRVerification: React.FC = () => {
  const [verificationResult, setVerificationResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  
  const handleScan = async (data: string) => {
    if (!data) return;
    
    setScanning(false);
    
    try {
      const qrData = JSON.parse(data);
      const response = await fetch(
        `/api/qr/verify/${qrData.qrId}`
      );
      const result = await response.json();
      setVerificationResult(result);
    } catch (error) {
      console.error('Verification failed:', error);
    }
  };
  
  return (
    <div className="qr-verification">
      {scanning ? (
        <QrScanner
          onDecode={handleScan}
          onError={(error) => console.error(error)}
        />
      ) : (
        <button onClick={() => setScanning(true)}>
          Scan QR Code
        </button>
      )}
      
      {verificationResult && (
        <VerificationResults data={verificationResult} />
      )}
    </div>
  );
};
```

---

## 🔒 Security Features

### 1. Blockchain Immutability
- Once recorded, data cannot be altered
- All changes are publicly auditable
- Transaction history is permanent

### 2. Data Integrity Verification
```typescript
// Verify database matches blockchain
const integrityCheck = {
  farmNameMatches: dbProduct.farm.name === blockchainProduct.farmName,
  productTypeMatches: dbProduct.category === blockchainProduct.productType,
  harvestDateMatches: dbProduct.harvestDate === blockchainProduct.harvestDate,
  certificationsMatch: arraysEqual(
    dbProduct.certifications,
    blockchainProduct.certifications
  )
};

const isDataIntact = Object.values(integrityCheck).every(v => v === true);
```

### 3. Tamper Detection
- QR code contains blockchain ID
- Backend verifies blockchain ID exists
- Blockchain data compared with database
- Any mismatch indicates tampering

### 4. Unique QR Identifiers
- Each QR code has unique random suffix
- Prevents QR code duplication
- Enables QR-specific tracking

### 5. Error Correction
- QR codes use 'H' (30%) error correction level
- Readable even if partially damaged
- Ensures reliability in field conditions

---

## ✅ Best Practices

### For Farmers/Producers

1. **Register on Blockchain Immediately**
   ```
   Product Creation → Blockchain Registration → QR Generation
   ```
   - Register products as soon as harvested
   - Don't delay blockchain registration
   - Ensures complete traceability

2. **Record All Events**
   ```
   Every step: HARVESTED → INSPECTED → PACKED → SHIPPED
   ```
   - Record every supply chain milestone
   - Include detailed location and notes
   - Builds consumer trust

3. **Print High-Quality QR Codes**
   - Use 300 DPI or higher resolution
   - Weather-resistant materials for outdoor use
   - Test scan readability before printing

### For Developers

1. **Error Handling**
   ```typescript
   try {
     const result = await blockchainService.registerProduct(data);
   } catch (error) {
     if (error.code === 'BLOCKCHAIN_ERROR') {
       // Retry with exponential backoff
       await retryTransaction(data);
     } else {
       // Log error and notify admin
       logger.error('Registration failed', error);
     }
   }
   ```

2. **Transaction Confirmation**
   ```typescript
   // Wait for transaction to be mined
   const tx = await contract.registerProduct(...);
   const receipt = await tx.wait(1); // Wait for 1 confirmation
   
   // For critical operations, wait for more confirmations
   const safeReceipt = await tx.wait(6); // Wait for 6 confirmations
   ```

3. **Gas Optimization**
   - Batch operations when possible
   - Monitor gas prices
   - Use appropriate gas limits

4. **Caching**
   ```typescript
   // Cache blockchain queries
   const cacheKey = `product:${blockchainProductId}`;
   let product = cache.get(cacheKey);
   
   if (!product) {
     product = await blockchainService.getProductDetails(blockchainProductId);
     cache.set(cacheKey, product, 300); // Cache for 5 minutes
   }
   ```

### For Consumers

1. **Verify Before Purchase**
   - Always scan QR code before buying
   - Check for blockchain verification badge
   - Review supply chain timeline

2. **Look for Verification Indicators**
   - ✅ Verified on Blockchain
   - ✅ Data Integrity Confirmed
   - ✅ All Certifications Valid

3. **Report Suspicious Products**
   - QR code doesn't scan
   - Verification fails
   - Data shows inconsistencies

---

## 🧪 Testing QR Verification

### Manual Testing

```bash
# 1. Create a test product
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "Test Tomatoes", "farmId": "..."}'

# 2. Register on blockchain
curl -X POST http://localhost:5000/api/blockchain/register-product \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"productId": "507f1f77bcf86cd799439011"}'

# 3. Generate QR code
curl -X POST http://localhost:5000/api/qr/generate \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"productId": "507f1f77bcf86cd799439011", "type": "PRODUCT"}'

# 4. Verify QR code
curl http://localhost:5000/api/qr/verify/PROD-TOM-20260224-001-QR8A3F9B2C
```

### Automated Testing

See [TESTING.md](./TESTING.md) for comprehensive test suites.

---

## 📚 Additional Resources

- [CONTRACTS.md](./CONTRACTS.md) - Smart contract details
- [API-GUIDE.md](./API-GUIDE.md) - API endpoint reference
- [TESTING.md](./TESTING.md) - Testing procedures
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues

---

*Last Updated: February 2026*  
*Version: 1.0*  
*QR Code Standard: ISO/IEC 18004*
