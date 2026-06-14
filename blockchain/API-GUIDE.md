# 🔌 AgriChain Blockchain API Guide

Complete reference for all blockchain-related API endpoints in the AgriChain system.

## 📋 Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Product Endpoints](#product-endpoints)
4. [Batch Endpoints](#batch-endpoints)
5. [Supply Chain Event Endpoints](#supply-chain-event-endpoints)
6. [QR Verification Endpoints](#qr-verification-endpoints)
7. [Monitoring Endpoints](#monitoring-endpoints)
8. [Error Handling](#error-handling)
9. [Rate Limiting](#rate-limiting)
10. [Examples](#examples)

---

## 🎯 Overview

### Base URL
```
Development: http://localhost:5000/api
Production: https://api.agrichain.com/api
```

### API Version
Current Version: **v1.0**

### Response Format
All responses follow this structure:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "transactionHash": "0x...",
  "blockNumber": 12345,
  "gasUsed": "150000"
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

---

## 🔐 Authentication

Most blockchain endpoints require authentication.

### Header Format
```
Authorization: Bearer <JWT_TOKEN>
```

### Getting a Token
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

### Public Endpoints (No Auth Required)
- `GET /api/blockchain/monitoring/statistics`
- `GET /api/blockchain/product/:productId/verify`
- `GET /api/blockchain/batch/:batchId/verify`
- `GET /api/blockchain/timeline/:productId`
- `GET /api/qr/verify/:qrCode`

---

## 📦 Product Endpoints

### 1. Register Product on Blockchain

**POST** `/api/blockchain/register-product`

Registers an existing database product on the blockchain.

**Authentication**: Required (Farmer/Admin)

**Request Body**:
```json
{
  "productId": "507f1f77bcf86cd799439011"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Product registered on blockchain successfully",
  "transactionHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  "blockNumber": 12345,
  "gasUsed": "185432",
  "blockchainProductId": "PROD-TOM-20260224-001",
  "product": {
    "id": "507f1f77bcf86cd799439011",
    "blockchainProductId": "PROD-TOM-20260224-001",
    "blockchainTxHash": "0x1234...",
    "blockchainRegistered": true
  }
}
```

**Error Responses**:
- `400 Bad Request`: Product ID missing or invalid
- `404 Not Found`: Product doesn't exist in database
- `409 Conflict`: Product already registered on blockchain
- `500 Internal Server Error`: Blockchain transaction failed

**Example**:
```bash
curl -X POST http://localhost:5000/api/blockchain/register-product \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": "507f1f77bcf86cd799439011"}'
```

---

### 2. Verify Product on Blockchain

**GET** `/api/blockchain/product/:blockchainProductId/verify`

Verifies if a product is registered on the blockchain.

**Authentication**: Not Required (Public)

**Parameters**:
- `blockchainProductId` (path): Blockchain product ID (e.g., "PROD-TOM-001")

**Response** (200 OK):
```json
{
  "success": true,
  "verified": true,
  "blockchainProductId": "PROD-TOM-001",
  "isRegistered": true
}
```

**Example**:
```bash
curl http://localhost:5000/api/blockchain/product/PROD-TOM-001/verify
```

---

### 3. Get Product Details from Blockchain

**GET** `/api/blockchain/product/:blockchainProductId`

Retrieves complete product details from the blockchain.

**Authentication**: Not Required (Public)

**Parameters**:
- `blockchainProductId` (path): Blockchain product ID

**Response** (200 OK):
```json
{
  "success": true,
  "product": {
    "productId": "PROD-TOM-001",
    "farmName": "Green Valley Farm",
    "farmerName": "John Doe",
    "productType": "Organic Tomatoes",
    "harvestDate": "2026-02-24T10:30:00.000Z",
    "certifications": ["USDA Organic", "Fair Trade"],
    "registeredAt": "2026-02-24T11:00:00.000Z",
    "registeredBy": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "isRegistered": true
  }
}
```

**Example**:
```bash
curl http://localhost:5000/api/blockchain/product/PROD-TOM-001
```

---

## 📦 Batch Endpoints

### 1. Register Batch on Blockchain

**POST** `/api/blockchain/register-batch`

Registers an existing database batch on the blockchain.

**Authentication**: Required (Farmer/Admin)

**Request Body**:
```json
{
  "batchId": "507f1f77bcf86cd799439012"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Batch registered on blockchain successfully",
  "transactionHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  "blockNumber": 12346,
  "gasUsed": "285432",
  "blockchainBatchId": "BATCH-20260224-001",
  "batch": {
    "id": "507f1f77bcf86cd799439012",
    "blockchainBatchId": "BATCH-20260224-001",
    "blockchainTxHash": "0xabcdef...",
    "blockchainRegistered": true
  }
}
```

**Error Responses**:
- `400 Bad Request`: Batch ID missing or invalid
- `404 Not Found`: Batch doesn't exist in database
- `409 Conflict`: Batch already registered on blockchain
- `500 Internal Server Error`: Blockchain transaction failed

**Example**:
```bash
curl -X POST http://localhost:5000/api/blockchain/register-batch \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"batchId": "507f1f77bcf86cd799439012"}'
```

---

### 2. Get Batch Details from Blockchain

**GET** `/api/blockchain/batch/:blockchainBatchId`

Retrieves complete batch details from the blockchain.

**Authentication**: Not Required (Public)

**Parameters**:
- `blockchainBatchId` (path): Blockchain batch ID

**Response** (200 OK):
```json
{
  "success": true,
  "batch": {
    "batchId": "BATCH-001",
    "productIds": ["PROD-TOM-001", "PROD-TOM-002", "PROD-TOM-003"],
    "quantity": 1500,
    "processingDate": "2026-02-24T12:00:00.000Z",
    "qualityGrade": "Grade A",
    "registeredAt": "2026-02-24T12:30:00.000Z",
    "registeredBy": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "isRegistered": true
  }
}
```

---

## 🚚 Supply Chain Event Endpoints

### 1. Record Supply Chain Event

**POST** `/api/blockchain/record-event`

Records a new supply chain event on the blockchain.

**Authentication**: Required (All authenticated users)

**Request Body**:
```json
{
  "productId": "507f1f77bcf86cd799439011",
  "eventType": "HARVESTED",
  "location": "Green Valley Farm, Field 5",
  "notes": "Fresh harvest, excellent quality, 500kg"
}
```

**Event Types**:
- `HARVESTED` - Product harvested
- `INSPECTED` - Quality inspection
- `PACKED` - Packaging completed
- `SHIPPED` - Shipped to destination
- `DELIVERED` - Delivered to final location

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Supply chain event recorded successfully",
  "transactionHash": "0xfedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
  "blockNumber": 12347,
  "gasUsed": "165432",
  "eventId": "EVENT-20260224-001",
  "event": {
    "eventId": "EVENT-20260224-001",
    "productId": "PROD-TOM-001",
    "eventType": "HARVESTED",
    "location": "Green Valley Farm, Field 5",
    "notes": "Fresh harvest, excellent quality, 500kg"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:5000/api/blockchain/record-event \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "eventType": "HARVESTED",
    "location": "Green Valley Farm, Field 5",
    "notes": "Fresh harvest, 500kg"
  }'
```

---

### 2. Get Product Timeline

**GET** `/api/blockchain/timeline/:blockchainProductId`

Retrieves complete timeline of all events for a product.

**Authentication**: Not Required (Public)

**Parameters**:
- `blockchainProductId` (path): Blockchain product ID

**Response** (200 OK):
```json
{
  "success": true,
  "timeline": [
    {
      "eventId": "EVENT-001",
      "productId": "PROD-TOM-001",
      "eventType": "HARVESTED",
      "timestamp": "2026-02-24T10:30:00.000Z",
      "location": "Green Valley Farm, Field 5",
      "notes": "Fresh harvest, 500kg",
      "recordedBy": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
    },
    {
      "eventId": "EVENT-002",
      "productId": "PROD-TOM-001",
      "eventType": "INSPECTED",
      "timestamp": "2026-02-24T11:00:00.000Z",
      "location": "Quality Control Station",
      "notes": "Passed all tests, Grade A",
      "recordedBy": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    }
  ],
  "totalEvents": 2
}
```

**Example**:
```bash
curl http://localhost:5000/api/blockchain/timeline/PROD-TOM-001
```

---

### 3. Get Events by Type

**GET** `/api/blockchain/events/:blockchainProductId/:eventType`

Retrieves all events of a specific type for a product.

**Authentication**: Not Required (Public)

**Parameters**:
- `blockchainProductId` (path): Blockchain product ID
- `eventType` (path): Event type filter

**Response** (200 OK):
```json
{
  "success": true,
  "events": [
    {
      "eventId": "EVENT-002",
      "productId": "PROD-TOM-001",
      "eventType": "INSPECTED",
      "timestamp": "2026-02-24T11:00:00.000Z",
      "location": "Quality Control Station",
      "notes": "Passed all tests, Grade A",
      "recordedBy": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    }
  ],
  "totalEvents": 1
}
```

---

## 🔍 QR Verification Endpoints

### 1. Verify Product via QR Code

**GET** `/api/qr/verify/:qrCode`

Verifies product authenticity using QR code, includes blockchain verification.

**Authentication**: Not Required (Public)

**Parameters**:
- `qrCode` (path): QR code string

**Response** (200 OK):
```json
{
  "success": true,
  "verified": true,
  "blockchainVerified": true,
  "product": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Organic Tomatoes",
    "category": "Vegetables",
    "variety": "Cherry Tomatoes",
    "harvestDate": "2026-02-24T10:30:00.000Z",
    "blockchainProductId": "PROD-TOM-001"
  },
  "farm": {
    "id": "507f1f77bcf86cd799439010",
    "name": "Green Valley Farm",
    "location": "California, USA",
    "certifications": ["USDA Organic", "Fair Trade"]
  },
  "blockchainData": {
    "farmName": "Green Valley Farm",
    "farmerName": "John Doe",
    "productType": "Organic Tomatoes",
    "harvestDate": "2026-02-24T10:30:00.000Z",
    "certifications": ["USDA Organic", "Fair Trade"],
    "isRegistered": true,
    "registeredAt": "2026-02-24T11:00:00.000Z"
  },
  "timeline": [
    {
      "eventType": "HARVESTED",
      "timestamp": "2026-02-24T10:30:00.000Z",
      "location": "Green Valley Farm, Field 5"
    },
    {
      "eventType": "INSPECTED",
      "timestamp": "2026-02-24T11:00:00.000Z",
      "location": "Quality Control Station"
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:5000/api/qr/verify/PROD-TOM-001-QR123456
```

---

## 📊 Monitoring Endpoints

### 1. Get Blockchain Statistics

**GET** `/api/blockchain/monitoring/statistics`

Retrieves overall blockchain statistics.

**Authentication**: Not Required (Public)

**Response** (200 OK):
```json
{
  "success": true,
  "statistics": {
    "products": {
      "total": 150,
      "registered": 145,
      "pending": 5,
      "registrationRate": 96.7
    },
    "batches": {
      "total": 45,
      "registered": 43,
      "pending": 2,
      "registrationRate": 95.6
    },
    "events": {
      "total": 520,
      "byType": {
        "HARVESTED": 145,
        "INSPECTED": 142,
        "PACKED": 120,
        "SHIPPED": 80,
        "DELIVERED": 33
      }
    },
    "transactions": {
      "total": 710,
      "successful": 708,
      "failed": 2,
      "successRate": 99.7
    },
    "network": {
      "name": "localhost",
      "chainId": 31337,
      "blockNumber": 12500
    },
    "performance": {
      "avgTransactionTime": 2.3,
      "avgGasUsed": "185432"
    }
  }
}
```

---

### 2. Get Recent Transactions

**GET** `/api/blockchain/monitoring/transactions`

Retrieves recent blockchain transactions.

**Authentication**: Required (Admin only)

**Query Parameters**:
- `limit` (optional): Number of transactions to return (default: 10, max: 50)

**Response** (200 OK):
```json
{
  "success": true,
  "transactions": [
    {
      "hash": "0x1234567890abcdef...",
      "type": "PRODUCT_REGISTRATION",
      "status": "SUCCESS",
      "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      "gasUsed": "185432",
      "timestamp": "2026-02-24T11:00:00.000Z",
      "blockNumber": 12345,
      "duration": 2.3
    }
  ],
  "total": 10
}
```

---

### 3. Get Monitoring Dashboard

**GET** `/api/blockchain/monitoring/dashboard`

Retrieves complete monitoring dashboard data.

**Authentication**: Required (Admin only)

**Response** (200 OK):
```json
{
  "success": true,
  "dashboard": {
    "statistics": { ... },
    "recentTransactions": [ ... ],
    "recentActivity": [ ... ],
    "alerts": [ ... ],
    "systemHealth": {
      "blockchain": "HEALTHY",
      "database": "HEALTHY",
      "api": "HEALTHY"
    }
  }
}
```

---

### 4. Get Alerts

**GET** `/api/blockchain/monitoring/alerts`

Retrieves system alerts and warnings.

**Authentication**: Required (Admin only)

**Response** (200 OK):
```json
{
  "success": true,
  "alerts": [
    {
      "level": "WARNING",
      "message": "High gas prices detected",
      "timestamp": "2026-02-24T11:00:00.000Z",
      "details": "Current gas price: 50 gwei"
    }
  ],
  "total": 1
}
```

---

## ❌ Error Handling

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `INVALID_INPUT` | Invalid request parameters | 400 |
| `UNAUTHORIZED` | Authentication required | 401 |
| `FORBIDDEN` | Insufficient permissions | 403 |
| `NOT_FOUND` | Resource not found | 404 |
| `CONFLICT` | Resource already exists | 409 |
| `BLOCKCHAIN_ERROR` | Blockchain transaction failed | 500 |
| `NETWORK_ERROR` | Network connection failed | 503 |

### Blockchain-Specific Errors

```json
{
  "success": false,
  "message": "Blockchain transaction failed",
  "error": "Product ID cannot be empty",
  "blockchainError": true,
  "transactionHash": null
}
```

---

## ⏱️ Rate Limiting

### Default Limits
- **Anonymous**: 30 requests per 15 minutes
- **Authenticated**: 100 requests per 15 minutes
- **Admin**: 500 requests per 15 minutes

### Rate Limit Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1645704000
```

### Rate Limit Exceeded Response
```json
{
  "success": false,
  "message": "Rate limit exceeded",
  "retryAfter": 900
}
```

---

## 💡 Complete Examples

### Example 1: Register Product and Track Journey

```javascript
// 1. Register product on blockchain
const registerResponse = await fetch('http://localhost:5000/api/blockchain/register-product', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ productId: '507f1f77bcf86cd799439011' })
});

const { blockchainProductId, transactionHash } = await registerResponse.json();

// 2. Record harvest event
await fetch('http://localhost:5000/api/blockchain/record-event', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    productId: '507f1f77bcf86cd799439011',
    eventType: 'HARVESTED',
    location: 'Green Valley Farm',
    notes: 'Fresh harvest'
  })
});

// 3. Get complete timeline
const timelineResponse = await fetch(
  `http://localhost:5000/api/blockchain/timeline/${blockchainProductId}`
);
const { timeline } = await timelineResponse.json();
console.log(`Product has ${timeline.length} events`);
```

### Example 2: Consumer Product Verification

```javascript
// Scan QR code and verify product
const qrCode = scannedQRCode; // From QR scanner
const response = await fetch(`http://localhost:5000/api/qr/verify/${qrCode}`);
const data = await response.json();

if (data.verified && data.blockchainVerified) {
  console.log('✅ Authentic product verified on blockchain');
  console.log('Farm:', data.farm.name);
  console.log('Harvest Date:', data.product.harvestDate);
  console.log('Timeline:', data.timeline);
} else {
  console.log('❌ Product verification failed');
}
```

---

## 📚 Additional Resources

- [CONTRACTS.md](./CONTRACTS.md) - Smart contract documentation
- [TESTING.md](./TESTING.md) - API testing guide
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues
- [Postman Collection](../backend/AgriChain-API.postman_collection.json)

---

*Last Updated: February 2026*  
*API Version: 1.0*  
*Base URL: http://localhost:5000/api*
