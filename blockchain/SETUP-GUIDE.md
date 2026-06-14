# 🔧 AgriChain Blockchain - Setup Guide

**Phase 10.1: Environment Setup**  
**Date**: January 16, 2026  
**Status**: ✅ COMPLETE

---

## 📦 What We Installed (100% FREE)

### Core Dependencies:
- **Hardhat** v3.1.4 - Ethereum development framework
- **Ethers.js** v6.16.0 - Library to interact with Ethereum
- **Hardhat Toolbox** - All-in-one plugin with testing tools
- **Hardhat Ethers** - Ethers.js integration for Hardhat
- **Dotenv** - Environment variable management

**Total Cost**: $0 ✅

---

## 📁 Project Structure Created

```
blockchain/
├── .env                          # Environment variables (DO NOT COMMIT)
├── .env.example                  # Template for environment variables
├── .gitignore                    # Git ignore patterns
├── hardhat.config.ts            # Hardhat configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # NPM dependencies and scripts
│
├── contracts/                   # Smart contracts (.sol files)
│   └── (empty - ready for Phase 10.2)
│
├── scripts/                     # Deployment and utility scripts
│   └── test-connection.ts       # Test blockchain connection
│
├── test/                        # Smart contract tests
│   └── (empty - ready for Phase 10.2)
│
└── node_modules/                # Dependencies
```

---

## 🌐 Configured Networks

### 1. **Hardhat Network** (Local - On Your Computer)
```typescript
URL: Built-in (no URL needed)
Chain ID: 31337
Cost: FREE ✅
Speed: Instant transactions
Use: Development and testing
```

**How to use:**
```bash
# Run tests (uses Hardhat Network automatically)
npm test

# Compile contracts
npm run compile
```

### 2. **Localhost Network** (Local Node)
```typescript
URL: http://127.0.0.1:8545
Chain ID: 31337
Cost: FREE ✅
Speed: Instant (on your computer)
Use: Testing with persistent blockchain
```

**How to use:**
```bash
# Terminal 1: Start local blockchain
npm run node

# Terminal 2: Deploy contracts
npm run deploy:local

# Monitor in Terminal 1 (shows all transactions)
```

### 3. **Mumbai Testnet** (Internet - Real Blockchain)
```typescript
URL: https://rpc-mumbai.maticvigil.com/
Chain ID: 80001
Cost: FREE ✅ (uses test MATIC from faucet)
Speed: 2-5 seconds per transaction
Use: Testing, demo, presentations
```

**How to use:**
```bash
# 1. Get test MATIC from faucet (explained below)
# 2. Add your private key to .env file
# 3. Deploy to Mumbai
npm run deploy:mumbai
```

---

## 🔑 Environment Variables Setup

### Step 1: Copy the example file
Your `.env` file is already created with default values.

### Step 2: For Mumbai Testnet (Optional - can do later)

**Get a Test Wallet:**
1. Install MetaMask: https://metamask.io
2. Create a new wallet
3. Switch network to "Polygon Mumbai"
4. Copy your private key (Settings → Security & Privacy → Export Private Key)
5. Paste in `.env` file:
   ```
   PRIVATE_KEY=your_private_key_here
   ```

**Get Test MATIC (FREE):**
1. Go to: https://faucet.polygon.technology/
2. Select "Mumbai" network
3. Enter your wallet address
4. Get 0.5 test MATIC (free!)

**FREE RPC Options (No Signup Required):**
- ✅ Already configured: https://rpc-mumbai.maticvigil.com/

**FREE RPC with Signup (Better Reliability):**
- Alchemy (300M requests/month): https://www.alchemy.com/
- Infura (100k requests/day): https://infura.io/

---

## 🎯 Available NPM Scripts

```bash
# Compile smart contracts
npm run compile

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Start local blockchain node (Terminal 1)
npm run node

# Deploy to local network (Terminal 2)
npm run deploy:local

# Deploy to Mumbai testnet
npm run deploy:mumbai

# Open Hardhat console (local)
npm run console:local

# Open Hardhat console (Mumbai)
npm run console:mumbai

# Clean compiled files
npm run clean

# Verify contract on Mumbai
npm run verify:mumbai
```

---

## 🔍 Monitoring Tools (100% FREE)

### Option 1: Hardhat Console (Built-in) ✅ RECOMMENDED
```bash
# Terminal 1: Start local node
npm run node

# You'll see real-time output:
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts:
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...

# Every transaction will be logged:
eth_sendTransaction
  Contract deployment: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Gas used: 234567
```

