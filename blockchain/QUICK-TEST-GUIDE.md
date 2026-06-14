# ⚡ Quick Blockchain Testing Guide

**Complete testing workflow to verify your blockchain integration is working properly.**

---

## 🚀 Quick 5-Minute Test

### Step 1: Test Smart Contracts (2 minutes)

```bash
cd blockchain
npm test
```

**Expected Result:**
```
  88+ tests passing
  ✓ Product registration
  ✓ Batch management
  ✓ Supply chain events
  ✓ Verification functions
```

### Step 2: Start Local Blockchain (1 minute)

```bash
# Terminal 1
cd blockchain
npx hardhat node
```

**Expected Result:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts:
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
...
```

### Step 3: Deploy Contracts (2 minutes)

```bash
# Terminal 2
cd blockchain
npx hardhat run scripts/deploy.ts --network localhost
```

**Expected Result:**
```
✅ AgriChainProduct deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
✅ AgriChainBatch deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
✅ AgriChainSupplyChain deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

---

## 🔧 Comprehensive Testing (30 minutes)

### Test 1: Smart Contract Unit Tests (5 min)

```bash
cd blockchain

# Run all smart contract tests
npm test

# Run with coverage report
npm run test:coverage

# Run specific contract tests
npx hardhat test test/AgriChainProduct.test.ts
npx hardhat test test/AgriChainBatch.test.ts
npx hardhat test test/AgriChainSupplyChain.test.ts

# Check gas usage
REPORT_GAS=true npm test
```

**What This Tests:**
- ✅ Product registration and retrieval
- ✅ Batch creation and management
- ✅ Supply chain event recording
- ✅ Access control and permissions
- ✅ Data validation
- ✅ Error handling

**Success Criteria:**
- All 88+ tests pass
- 100% function coverage
- No compilation errors

---

### Test 2: Backend Integration Tests (10 min)

**Prerequisites:**
1. Hardhat node running (Terminal 1)
2. Contracts deployed (see Step 3 above)
3. Backend .env configured with contract addresses

```bash
# Terminal 3: Start backend
cd backend
npm run dev
```

```bash
# Terminal 4: Run integration tests
cd backend

# Run all tests
npm test

# Run only blockchain integration tests
npm run test:integration

# Run specific test suites
npx jest tests/integration/blockchain.test.ts
npx jest tests/integration/product-blockchain.test.ts
```

**What This Tests:**
- ✅ Backend connects to blockchain
- ✅ Product registration on blockchain
- ✅ Batch registration on blockchain
- ✅ Event recording on blockchain
- ✅ Blockchain verification
- ✅ Transaction management

**Success Criteria:**
- All integration tests pass
- Blockchain service initialized
- Transactions confirmed
- Database updated with blockchain hashes

---

### Test 3: Manual API Testing (10 min)

**Use Postman or cURL to test blockchain endpoints:**

#### 3a. Register Product on Blockchain

```bash
curl -X POST http://localhost:5000/api/blockchain/register-product \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "productId": "test-product-001",
    "farmName": "Green Valley Farm",
    "farmerName": "John Doe",
    "harvestDate": "2026-02-20",
    "qualityGrade": "PREMIUM",
    "certifications": ["Organic", "Fair Trade"]
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "productId": "test-product-001",
    "transactionHash": "0x1234...",
    "blockNumber": 123,
    "blockchainHash": "0xabcd...",
    "gasUsed": "245678"
  }
}
```

#### 3b. Verify Product

```bash
curl -X GET http://localhost:5000/api/blockchain/product/test-product-001/verify \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "verified": true,
  "data": {
    "productId": "test-product-001",
    "onChain": true,
    "dataMatch": true,
    "farmName": "Green Valley Farm",
    "timestamp": "2026-02-25T10:30:00Z"
  }
}
```

#### 3c. Get Product from Blockchain

```bash
curl -X GET http://localhost:5000/api/blockchain/product/test-product-001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 3d. QR Code Verification

```bash
curl -X GET http://localhost:5000/api/qr/verify/test-product-001
```

**Expected Response:**
```json
{
  "success": true,
  "verified": true,
  "product": {
    "productId": "test-product-001",
    "name": "Organic Tomatoes",
    "farmName": "Green Valley Farm"
  },
  "blockchain": {
    "verified": true,
    "hash": "0xabcd...",
    "timestamp": "2026-02-25T10:30:00Z"
  }
}
```

---

### Test 4: End-to-End Workflow (5 min)

**Complete product lifecycle test:**

```bash
cd backend

# Run E2E tests
npx jest tests/e2e/blockchain-workflow.test.ts
```

**What This Tests:**
1. Create product → Register on blockchain
2. Generate batch → Register batch on blockchain
3. Record event → Record event on blockchain
4. Scan QR code → Verify blockchain data
5. Check timeline → Retrieve all events

**Success Criteria:**
- Complete workflow executes without errors
- All blockchain transactions confirmed
- QR code contains blockchain hash
- Verification returns true

---

## 🔍 Quick Health Checks

### Check 1: Blockchain Connection

```bash
cd blockchain
npx hardhat run scripts/test-connection.ts --network localhost
```

**Expected:** `✅ Connected to blockchain successfully`

### Check 2: Contract Deployment

```bash
cd blockchain

