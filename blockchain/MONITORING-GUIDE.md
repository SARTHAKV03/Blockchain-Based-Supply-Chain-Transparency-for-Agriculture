# 📊 AgriChain Blockchain - Monitoring Guide

**How to see what's happening on the blockchain (100% FREE)**

---

## 🎯 Monitoring Options

### Option 1: Hardhat Console Output (RECOMMENDED) ✅

**Best for**: Development, seeing real-time transactions

**How to use:**
```bash
# Terminal 1: Start local blockchain node
cd "d:\z college project\development\AgriChain-Project\blockchain"
npx hardhat node
```

**What you'll see:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========

WARNING: These accounts, and their private keys, are publicly known.
Any funds sent to them on Mainnet or any other live network WILL BE LOST.

Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

... (18 more accounts)

WARNING: These accounts, and their private keys, are publicly known.
Any funds sent to them on Mainnet or any other live network WILL BE LOST.
```

**When you deploy/interact with contracts, you'll see:**
```
eth_sendTransaction
  Contract deployment: AgriChainProduct
  Contract address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Transaction: 0x1234abcd5678...
  From: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
  Value: 0 ETH
  Gas used: 234567 of 30000000
  Block #1: 0x5678efgh...
  
eth_sendTransaction
  Contract call: registerProduct("abc-123", "Green Valley Farm", ...)
  To: 0x5FbDB2315678afecb367f032d93F642f64180aa3 (AgriChainProduct)
  From: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
  Gas used: 150000 of 30000000
  Block #2: 0x9012ijkl...
```

**Cost:** FREE ✅  
**Setup:** No setup needed, just run `npx hardhat node`

---

### Option 2: Hardhat Interactive Console ✅

**Best for**: Manual testing, checking values

**How to use:**
```bash
# Terminal 1: Start node
npx hardhat node

# Terminal 2: Open console
npx hardhat console --network localhost
```

**What you can do:**
```javascript
// Get accounts
const accounts = await ethers.getSigners()
console.log(accounts[0].address)
// Output: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

// Check balance
const balance = await ethers.provider.getBalance(accounts[0].address)
console.log(ethers.formatEther(balance))
// Output: 10000.0

// Get block number
await ethers.provider.getBlockNumber()
// Output: 0

// Load deployed contract
const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"
const Product = await ethers.getContractFactory("AgriChainProduct")
const product = Product.attach(contractAddress)

// Call contract functions
const isRegistered = await product.isRegistered("abc-123")
console.log(isRegistered)
// Output: true

// Get product details
const productData = await product.getProduct("abc-123")
console.log(productData)
// Output: { productId: 'abc-123', farmName: 'Green Valley', ... }
```

**Cost:** FREE ✅  
**Setup:** Just open console after starting node

---

### Option 3: Backend Logging (Custom) ✅

**Best for**: Production monitoring, debugging

**In your backend code:**
```typescript
// src/services/blockchain.service.ts

async registerProduct(productData) {
  console.log("🔗 Registering product on blockchain...");
  console.log(`   Product ID: ${productData.productId}`);
  console.log(`   Farm: ${productData.farmName}`);
  
  const tx = await contract.registerProduct(...);
  console.log(`   Transaction Hash: ${tx.hash}`);
  console.log(`   Waiting for confirmation...`);
  
  const receipt = await tx.wait();
  console.log(`   ✅ Confirmed in block #${receipt.blockNumber}`);
  console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
  console.log(`   Contract address: ${receipt.to}`);
  
  return {
    hash: tx.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString()
  };
}
```

**Console Output:**
```
🔗 Registering product on blockchain...
   Product ID: abc-123
   Farm: Green Valley Farm
   Transaction Hash: 0x1234abcd5678efgh...
   Waiting for confirmation...
   ✅ Confirmed in block #5
   Gas used: 150000
   Contract address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

**Cost:** FREE ✅  
**Setup:** Just add console.log statements in your code

---

### Option 4: Polygonscan (For Mumbai Testnet) ✅

**Best for**: Public verification, sharing with professors/clients

**How to use:**
1. Deploy contract to Mumbai testnet: `npm run deploy:mumbai`
2. Copy the contract address or transaction hash
3. Visit: https://mumbai.polygonscan.com/

**Search options:**
- Transaction: https://mumbai.polygonscan.com/tx/YOUR_TX_HASH
- Contract: https://mumbai.polygonscan.com/address/YOUR_CONTRACT_ADDRESS
- Wallet: https://mumbai.polygonscan.com/address/YOUR_WALLET_ADDRESS

**What you can see:**
- ✅ All transactions
- ✅ Contract source code (after verification)
- ✅ Function calls
- ✅ Event logs
- ✅ Gas costs
- ✅ Block confirmations
- ✅ Complete blockchain history

**Example URL:**
```
https://mumbai.polygonscan.com/tx/0x1234abcd5678efgh9012ijkl...
```

**Shows:**
```
Transaction Details
├─ Status: Success ✅
├─ Block: 12345 (1000 confirmations)
├─ From: 0xYourWallet
├─ To: AgriChainProduct Contract
├─ Value: 0 MATIC
├─ Gas Used: 150,000 (30%)
├─ Gas Price: 30 Gwei
├─ Total Cost: 0.0045 MATIC ($0.003)

Input Data (Function Call):
registerProduct(
  productId: "abc-123",
  farmName: "Green Valley Farm",
  farmerName: "John Doe",
  ...
)

Event Logs:
ProductRegistered(
  productId: "abc-123",
  farmName: "Green Valley Farm",
  timestamp: 1705392000
)
```

