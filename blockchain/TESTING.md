# 🧪 AgriChain Blockchain Testing Guide

Comprehensive guide for testing the blockchain integration in AgriChain.

## 📋 Table of Contents
1. [Overview](#overview)
2. [Test Environment Setup](#test-environment-setup)
3. [Smart Contract Tests](#smart-contract-tests)
4. [Integration Tests](#integration-tests)
5. [End-to-End Tests](#end-to-end-tests)
6. [Manual Testing](#manual-testing)
7. [Performance Testing](#performance-testing)
8. [CI/CD Integration](#cicd-integration)

---

## 🎯 Overview

### Test Coverage Summary

| Category | Tests | Coverage | Location |
|----------|-------|----------|----------|
| Smart Contract Unit Tests | 88+ | 100% | `blockchain/test/` |
| Backend Integration Tests | 25+ | 85%+ | `backend/tests/integration/` |
| End-to-End Tests | 18+ | Complete workflows | `backend/tests/e2e/` |
| **Total** | **130+** | **Comprehensive** | - |

### Testing Framework Stack

```
Smart Contracts:
├── Hardhat 2.19.x (Test framework)
├── Chai 4.x (Assertions)
├── Ethers.js 6.x (Blockchain interaction)
└── TypeScript 5.x (Type safety)

Backend:
├── Jest 29.x (Test framework)
├── Supertest 6.x (HTTP testing)
├── Prisma Client (Database testing)
└── TypeScript 5.x (Type safety)
```

---

## ⚙️ Test Environment Setup

### Prerequisites
```bash
# Ensure all dependencies are installed
cd blockchain && npm install
cd ../backend && npm install
```

### Start Test Environment

**Terminal 1: Hardhat Local Network**
```bash
cd blockchain
npx hardhat node
```

**Terminal 2: Database (if needed for integration tests)**
```bash
# Ensure PostgreSQL is running
# Apply migrations
cd backend
npx prisma migrate dev
```

---

## 🔧 Smart Contract Tests

### Running Smart Contract Tests

```bash
cd blockchain

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npx hardhat test test/AgriChainProduct.test.ts
npx hardhat test test/AgriChainBatch.test.ts
npx hardhat test test/AgriChainSupplyChain.test.ts

# Run tests with gas reporting
REPORT_GAS=true npm test
```

### Expected Output

```
  AgriChainProduct
    Product Registration
      ✓ Should register a new product successfully (88ms)
      ✓ Should emit ProductRegistered event (76ms)
      ✓ Should store correct product data (82ms)
      ✓ Should reject duplicate product registration (45ms)
      ✓ Should reject empty product ID (42ms)
      ✓ Should reject empty farm name (40ms)
      
    Product Verification
      ✓ Should return true for registered product (35ms)
      ✓ Should return false for unregistered product (30ms)
      
    ... (24 tests total)
    
  AgriChainBatch
    ... (29 tests total)
    
  AgriChainSupplyChain
    ... (35 tests total)

  88 passing (12s)
```

### Test Structure

```typescript
// blockchain/test/AgriChainProduct.test.ts
import { expect } from "chai";
import { ethers } from "hardhat";

describe("AgriChainProduct", () => {
  let agriChainProduct: AgriChainProduct;
  let owner: SignerWithAddress;
  
  beforeEach(async () => {
    // Deploy contract before each test
    [owner, farmer, inspector] = await ethers.getSigners();
    
    const AgriChainProduct = await ethers.getContractFactory("AgriChainProduct");
    agriChainProduct = await AgriChainProduct.deploy();
    await agriChainProduct.waitForDeployment();
  });
  
  describe("Product Registration", () => {
    it("Should register a new product", async () => {
      // Arrange
      const productId = "PROD-TEST-001";
      
      // Act
      const tx = await agriChainProduct.registerProduct(
        productId, farmName, farmerName, productType, harvestDate, certifications
      );
      await tx.wait();
      
      // Assert
      expect(await agriChainProduct.isRegistered(productId)).to.be.true;
    });
  });
});
```

### Key Test Categories

1. **Product Registration Tests** (24 tests)
   - Registration success
   - Event emissions
   - Data storage verification
   - Duplicate prevention
   - Input validation
   - Edge cases

2. **Batch Management Tests** (29 tests)
   - Batch registration
   - Product addition
   - Validation
   - Edge cases

3. **Supply Chain Events Tests** (35 tests)
   - Event recording
   - Timeline retrieval
   - Event types
   - Complete workflows

---

## 🔗 Integration Tests

### Running Integration Tests

```bash
cd backend

# Run all integration tests
npm test -- tests/integration

# Run specific integration test file
npm test -- tests/integration/blockchain-integration.test.ts

# Run with coverage
npm test -- --coverage tests/integration
```

### Integration Test Structure

```typescript
// backend/tests/integration/blockchain-integration.test.ts
describe('Blockchain Integration Tests', () => {
  beforeAll(async () => {
    // Setup: Create test data in database
  });
  
  afterAll(async () => {
    // Cleanup: Remove test data
  });
  
  describe('Product Registration Integration', () => {
    it('should register product on blockchain and update database', async () => {
      // Test complete flow: DB → Blockchain → DB Update
    });
  });
});
```

### Integration Test Scenarios

1. **Product Registration Integration**
   - Register on blockchain
   - Update database with transaction hash
   - Verify blockchain registration
   - Retrieve product details
   - Handle failures gracefully

2. **Batch Registration Integration**
   - Register batch with products
   - Database synchronization
   - Batch verification
   - Batch details retrieval

3. **Supply Chain Events Integration**
   - Record events on blockchain
   - Event retrieval
   - Timeline tracking
   - Event filtering

4. **Data Integrity Verification**
   - Database vs blockchain comparison
   - Transaction hash validation
   - Data consistency checks

---

## 🌐 End-to-End Tests

### Running E2E Tests

```bash
cd backend

# Run all E2E tests
npm test -- tests/e2e

# Run specific E2E test
npm test -- tests/e2e/blockchain-flow.test.ts
```

### E2E Test Workflows

**Complete Product Lifecycle**
```
1. Farmer creates product
2. Product registered on blockchain
3. QR code generated
4. Consumer scans QR code
5. Product verified
6. Supply chain events recorded
7. Consumer views timeline
```

**E2E Test Implementation**
```typescript
describe('Complete Product Lifecycle', () => {
  it('Step 1: Farmer creates a new product', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send(productData);
    
    expect(response.status).toBe(201);
    productId = response.body.product.id;
  });
  
  it('Step 2: Product is registered on blockchain', async () => {
    const response = await request(app)
      .post('/api/blockchain/register-product')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId });
    
    expect(response.body.success).toBe(true);
    expect(response.body.transactionHash).toBeTruthy();
  });
  
  // ... more steps
});
```

---

## 🖐️ Manual Testing

### Using Postman

1. **Import Collection**
   ```
   File: backend/AgriChain-API.postman_collection.json
   Contains: All blockchain endpoints with examples
   ```

2. **Setup Environment**
   ```json
   {
     "baseUrl": "http://localhost:5000/api",
     "authToken": "{{LOGIN_TOKEN}}"
   }
   ```

3. **Test Sequence**
   ```
   1. POST /auth/login → Get token
   2. POST /products → Create  product
   3. POST /blockchain/register-product → Register on blockchain
   4. POST /qr/generate → Generate QR code
   5. GET /qr/verify/:qrCode → Verify product
   6. POST /blockchain/record-event → Record events
   7. GET /blockchain/timeline/:productId → View timeline
   ```

### Using cURL

**1. Register Product**
```bash
curl -X POST http://localhost:5000/api/blockchain/register-product \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011"
  }'
```

**2. Verify Product**
```bash
curl http://localhost:5000/api/blockchain/product/PROD-TOM-001/verify
```

**3. Record Event**
```bash
curl -X POST http://localhost:5000/api/blockchain/record-event \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "eventType": "HARVESTED",
    "location": "Green Valley Farm",
    "notes": "Fresh harvest"
  }'
```

**4. Get Timeline**
```bash
curl http://localhost:5000/api/blockchain/timeline/PROD-TOM-001
```

### Using Hardhat Console

```bash
cd blockchain
npx hardhat console --network localhost
```

```javascript
// Get contract instance
const AgriChainProduct = await ethers.getContractFactory("AgriChainProduct");
const product = AgriChainProduct.attach("CONTRACT_ADDRESS");

// Register product
const tx = await product.registerProduct(
  "PROD-TEST-001",
  "Test Farm",
  "Test Farmer",
  "Tomatoes",
  Math.floor(Date.now() / 1000),
  ["Organic"]
);
await tx.wait();

// Verify product
const isRegistered = await product.isRegistered("PROD-TEST-001");
console.log("Is registered:", isRegistered);

// Get product details
const details = await product.getProduct("PROD-TEST-001");
console.log("Product:", details);
```

---

## ⚡ Performance Testing

### Gas Usage Testing

```bash
cd blockchain
REPORT_GAS=true npm test
```

**Expected Gas Usage**:
```
·---------------------------------------|---------------------------|-------------|-----------------------------·
|         Solc version: 0.8.20          ·  Optimizer enabled: true  ·  Runs: 200  ·  Block limit: 30000000 gas  │
········································|···························|·············|······························
|  Methods                                                                                                       │
·················|······················|·············|·············|·············|···············|··············
|  Contract      ·  Method              ·  Min        ·  Max        ·  Avg        ·  # calls      ·  usd (avg)  │
·················|······················|·············|·············|·············|···············|··············
|  AgriChainProduct  ·  registerProduct   ·  180,234    ·  295,678    ·  220,456    ·           24  ·       -   │
·················|······················|·············|·············|·············|···············|··············
|  AgriChainBatch    ·  registerBatch     ·  250,123    ·  480,234    ·  320,178    ·           29  ·       -   │
·················|······················|·············|·············|·············|···············|··············
|  AgriChainSupplyChain  ·  recordEvent   ·  155,890    ·  285,123    ·  190,506    ·           35  ·       -   │
·················|······················|·············|·············|·············|···············|··············
```

### Response Time Testing

```bash
# Test API response times
cd backend
npm run test:performance

# Example: Test 100 verification requests
ab -n 100 -c 10 http://localhost:5000/api/blockchain/product/PROD-TOM-001/verify
```

**Expected Results**:
- Product verification: < 100ms
- Blockchain query: < 500ms
- Complete QR verification: < 1000ms

---

## 🔄 CI/CD Integration

### GitHub Actions Workflow

Create `.github/workflows/blockchain-tests.yml`:

```yaml
name: Blockchain Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  smart-contract-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd blockchain
          npm ci
      
      - name: Compile contracts
        run: |
          cd blockchain
          npx hardhat compile
      
      - name: Run smart contract tests
        run: |
          cd blockchain
          npm test
      
      - name: Generate coverage report
        run: |
          cd blockchain
          npm run test:coverage
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./blockchain/coverage/lcov.info
          flags: smart-contracts

  integration-tests:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: agrichain_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install backend dependencies
        run: |
          cd backend
          npm ci
      
      - name: Run database migrations
        run: |
          cd backend
          npx prisma migrate dev
        env:
          DATABASE_URL: postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/agrichain_test
      
      - name: Run integration tests
        run: |
          cd backend
          npm test -- tests/integration
        env:
          DATABASE_URL: postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/agrichain_test
          NODE_ENV: test
```

### Pre-commit Hooks

Create `.husky/pre-commit`:

```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "Running pre-commit checks..."

# Run smart contract tests
cd blockchain
npm test

if [ $? -ne 0 ]; then
  echo "Smart contract tests failed. Commit aborted."
  exit 1
fi

# Run linting
npm run lint

if [ $? -ne 0 ]; then
  echo "Linting failed. Commit aborted."
  exit 1
fi

echo "All checks passed!"
```

---

## 📊 Test Coverage Reports

### Generate Coverage Report

```bash
# Smart contracts
cd blockchain
npm run test:coverage

# Backend
cd backend
npm test -- --coverage

# View HTML coverage report
open coverage/index.html
```

### Coverage Targets

- **Smart Contracts**: 100% function coverage, 95%+ branch coverage
- **Backend Services**: 85%+ line coverage
- **Integration Tests**: All critical paths covered
- **E2E Tests**: All user workflows covered

---

## ✅ Testing Checklist

### Before Deployment

- [ ] All smart contract tests passing (88+ tests)
- [ ] All integration tests passing (25+ tests)
- [ ] All E2E tests passing (18+ tests)
- [ ] Coverage targets met
- [ ] Gas usage within acceptable limits
- [ ] Response times acceptable
- [ ] Security audit completed
- [ ] Manual testing on testnet completed
- [ ] Load testing completed
- [ ] Documentation updated

---

## 📚 Additional Resources

- [CONTRACTS.md](./CONTRACTS.md) - Smart contract details
- [API-GUIDE.md](./API-GUIDE.md) - API endpoints
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues
- [PHASE-10.8-COMPLETION.md](../backend/PHASE-10.8-COMPLETION.md) - Complete testing documentation

---

*Last Updated: February 2026*  
*Test Framework: Hardhat 2.19.x + Jest 29.x*  
*Total Tests: 130+*