# Check deployed contracts
npx hardhat run scripts/verify-deployment.ts --network localhost
```

**Expected:** All 3 contracts deployed and accessible

### Check 3: Backend Health

```bash
curl http://localhost:5000/api/health
```

**Expected:**
```json
{
  "status": "healthy",
  "blockchain": {
    "connected": true,
    "network": "localhost",
    "blockNumber": 150
  }
}
```

### Check 4: Database Connection

```bash
cd backend
npx prisma studio
```

**Expected:** Prisma Studio opens, check for blockchain_hash fields in products table

---

## 📊 Monitoring During Tests

### Watch Hardhat Node Logs (Terminal 1)

```
eth_sendTransaction
  Contract call:       AgriChainProduct#registerProduct
  Transaction:         0x1234...
  From:                0xf39f...
  Gas used:            245678
```

### Watch Backend Logs (Terminal 3)

```
[Blockchain] Product registered: test-product-001
[Blockchain] Transaction hash: 0x1234...
[Blockchain] Waiting for confirmation...
[Blockchain] Transaction confirmed in block 123
```

---

## 🧪 Test Scenarios

### Scenario 1: Register Single Product

```bash
# 1. Create product (backend API)
# 2. Automatically registers on blockchain
# 3. Check logs for transaction hash
# 4. Verify product on blockchain
# 5. Check database for blockchain_hash
```

### Scenario 2: Create Batch

```bash
# 1. Create multiple products
# 2. Create batch with products
# 3. Batch registered on blockchain
# 4. All products linked to batch
# 5. Verify batch integrity
```

### Scenario 3: Track Supply Chain

```bash
# 1. Register product
# 2. Record HARVEST event
# 3. Record SHIPPED event
# 4. Record DELIVERED event
# 5. Get complete timeline from blockchain
```

### Scenario 4: QR Code Verification

```bash
# 1. Register product on blockchain
# 2. Generate QR code with blockchain hash
# 3. Scan QR code
# 4. System fetches blockchain data
# 5. Compares database vs blockchain
# 6. Returns verification status
```

---

## ✅ Success Checklist

After running all tests, verify:

### Smart Contracts
- [ ] All 88+ tests passing
- [ ] 100% function coverage
- [ ] Contracts compile without errors
- [ ] Gas usage is acceptable (<500k gas per transaction)

### Backend Integration
- [ ] Backend connects to blockchain
- [ ] Product registration works
- [ ] Batch registration works
- [ ] Event recording works
- [ ] Verification returns correct data
- [ ] Transaction hashes stored in database

### API Endpoints
- [ ] POST /api/blockchain/register-product (201)
- [ ] GET /api/blockchain/product/:id/verify (200)
- [ ] GET /api/blockchain/product/:id (200)
- [ ] POST /api/blockchain/register-batch (201)
- [ ] POST /api/blockchain/record-event (201)
- [ ] GET /api/qr/verify/:qrCode (200)

### Data Integrity
- [ ] Products have blockchain_hash in database
- [ ] Blockchain data matches database data
- [ ] QR codes contain blockchain hash
- [ ] Verification detects tampering
- [ ] Timeline shows all events

### Performance
- [ ] Blockchain queries < 3 seconds
- [ ] Transaction confirmation < 30 seconds (local)
- [ ] No memory leaks
- [ ] No hanging transactions

---

## 🐛 Common Test Issues

### Issue 1: "Cannot connect to Hardhat node"
**Solution:**
```bash
# Make sure Hardhat node is running
cd blockchain
npx hardhat node
```

### Issue 2: "Contract not deployed"
**Solution:**
```bash
# Deploy contracts first
npx hardhat run scripts/deploy.ts --network localhost
```

### Issue 3: "Tests timeout"
**Solution:**
```bash
# Increase Jest timeout
npx jest --testTimeout=10000
```

### Issue 4: "Private key not found"
**Solution:**
```bash
# Check .env file has PRIVATE_KEY
# Use Hardhat account #0 for local testing
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Issue 5: "Database errors"
**Solution:**
```bash
# Reset database and run migrations
cd backend
npx prisma migrate reset
npx prisma migrate dev
```

---

## 📈 Advanced Testing

### Load Testing

```bash
# Test multiple concurrent transactions
cd backend
npx jest tests/load/blockchain-load.test.ts
```

### Gas Optimization Testing

```bash
cd blockchain
REPORT_GAS=true npm test
```

### Security Testing

```bash
cd blockchain
npm run test:security
```

---

## 📚 Full Documentation

For detailed testing procedures, see:
- [TESTING.md](./TESTING.md) - Complete testing guide
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues
- [API-GUIDE.md](./API-GUIDE.md) - API endpoint documentation

---

## 🎯 Quick Test Commands

```bash
# Complete test suite (run in order)
cd blockchain && npm test                    # 1. Smart contract tests
cd blockchain && npx hardhat node            # 2. Start local blockchain
cd blockchain && npm run deploy:local        # 3. Deploy contracts
cd backend && npm run dev                    # 4. Start backend
cd backend && npm test                       # 5. Backend integration tests

# Quick verification
curl http://localhost:5000/api/health        # Check backend health
curl http://localhost:5000/api/blockchain/monitoring/statistics  # Check blockchain stats
```

---

**🎉 If all tests pass, your blockchain integration is working perfectly!**

For any issues, check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for solutions.
