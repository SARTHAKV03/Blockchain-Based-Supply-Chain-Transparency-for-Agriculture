# 🔧 AgriChain Blockchain Troubleshooting Guide

Common issues and solutions for AgriChain blockchain integration.

## 📋 Table of Contents
1. [General Issues](#general-issues)
2. [Setup & Installation](#setup--installation)
3. [Smart Contract Issues](#smart-contract-issues)
4. [Deployment Issues](#deployment-issues)
5. [Backend Integration Issues](#backend-integration-issues)
6. [Transaction Issues](#transaction-issues)
7. [Performance Issues](#performance-issues)
8. [Network Issues](#network-issues)

---

## 🔍 General Issues

### Issue: "Cannot find module" errors

**Symptoms:**
```
Error: Cannot find module '@nomicfoundation/hardhat-toolbox'
```

**Solutions:**
```bash
# 1. Clean install dependencies
cd blockchain
rm -rf node_modules package-lock.json
npm install

# 2. Verify Node.js version
node --version  # Should be v18+

# 3. Clear npm cache
npm cache clean --force
npm install
```

---

### Issue: TypeScript compilation errors

**Symptoms:**
```
Error: TS2307: Cannot find module 'ethers' or its corresponding type declarations
```

**Solutions:**
```bash
# 1. Install TypeScript dependencies
npm install --save-dev @types/node typescript ts-node

# 2. Check tsconfig.json exists
cat tsconfig.json

# 3. Rebuild TypeScript
npx tsc --build --clean
npx tsc
```

---

## 🛠️ Setup & Installation

### Issue: Hardhat node fails to start

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::8545
```

**Solutions:**
```powershell
# 1. Kill process using port 8545 (Windows)
netstat -ano | findstr :8545
taskkill /PID <PID> /F

# 2. Or use different port
npx hardhat node --port 8546

# 3. Update backend/.env
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8546
```

---

### Issue: Database connection failed

**Symptoms:**
```
Error: Can't reach database server at localhost:5432
```

**Solutions:**
```bash
# 1. Check PostgreSQL is running (Windows)
Get-Service -Name postgresql*

# 2. Start PostgreSQL
Start-Service postgresql-x64-15

# 3. Test connection
psql -U postgres -h localhost

# 4. Verify DATABASE_URL in backend/.env
DATABASE_URL="postgresql://postgres:password@localhost:5432/agrichain"
```

---

## 📜 Smart Contract Issues

### Issue: Contract compilation fails

**Symptoms:**
```
Error HH600: Compilation failed
```

**Solutions:**
```bash
# 1. Check Solidity version in hardhat.config.ts
# Should be: solidity: "0.8.20"

# 2. Clean artifacts
npx hardhat clean

# 3. Recompile
npx hardhat compile

# 4. If still failing, check contract syntax
npx solc contracts/AgriChainProduct.sol
```

---

### Issue: Tests fail with "invalid address"

**Symptoms:**
```
Error: invalid address (argument="address", value=undefined)
```

**Solutions:**
```typescript
// 1. Ensure contract is deployed in beforeEach
beforeEach(async () => {
  [owner] = await ethers.getSigners();
  const Factory = await ethers.getContractFactory("AgriChainProduct");
  contract = await Factory.deploy();
  await contract.waitForDeployment(); // Important!
});

// 2. Get address correctly (ethers v6)
const address = await contract.getAddress(); // Not contract.address
```

---

### Issue: "Nonce too high" error

**Symptoms:**
```
Error: nonce has already been used
```

**Solutions:**
```bash
# 1. Reset Hardhat node (restarts blockchain state)
# Stop: Ctrl+C
# Restart: npx hardhat node

# 2. For MetaMask, reset account
# MetaMask → Settings → Advanced → Reset Account

# 3. Clear cached nonce in code
const nonce = await provider.getTransactionCount(address, "latest");
```

---

## 🚀 Deployment Issues

### Issue: Deployment fails with "insufficient funds"

**Symptoms:**
```
Error: insufficient funds for gas * price + value
```

**Solutions:**
```bash
# For localhost:
# - Ensure Hardhat node is running
# - Use provided test accounts (10,000 ETH each)

# For Mumbai:
# 1. Check balance
npx hardhat run scripts/check-balance.ts --network mumbai

# 2. Get more test MATIC
# Visit: https://faucet.polygon.technology/

# For Polygon:
# Purchase MATIC from exchange and transfer to wallet
```

---

### Issue: Deployment succeeds but contracts not accessible

**Symptoms:**
```
Error: call revert exception
```

**Solutions:**
```bash
# 1. Verify contract addresses in backend/.env
cat backend/.env | grep AGRICHAIN

# 2. Check deployment file
cat blockchain/deployments/localhost.json

# 3. Ensure backend is using correct network
echo $BLOCKCHAIN_NETWORK  # Should match deployment network

# 4. Restart backend server
cd backend
npm run dev
```

---

### Issue: Contract verification fails on PolygonScan

**Symptoms:**
```
Error: Failed to verify contract
```

**Solutions:**
```bash
# 1. Check POLYGONSCAN_API_KEY in .env
echo $POLYGONSCAN_API_KEY

# 2. Wait a few minutes after deployment
# Network needs time to propagate

# 3. Verify with explicit constructor args
npx hardhat verify --network mumbai CONTRACT_ADDRESS \
  --constructor-args arguments.js

# 4. Check compiler version matches
# hardhat.config.ts solidity version should match deployed version
```

---

## 🔗 Backend Integration Issues

### Issue: "Contract not deployed" error

**Symptoms:**
```
Error: Contract not deployed on network
```

**Solutions:**
```typescript
// 1. Check contract address is set
console.log('Product Address:', process.env.AGRICHAIN_PRODUCT_ADDRESS);

// 2. Verify network matches
console.log('Network:', process.env.BLOCKCHAIN_NETWORK);
console.log('RPC URL:', process.env.BLOCKCHAIN_RPC_URL);

// 3. Test contract connection
const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const code = await provider.getCode(process.env.AGRICHAIN_PRODUCT_ADDRESS);
console.log('Contract deployed:', code !== '0x');
```

---

### Issue: "Invalid blockchain product ID" error

**Symptoms:**
```
Error: Product ID cannot be empty
```

**Solutions:**
```typescript
// 1. Check product has blockchainProductId
const product = await prisma.product.findUnique({
  where: { id: productId }
});
console.log('Blockchain ID:', product.blockchainProductId);

// 2. Ensure product is created with blockchain ID
await prisma.product.create({
  data: {
    ...productData,
    blockchainProductId: generateProductId(), // Add this!
  }
});

// 3. Update existing products
await prisma.product.updateMany({
  where: { blockchainProductId: null },
  data: { blockchainProductId: generateProductId() }
});
```

---

### Issue: "Private key invalid" error

**Symptoms:**
```
Error: invalid private key
```

**Solutions:**
```bash
# 1. Check private key format (should start with 0x)
echo $BLOCKCHAIN_PRIVATE_KEY

# 2. For Hardhat, use test account private key
BLOCKCHAIN_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# 3. Never use mainnet private key in .env (use environment variables)

# 4. Verify key is not corrupted
# Should be 66 characters (0x + 64 hex characters)
```

---

## 💸 Transaction Issues

### Issue: Transaction reverted with "execution reverted"

**Symptoms:**
```
Error: execution reverted: Product already registered
```

**Solutions:**
```typescript
// 1. Check product is not already registered
const isRegistered = await productContract.isRegistered(productId);
if (isRegistered) {
  throw new Error('Product already registered');
}

// 2. Use try-catch for better error handling
try {
  const tx = await productContract.registerProduct(...);
  await tx.wait();
} catch (error) {
  console.error('Transaction failed:', error.reason || error.message);
}

// 3. Check input validation
// - Product ID not empty
// - Farm name not empty
// - Valid harvest date
```

---

### Issue: Transaction pending forever

**Symptoms:**
```
Transaction submitted but never confirms
```

**Solutions:**
```typescript
// 1. Set timeout for transaction waiting
const tx = await contract.registerProduct(...);
const receipt = await Promise.race([
  tx.wait(),
  new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Transaction timeout')), 120000)
  )
]);

// 2. Increase gas price (for congestion)
const tx = await contract.registerProduct(..., {
  gasPrice: ethers.parseUnits('50', 'gwei') // Increase if needed
});

// 3. Check transaction status on PolygonScan
console.log('View transaction:', `https://mumbai.polygonscan.com/tx/${tx.hash}`);
```

---

### Issue: "Gas estimation failed" error

**Symptoms:**
```
Error: cannot estimate gas; transaction may fail
```

**Solutions:**
```typescript
// 1. Manually set gas limit
const tx = await contract.registerProduct(..., {
  gasLimit: 500000
});

// 2. Check input parameters are valid
console.log('Product ID:', productId);
console.log('Farm Name:', farmName);

// 3. Test call before sending transaction
try {
  await contract.registerProduct.staticCall(...); // Simulate transaction
  const tx = await contract.registerProduct(...);  // Actually send
} catch (error) {
  console.error('Transaction would fail:', error);
}
```

---

## ⚡ Performance Issues

### Issue: Slow blockchain queries

**Symptoms:**
```
QR verification taking > 5 seconds
```

**Solutions:**
```typescript
// 1. Implement caching
import NodeCache from 'node-cache';
const cache = new NodeCache({ stdTTL: 300 }); // 5 min cache

async function getProductDetails(productId: string) {
  const cacheKey = `product:${productId}`;
  let product = cache.get(cacheKey);
  
  if (!product) {
    product = await blockchainService.getProductDetails(productId);
    cache.set(cacheKey, product);
  }
  
  return product;
}

// 2. Use faster RPC endpoint
// Mumbai: https://rpc-mumbai.maticvigil.com
// Polygon: https://polygon-rpc.com

// 3. Batch requests
const [product, timeline] = await Promise.all([
  blockchainService.getProductDetails(productId),
  blockchainService.getProductTimeline(productId)
]);
```

---

### Issue: High gas costs

**Symptoms:**
```
Transactions costing > 500,000 gas
```

**Solutions:**
```typescript
// 1. Optimize string storage
// Store hash instead of full string when possible

// 2. Batch operations
// Instead of 10 separate registerProduct calls, consider batch function

// 3. Monitor gas usage in tests
REPORT_GAS=true npm test

// 4. Use gas-efficient data types
// uint256 is cheaper than string
// bool is cheaper than uint

// 5. Avoid loops in smart contracts
// Use events and off-chain processing when possible
```

---

## 🌐 Network Issues

### Issue: "Network request failed"

**Symptoms:**
```
Error: could not detect network
```

**Solutions:**
```bash
# 1. Check Hardhat node is running
curl http://127.0.0.1:8545 -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# 2. Check RPC URL is correct
echo $BLOCKCHAIN_RPC_URL

# 3. Test network connectivity
npx hardhat run scripts/check-health.ts --network localhost

# 4. For Mumbai/Polygon, check internet connection
ping rpc-mumbai.maticvigil.com
```

---

### Issue: "Chain ID mismatch"

**Symptoms:**
```
Error: chain ID mismatch
```

**Solutions:**
```typescript
// 1. Verify chain ID in contract calls
const network = await provider.getNetwork();
console.log('Connected to chain ID:', network.chainId);

// Expected chain IDs:
// - Hardhat: 31337
// - Mumbai: 80001
// - Polygon: 137

// 2. Update hardhat.config.ts
networks: {
  mumbai: {
    url: process.env.MUMBAI_RPC_URL,
    chainId: 80001, // Must match
    accounts: [process.env.PRIVATE_KEY!]
  }
}
```

---

## 🔍 Debugging Tools

### Enable Debug Logging

```typescript
// backend/src/services/blockchain.service.ts
const DEBUG = process.env.DEBUG_BLOCKCHAIN === 'true';

function debugLog(...args: any[]) {
  if (DEBUG) {
    console.log('[BLOCKCHAIN DEBUG]', ...args);
  }
}
```

```bash
# Run with debug logging
DEBUG_BLOCKCHAIN=true npm run dev
```

---

### Monitor Transactions in Real-Time

```bash
cd blockchain

# Start monitoring
npx hardhat run scripts/monitor.ts --network localhost
```

---

### Check System Health

```bash
cd blockchain

# Comprehensive health check
npx hardhat run scripts/check-health.ts --network localhost
```

---

## 🆘 Getting Help

If you're still experiencing issues:

1. **Check Logs**
   ```bash
   # Backend logs
   tail -f backend/logs/app.log
   
   # Blockchain logs (Hardhat console output)
   ```

2. **Review Documentation**
   - [SETUP-GUIDE.md](./SETUP-GUIDE.md)
   - [CONTRACTS.md](./CONTRACTS.md)
   - [API-GUIDE.md](./API-GUIDE.md)
   - [DEPLOYMENT.md](./DEPLOYMENT.md)

3. **Test in Isolation**
   ```bash
   # Test smart contracts only
   cd blockchain && npm test
   
   # Test backend only
   cd backend && npm test
   ```

4. **Check GitHub Issues**
   - Search existing issues
   - Create new issue with:
     - Error message
     - Steps to reproduce
     - Environment details (OS, Node version, network)
     - Relevant logs

5. **Community Resources**
   - [Hardhat Documentation](https://hardhat.org/docs)
   - [Ethers.js Documentation](https://docs.ethers.org/)
   - [Polygon Documentation](https://docs.polygon.technology/)
   - Stack Overflow (tag: hardhat, ethers.js, polygon)

---

## 📊 Common Error Codes

| Error Code | Meaning | Solution |
|------------|---------|----------|
| `ECONNREFUSED` | Cannot connect to Hardhat node | Start Hardhat node |
| `ETIMEDOUT` | Network timeout | Check internet/RPC URL |
| `INSUFFICIENT_FUNDS` | Not enough ETH/MATIC | Add funds to wallet |
| `NONCE_EXPIRED` | Nonce already used | Reset account/node |
| `UNPREDICTABLE_GAS_LIMIT` | Gas estimation failed | Check transaction validity |
| `CALL_EXCEPTION` | Contract call reverted | Check contract logic/inputs |
| `NETWORK_ERROR` | Network issue | Check connectivity |
| `INVALID_ARGUMENT` | Wrong parameter type | Verify function parameters |

---

## ✅ Prevention Checklist

Before deploying or making changes:

- [ ] All tests passing
- [ ] Environment variables set correctly
- [ ] Hardhat node running (for local)
- [ ] Database migrated and running
- [ ] Contract addresses updated in backend
- [ ] Private keys secured (never committed)
- [ ] Sufficient wallet balance
- [ ] Network connectivity verified
- [ ] Logs monitored during operation

---

*Last Updated: February 2026*  
*For additional support, see documentation or create a GitHub issue*
