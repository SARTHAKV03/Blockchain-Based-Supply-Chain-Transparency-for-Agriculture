# 🚀 AgriChain Blockchain Deployment Guide

Complete guide for deploying AgriChain blockchain smart contracts to different networks.

## 📋 Table of Contents
1. [Overview](#overview)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Local Development Deployment](#local-development-deployment)
4. [Mumbai Testnet Deployment](#mumbai-testnet-deployment)
5. [Polygon Mainnet Deployment](#polygon-mainnet-deployment)
6. [Post-Deployment Configuration](#post-deployment-configuration)
7. [Verification](#verification)
8. [Monitoring](#monitoring)

---

## 🎯 Overview

AgriChain supports deployment to three networks:

| Network | Purpose | Cost | Use Case |
|---------|---------|------|----------|
| **Hardhat Localhost** | Development | Free | Local testing and development |
| **Polygon Mumbai** | Testing | Free (Testnet MATIC) | Public testnet deployment |
| **Polygon Mainnet** | Production | Real MATIC | Production deployment |

### Architecture Deployment

```
┌─────────────────────────────────────────────┐
│         Smart Contract Deployment           │
├─────────────────────────────────────────────┤
│                                             │
│  1. AgriChainProduct.sol                    │
│     ├─ Product registration                 │
│     ├─ Product verification                 │
│     └─ Product retrieval                    │
│                                             │
│  2. AgriChainBatch.sol                      │
│     ├─ Batch creation                       │
│     ├─ Product addition                     │
│     └─ Batch verification                   │
│                                             │
│  3. AgriChainSupplyChain.sol                │
│     ├─ Event recording                      │
│     ├─ Timeline tracking                    │
│     └─ Event retrieval                      │
│                                             │
└─────────────────────────────────────────────┘
```

---

## ✅ Pre-Deployment Checklist

### 1. Code Preparation

- [ ] All contracts compiled successfully
- [ ] All tests passing (88+ tests)
- [ ] Test coverage meets targets (95%+)
- [ ] Gas optimization completed
- [ ] Code reviewed and audited
- [ ] Documentation complete

```bash
# Verify contracts compile
cd blockchain
npm run compile

# Run all tests
npm test

# Check coverage
npm run test:coverage

# Check gas usage
REPORT_GAS=true npm test
```

### 2. Environment Setup

- [ ] Node.js v18+ installed
- [ ] npm dependencies installed
- [ ] Environment variables configured
- [ ] Wallet with sufficient funds
- [ ] RPC endpoints configured

### 3. Security Checks

- [ ] Private keys stored securely (never commit to git)
- [ ] `.env` file in `.gitignore`
- [ ] No hardcoded sensitive data
- [ ] Access controls reviewed
- [ ] Input validation complete

---

## 🏠 Local Development Deployment

### Step 1: Start Hardhat Node

**Terminal 1:**
```bash
cd blockchain
npx hardhat node
```

This will:
- Start local Ethereum node on `http://127.0.0.1:8545`
- Create 20 test accounts with 10,000 ETH each
- Display account addresses and private keys
- Reset blockchain state on restart

**Expected Output:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

### Step 2: Deploy Contracts

**Terminal 2:**
```bash
cd blockchain
npx hardhat run scripts/deploy.ts --network localhost
```

**Expected Output:**
```
==================================================
    AgriChain Smart Contracts Deployment
==================================================

Network: localhost
Chain ID: 31337
Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Balance: 10000.0 ETH

--------------------------------------------------
Deploying AgriChainProduct...
--------------------------------------------------
✓ AgriChainProduct deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Transaction Hash: 0x...
  Gas Used: 1,234,567

--------------------------------------------------
Deploying AgriChainBatch...
--------------------------------------------------
✓ AgriChainBatch deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
  Transaction Hash: 0x...
  Gas Used: 1,456,789

--------------------------------------------------
Deploying AgriChainSupplyChain...
--------------------------------------------------
✓ AgriChainSupplyChain deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
  Transaction Hash: 0x...
  Gas Used: 1,678,901

==================================================
    Deployment Summary
==================================================
✓ All contracts deployed successfully
✓ Contract addresses saved to: deployments/localhost.json
✓ Total Gas Used: 4,370,257
✓ Deployment completed in 3.2 seconds

Next Steps:
1. Update backend/.env with contract addresses
2. Start backend server: cd backend && npm run dev
3. Run tests: npm test
```

### Step 3: Update Backend Configuration

```bash
# Copy contract addresses from deployment output
cd ../backend

# Update .env file
nano .env
```

Add/update these lines:
```env
BLOCKCHAIN_NETWORK=localhost
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
AGRICHAIN_PRODUCT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
AGRICHAIN_BATCH_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
AGRICHAIN_SUPPLY_CHAIN_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
BLOCKCHAIN_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Step 4: Verify Deployment

```bash
cd blockchain

# Run health check
npx hardhat run scripts/check-health.ts --network localhost
```

**Expected Output:**
```
🔍 Checking AgriChain Blockchain Health...

✓ Network Connection: HEALTHY
  - Network: localhost (Chain ID: 31337)
  - Current Block: 10

✓ Contract Deployments: HEALTHY
  - AgriChainProduct: Deployed ✓
  - AgriChainBatch: Deployed ✓
  - AgriChainSupplyChain: Deployed ✓

✓ Contract Functionality: HEALTHY
  - Test product registered ✓
  - Test batch created ✓
  - Test event recorded ✓

✓ Gas Prices: HEALTHY
  - Current Gas Price: 1 gwei

✓ Account Balance: HEALTHY
  - Balance: 9998.5 ETH

==================================================
System Status: ALL SYSTEMS OPERATIONAL ✓
==================================================
```

---

## 🌐 Mumbai Testnet Deployment

### Step 1: Get Mumbai MATIC

1. **Create MetaMask Wallet**
   - Install MetaMask browser extension
   - Create new wallet or import existing
   - Save seed phrase securely

2. **Add Mumbai Network**
   ```
   Network Name: Polygon Mumbai
   RPC URL: https://rpc-mumbai.maticvigil.com
   Chain ID: 80001
   Currency Symbol: MATIC
   Block Explorer: https://mumbai.polygonscan.com
   ```

3. **Get Test MATIC**
   - Visit [Mumbai Faucet](https://faucet.polygon.technology/)
   - Enter your wallet address
   - Complete captcha
   - Receive 0.5 MATIC (usually within 1 minute)
   - Can request once every 24 hours

### Step 2: Configure Mumbai Environment

Create/update `blockchain/.env`:

```env
# Mumbai Testnet Configuration
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
PRIVATE_KEY=your_wallet_private_key_here
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Gas Configuration
MUMBAI_GAS_LIMIT=5000000
MUMBAI_GAS_PRICE=30000000000
```

**⚠️ Security Warning:**
- Never commit `.env` to git
- Use a separate wallet for testnet
- Never use mainnet private key on testnet
- Store keys securely (use hardware wallet for mainnet)

### Step 3: Deploy to Mumbai

```bash
cd blockchain

# Deploy contracts
npx hardhat run scripts/deploy.ts --network mumbai
```

**Deployment will take 1-2 minutes**

**Expected Output:**
```
==================================================
    AgriChain Smart Contracts Deployment
==================================================

Network: mumbai
Chain ID: 80001
Deployer: 0xYourAddress
Balance: 0.48 MATIC

⏳ Deploying AgriChainProduct (this may take 30-60 seconds)...
✓ Deployed to: 0xABCD1234...
  View on PolygonScan: https://mumbai.polygonscan.com/address/0xABCD1234...
  
⏳ Deploying AgriChainBatch...
✓ Deployed to: 0xEFGH5678...
  
⏳ Deploying AgriChainSupplyChain...
✓ Deployed to: 0xIJKL9012...

==================================================
Deployment Complete! ✓
Contract addresses saved to: deployments/mumbai.json
==================================================
```

### Step 4: Verify Contracts on PolygonScan

```bash
# Verify AgriChainProduct
npx hardhat verify --network mumbai 0xABCD1234...

# Verify AgriChainBatch
npx hardhat verify --network mumbai 0xEFGH5678...

# Verify AgriChainSupplyChain
npx hardhat verify --network mumbai 0xIJKL9012...
```

**Verification Bennefits:**
- Source code visible on PolygonScan
- Public can read contract code
- Increases trust and transparency
- Enables direct contract interaction via PolygonScan

### Step 5: Update Backend for Mumbai

```env
# backend/.env
BLOCKCHAIN_NETWORK=mumbai
BLOCKCHAIN_RPC_URL=https://rpc-mumbai.maticvigil.com
AGRICHAIN_PRODUCT_ADDRESS=0xABCD1234...
AGRICHAIN_BATCH_ADDRESS=0xEFGH5678...
AGRICHAIN_SUPPLY_CHAIN_ADDRESS=0xIJKL9012...
BLOCKCHAIN_PRIVATE_KEY=your_wallet_private_key
```

---

## 🏭 Polygon Mainnet Deployment

**⚠️ CRITICAL: Only for production deployment with real MATIC**

### Prerequisites

- [ ] Complete security audit
- [ ] All tests passing on Mumbai for 1+ week
- [ ] No critical issues found
- [ ] Sufficient MATIC for deployment (~5-10 MATIC)
- [ ] Backup and disaster recovery plan
- [ ] Monitoring systems in place

### Cost Estimation

| Contract | Estimated Gas | Cost (at 30 gwei) |
|----------|--------------|-------------------|
| AgriChainProduct | ~1,500,000 | ~0.045 MATIC (~$0.04) |
| AgriChainBatch | ~1,800,000 | ~0.054 MATIC (~$0.05) |
| AgriChainSupplyChain | ~2,000,000 | ~0.060 MATIC (~$0.05) |
| **Total** | **~5,300,000** | **~0.16 MATIC (~$0.14)** |

*Prices based on 30 gwei gas price and MATIC at $0.90*

### Step 1: Get Production MATIC

1. **Purchase MATIC**
   - Buy from exchange (Coinbase, Binance, etc.)
   - Transfer to your deployment wallet
   - Ensure 10-15 MATIC for deployment + buffer

2. **Add Polygon Mainnet**
   ```
   Network Name: Polygon Mainnet
   RPC URL: https://polygon-rpc.com
   Chain ID: 137
   Currency Symbol: MATIC
   Block Explorer: https://polygonscan.com
   ```

### Step 2: Final Security Checks

```bash
# Run full test suite
npm test

# Security audit
npm audit

# Check for vulnerabilities
slither . # (if Slither installed)
```

### Step 3: Configure Mainnet Environment

```env
# blockchain/.env
POLYGON_RPC_URL=https://polygon-rpc.com
PRIVATE_KEY=your_production_wallet_private_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

### Step 4: Deploy to Mainnet

```bash
cd blockchain

# DOUBLE CHECK YOU'RE ON MAINNET
npx hardhat run scripts/deploy.ts --network polygon

# Confirm deployment prompt
# Type 'yes' to proceed
```

### Step 5: Verify on PolygonScan

```bash
npx hardhat verify --network polygon CONTRACT_ADDRESS
```

### Step 6: Configure Production Backend

```env
# backend/.env (PRODUCTION)
NODE_ENV=production
BLOCKCHAIN_NETWORK=polygon
BLOCKCHAIN_RPC_URL=https://polygon-rpc.com
AGRICHAIN_PRODUCT_ADDRESS=0xMainnetAddress1...
AGRICHAIN_BATCH_ADDRESS=0xMainnetAddress2...
AGRICHAIN_SUPPLY_CHAIN_ADDRESS=0xMainnetAddress3...
BLOCKCHAIN_PRIVATE_KEY=production_wallet_private_key
```

---

## ⚙️ Post-Deployment Configuration

### 1. Save Contract Addresses

Contract addresses are automatically saved to:
```
blockchain/deployments/
├── localhost.json
├── mumbai.json
└── polygon.json
```

**Example: deployments/mumbai.json**
```json
{
  "network": "mumbai",
  "chainId": 80001,
  "deployedAt": "2026-02-24T12:00:00.000Z",
  "deployer": "0xYourAddress",
  "contracts": {
    "AgriChainProduct": {
      "address": "0xABCD1234...",
      "transactionHash": "0x...",
      "blockNumber": 12345678
    },
    "AgriChainBatch": {
      "address": "0xEFGH5678...",
      "transactionHash": "0x...",
      "blockNumber": 12345679
    },
    "AgriChainSupplyChain": {
      "address": "0xIJKL9012...",
      "transactionHash": "0x...",
      "blockNumber": 12345680
    }
  }
}
```

### 2. Update Backend Configuration Script

Create `backend/scripts/update-contract-addresses.ts`:

```typescript
import * as fs from 'fs';
import * as path from 'path';

const network = process.argv[2] || 'localhost';
const deploymentsPath = path.join(__dirname, '../../blockchain/deployments', `${network}.json`);
const envPath = path.join(__dirname, '../.env');

// Read deployment addresses
const deployment = JSON.parse(fs.readFileSync(deploymentsPath, 'utf-8'));

// Update .env file
let envContent = fs.readFileSync(envPath, 'utf-8');
envContent = envContent.replace(
  /AGRICHAIN_PRODUCT_ADDRESS=.*/,
  `AGRICHAIN_PRODUCT_ADDRESS=${deployment.contracts.AgriChainProduct.address}`
);
envContent = envContent.replace(
  /AGRICHAIN_BATCH_ADDRESS=.*/,
  `AGRICHAIN_BATCH_ADDRESS=${deployment.contracts.AgriChainBatch.address}`
);
envContent = envContent.replace(
  /AGRICHAIN_SUPPLY_CHAIN_ADDRESS=.*/,
  `AGRICHAIN_SUPPLY_CHAIN_ADDRESS=${deployment.contracts.AgriChainSupplyChain.address}`
);

fs.writeFileSync(envPath, envContent);
console.log(`✓ Updated .env with ${network} contract addresses`);
```

**Usage:**
```bash
cd backend
npx ts-node scripts/update-contract-addresses.ts mumbai
```

### 3. Restart Backend

```bash
cd backend
npm run dev  # Development
# or
npm start    # Production
```

---

## ✅ Verification

### 1. Health Check

```bash
cd blockchain
npx hardhat run scripts/check-health.ts --network <network>
```

### 2. Test Registration

```bash
# Register a test product
curl -X POST http://localhost:5000/api/blockchain/register-product \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": "test-product-id"}'

# Verify on blockchain
curl http://localhost:5000/api/blockchain/product/PROD-TEST-001/verify
```

### 3. Monitor First Transactions

- Check PolygonScan for transaction confirmations
- Verify events are emitted correctly
- Monitor gas usage

---

## 📊 Monitoring

### Setup Monitoring

1. **Use Monitoring Script**
   ```bash
   cd blockchain
   npx hardhat run scripts/monitor.ts --network <network>
   ```

2. **Monitor Dashboard**
   ```bash
   curl http://localhost:5000/api/blockchain/monitoring/dashboard
   ```

3. **Check Alerts**
   ```bash
   curl http://localhost:5000/api/blockchain/monitoring/alerts
   ```

### Key Metrics to Monitor

- Transaction success rate (target: >99%)
- Average gas used per transaction
- Response times
- Failed transactions
- Wallet balance

See [MONITORING-GUIDE.md](./MONITORING-GUIDE.md) for complete monitoring setup.

---

## 🔄 Redeployment

If you need to redeploy (e.g., fixing bugs):

**⚠️ WARNING: Redeploying creates NEW contract addresses**

1. Fix issues in code
2. Run full test suite
3. Deploy new contracts
4. Update backend with new addresses
5. **Old contract data is NOT migrated automatically**

**For production, consider:**
- Upgradeable proxy patterns (OpenZeppelin)
- Data migration scripts
- Gradual migration strategy

---

## 📚 Additional Resources

- [SETUP-GUIDE.md](./SETUP-GUIDE.md) - Environment setup
- [TESTING.md](./TESTING.md) - Testing guide
- [MONITORING-GUIDE.md](./MONITORING-GUIDE.md) - Monitoring setup
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues

---

*Last Updated: February 2026*  
*Deployment Tool: Hardhat 2.19.x*  
*Supported Networks: Hardhat, Mumbai, Polygon*