**Cost:** FREE ✅  
**Setup:** No setup needed, just visit website

---

### Option 5: Ganache GUI (Optional - Not Required) 

**Best for**: Visual learning, presentations, teaching

**Download:** https://trufflesuite.com/ganache/

**What it shows:**
- 📊 Visual blockchain explorer
- 💰 Account balances (with updates)
- 📦 Blocks and transactions
- ⚙️ Contract deployments
- 🔍 Event logs
- 📈 Charts and graphs

**Screenshots:**
```
Accounts Tab:
├─ Account 1: 0xf39Fd... (9999.95 ETH)
├─ Account 2: 0x7099... (10000.00 ETH)
└─ Account 3: 0x3C44... (10000.00 ETH)

Blocks Tab:
├─ Block 0: Genesis Block
├─ Block 1: Contract Deployment (Gas: 234567)
├─ Block 2: registerProduct (Gas: 150000)
└─ Block 3: registerBatch (Gas: 200000)

Transactions Tab:
├─ 0x1234... ✅ Success (Contract Deployment)
├─ 0x5678... ✅ Success (registerProduct)
└─ 0x9012... ✅ Success (registerBatch)
```

**Cost:** FREE ✅  
**Setup:** Download and install (optional)

**Note:** Hardhat node does the same job without GUI. Only use if you prefer visual interface.

---

## 🎯 Recommended Monitoring Setup

### For Development (Local):
```
Terminal 1: npx hardhat node
├─ See all transactions in real-time
├─ See gas costs
├─ See contract addresses
└─ See error messages

Terminal 2: Your backend server
├─ npm run dev
└─ Add console.log for blockchain operations

Terminal 3: Testing
├─ Run your API tests
└─ See results in Terminal 1 & 2
```

### For Testing/Demo (Mumbai Testnet):
```
Backend:
├─ Deploy to Mumbai
├─ Get transaction hashes
└─ Share Polygonscan links

Polygonscan:
├─ View on https://mumbai.polygonscan.com/
├─ Show to professors
└─ Share with team
```

---

## 📝 What Information You Can Monitor

### 1. **Transaction Details**
```
✅ Transaction Hash
✅ From Address
✅ To Address (Contract)
✅ Value (ETH/MATIC)
✅ Gas Used
✅ Gas Price
✅ Total Cost
✅ Block Number
✅ Confirmations
✅ Timestamp
✅ Status (Success/Failed)
```

### 2. **Contract Information**
```
✅ Contract Address
✅ Deployment Transaction
✅ Contract Creator
✅ Creation Date
✅ Total Transactions
✅ Function Calls
✅ Event Logs
✅ Source Code (if verified)
```

### 3. **Account Information**
```
✅ Wallet Address
✅ Balance (ETH/MATIC)
✅ Transaction Count
✅ Transactions Sent
✅ Transactions Received
✅ Gas Spent
```

### 4. **Product Traceability** (Your Data)
```
✅ Product Registration
✅ Batch Creation
✅ Supply Chain Events
✅ Quality Inspections
✅ Ownership Changes
✅ Complete Timeline
```

---

## 🚀 Quick Start Monitoring

### Step 1: Start Blockchain
```bash
cd "d:\z college project\development\AgriChain-Project\blockchain"
npx hardhat node
```

### Step 2: See Real-Time Activity
Watch Terminal 1 for all blockchain activity!

### Step 3: Optional Console
```bash
# In another terminal
npx hardhat console --network localhost

# Run commands
> await ethers.provider.getBlockNumber()
> await ethers.provider.getBalance("0xf39Fd...")
```

---

## 💡 Tips

1. **Keep Terminal 1 visible** - See every transaction as it happens
2. **Add logging** - Put console.log in your blockchain service
3. **Use Polygonscan** - Great for demos and verification
4. **Save transaction hashes** - Store in database for audit trail
5. **Monitor gas costs** - Optimize if costs are high

---

## ❓ Common Questions

### Q: Do I need Ganache GUI?
**A:** No! Hardhat node shows everything in terminal. Only use Ganache if you prefer GUI.

### Q: Can I see blockchain activity in my backend?
**A:** Yes! Add console.log statements in your blockchain.service.ts

### Q: How do I share blockchain proof with others?
**A:** Deploy to Mumbai testnet, then share Polygonscan URL

### Q: Is monitoring free?
**A:** Yes! All monitoring options are 100% FREE ✅

### Q: What's the easiest way to monitor?
**A:** Just run `npx hardhat node` and watch Terminal 1!

---

## 🎓 Example Monitoring Session

```bash
# Terminal 1: Start node
$ npx hardhat node
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

# Terminal 2: Deploy contract
$ npm run deploy:local
Deploying AgriChainProduct...
Contract deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

# Terminal 1 shows:
eth_sendTransaction
  Contract deployment: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Gas used: 234567

# Terminal 2: Register product via API
$ curl -X POST http://localhost:5000/api/products
{
  "success": true,
  "blockchainHash": "0x1234abcd...",
  "blockNumber": 2
}

# Terminal 1 shows:
eth_sendTransaction
  Contract call: registerProduct
  Gas used: 150000
  Block #2

# Terminal 3: Check in console
$ npx hardhat console --network localhost
> await ethers.provider.getBlockNumber()
2
> // Product is on blockchain!
```

---

**You're all set for blockchain monitoring! 🎉**

No additional setup needed - just run `npx hardhat node` and watch the magic happen! ✨
