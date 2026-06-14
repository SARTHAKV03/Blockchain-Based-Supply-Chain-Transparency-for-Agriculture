# Nonce Caching Issue - RESOLVED ✅

## Date: February 25, 2026

## Problem Summary
The backend blockchain integration was completely blocked by a persistent nonce caching issue in ethers.js v6 `Wallet` class. Every blockchain write operation failed with:
```
Error: nonce has already been used (NONCE_EXPIRED)
Message: "Nonce too low. Expected nonce to be X but got Y"
```

## Root Cause
Both the deployment script and backend service were using `eth ers.Wallet` directly, which caches nonces internally. This cache persists across:
- Backend restarts
- Blockchain restarts  
- Database clears
- Complete environment resets

Manual nonce parameters (`{ nonce: await getTransactionCount(...) }`) were **ignored** by the Wallet's internal nonce tracker.

## Solution Applied
Wrapped all `Wallet` instances with `ethers.NonceManager`:

### 1. Deployment Script (blockchain/scripts/deploy.ts)
```typescript
// BEFORE (failed):
const deployer = new ethers.Wallet(privateKey, provider);
const contract = await ContractFactory.deploy();

// AFTER (works):
const wallet = new ethers.Wallet(privateKey, provider);
const deployer = new ethers.NonceManager(wallet);
const contract = await ContractFactory.deploy();
```

### 2. Backend Service (backend/src/services/blockchain.service.ts)
```typescript
// BEFORE (failed):
private signer!: ethers.Wallet;

async initialize() {
  this.signer = new ethers.Wallet(this.config.privateKey, this.provider);
}

// AFTER (works):
private signer!: ethers.Signer;  // Changed type to accept NonceManager

async initialize() {
  const wallet = new ethers.Wallet(this.config.privateKey, this.provider);
  this.signer = new ethers.NonceManager(wallet);
}
```

## Test Results

### Deployment
```bash
✅ AgriChainProduct: 0x5FbDB2315678afecb367f032d93F642f64180aa3
✅ AgriChainBatch: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512  
✅ AgriChainSupplyChain: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

All three contracts deployed successfully in sequence without nonce conflicts.

### Backend Integration
```
Block #4: AgriChainProduct#registerProduct
- Transaction: 0x5e78acc711d0cd948093b4d2410f8e30f846be8c18038c636164665adfcdf278
- Gas used: 508,320 of 508,320
- Status: ✅ SUCCESS
```

Product registration completed successfully on blockchain.

### Smart Contract Validation  
```
Block #5: Duplicate registration attempt
- Error: "Product already registered"
- Gas used: 37,650 (rejected by contract logic)
- Status: ✅ Working as intended
```

Smart contract properly rejects duplicate products.

## Fix Attempts History
Before finding the solution, tried 5 different approaches (all failed):

1. ❌ Explicit nonce parameter: `await contract.method(...params, { nonce })`
2. ❌ Change nonce source: 'pending' → 'latest'  
3. ❌ Reset wallet tracker: `await signer.getNonce('pending')`
4. ❌ Debug logging (logs never appeared - compilation cache issue)
5. ❌ Manual transaction population with `populateTransaction()`
6. ✅ **NonceManager wrapper** - SOLUTION

## Environmental Details
- **ethers.js version**: 6.16.0
- **Hardhat version**: 3.1.4
- **TypeScript version**: 5.9.3
- **Node.js**: Latest LTS
- **Network**: Local Hardhat (Chain ID: 31337)

## Files Modified
1. `blockchain/scripts/deploy.ts` - Lines 24-29 (added NonceManager)
2. `backend/src/services/blockchain.service.ts` - Lines 76 (changed type), 115-117 (added NonceManager)
3. `backend/.env` - Updated contract addresses after successful deployment

## Verification Status
| Component | Status |
|-----------|--------|
| Smart Contracts | ✅ Deployed & Tested |
| Deployment Script | ✅ Fixed with NonceManager |
| Backend Service | ✅ Fixed with NonceManager |
| Product Registration | ✅ Working |
| Batch Registration | ⏸️ Ready to test |
| Event Recording | ⏸️ Ready to test |

## Next Steps
1. ✅ **COMPLETE**: Nonce caching issue resolved
2. ⏹️ Test batch registration on blockchain
3. ⏹️ Test supply chain event recording
4. ⏹️ Run comprehensive E2E test suite
5. ⏹️ Document all blockchain integration patterns

## Lessons Learned
- **ethers.js v6 Wallet**: Has internal nonce caching that cannot be overridden with manual params
- **NonceManager**: Purpose-built solution for nonce tracking across multiple transactions
- **Type flexibility**: Use `ethers.Signer` instead of `ethers.Wallet` for interface declarations
- **Clean deployments**: Always restart blockchain when testing deployment scripts
- **Debugging**: TypeScript compilation cache can hide code changes (logs not appearing)

## Impact
This fix **unblocks the entire blockchain integration testing pipeline**:
```
Phase 1: ✅ Smart Contracts (6/6 tests passing)
Phase 2: ✅ Backend Integration (nonce issue RESOLVED)
Phase 3: ⏹️ End-to-End Testing (can now proceed)
Phase 4: ⏹️ Frontend Integration (can now proceed)  
Phase 5: ⏹️ Production Readiness (can now proceed)
```

---

**Status**: ✅ **RESOLVED - BLOCKCHAIN WRITE OPERATIONS WORKING**  
**Time to Resolution**: ~2 hours (15+ environment resets, 6 fix attempts)  
**Final Solution**: NonceManager wrapper around Wallet instances