### Option 2: Polygonscan Mumbai (For Testnet) ✅ FREE
```
Website: https://mumbai.polygonscan.com/
Features:
- View all your transactions
- See contract details
- Check wallet balance
- Verify smart contracts
- Public blockchain explorer
```

**How to use:**
1. Deploy to Mumbai testnet
2. Copy transaction hash
3. Visit: https://mumbai.polygonscan.com/tx/YOUR_TX_HASH
4. See full transaction details!

### Option 3: Hardhat Console (Interactive) ✅ FREE
```bash
# Open interactive console
npm run console:local

# Run commands:
> const accounts = await ethers.getSigners()
> const balance = await ethers.provider.getBalance(accounts[0].address)
> ethers.formatEther(balance)
'10000.0'
```

### Option 4: Ganache GUI (Optional - Not Required)
```
Download: https://trufflesuite.com/ganache/
Use case: Visual learners, presentations
Note: Hardhat console does the same job without GUI
```

---

## ✅ Testing Your Setup

### Test 1: Verify Installation
```bash
cd "d:\z college project\development\AgriChain-Project\blockchain"
npx hardhat --version
# Should show: 3.1.4
```

### Test 2: Test Local Connection
```bash
npx hardhat run scripts/test-connection.ts

# Expected output:
🔗 Testing Hardhat Connection...

✅ Connected to network:
   Name: hardhat
   Chain ID: 31337
   Current Block: 0

✅ Available Accounts: 20
   Account 0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   Balance: 10000.0 ETH
   Account 1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
   Balance: 10000.0 ETH
   Account 2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
   Balance: 10000.0 ETH

🎉 Hardhat setup is working correctly!
```

### Test 3: Start Local Node
```bash
npm run node

# Expected output:
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
(Lists 20 accounts with 10000 ETH each)
```

---

## 🎯 What Can You See with Monitoring?

### Real-Time Transaction Logs:
```
eth_sendTransaction
  From: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
  To: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Value: 0 ETH
  Gas used: 150000
  Gas price: 8 gwei
  Block: #1234
  Transaction hash: 0x1234abcd...
  
  Contract call: registerProduct("abc-123", "Green Valley Farm", ...)
  Status: ✅ Success
```

### Block Information:
```
Block #1
  Timestamp: 2026-01-16 10:30:00
  Gas used: 150000
  Transactions: 1
  Hash: 0x5678efgh...
```

### Account Balances:
```
Account #0: 0xf39Fd...
  Balance: 9999.999 ETH (spent 0.001 on gas)
```

---

## 🚀 Next Steps

**Phase 10.1: ✅ COMPLETE**

Ready for **Phase 10.2: Smart Contracts Development**
- Write AgriChainProduct.sol
- Write AgriChainBatch.sol  
- Write AgriChainSupplyChain.sol
- Write tests for each contract
- Deploy to local network

---

## 📚 Useful Commands Reference

### Compilation:
```bash
npm run compile          # Compile all contracts
npm run clean            # Remove compiled files
```

### Testing:
```bash
npm test                 # Run all tests
npm run test:coverage    # Test with coverage report
```

### Deployment:
```bash
npm run node            # Start local blockchain
npm run deploy:local    # Deploy to local
npm run deploy:mumbai   # Deploy to Mumbai testnet
```

### Monitoring:
```bash
npm run console:local   # Interactive console (local)
npm run console:mumbai  # Interactive console (Mumbai)
```

### Verification:
```bash
npm run verify:mumbai   # Verify contract on Polygonscan
```

---

## 🎓 Learning Resources (FREE)

- **Hardhat Docs**: https://hardhat.org/docs
- **Ethers.js Docs**: https://docs.ethers.org/v6/
- **Solidity Docs**: https://docs.soliditylang.org/
- **Polygon Mumbai Faucet**: https://faucet.polygon.technology/
- **Polygonscan Mumbai**: https://mumbai.polygonscan.com/

---

## ❓ Troubleshooting

### Problem: "Cannot find module 'hardhat'"
**Solution**: Run `npm install`

### Problem: "Network 'mumbai' not found"
**Solution**: Check `hardhat.config.ts` is properly configured

### Problem: "Private key error"
**Solution**: Add your private key to `.env` file (without 0x prefix)

### Problem: "Insufficient funds"
**Solution**: Get test MATIC from faucet: https://faucet.polygon.technology/

---

**Setup Complete! Ready for smart contract development! 🎉**
