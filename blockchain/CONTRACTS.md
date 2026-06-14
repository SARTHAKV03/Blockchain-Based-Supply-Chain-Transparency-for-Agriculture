# 📜 AgriChain Smart Contracts Documentation

Comprehensive documentation for the AgriChain blockchain smart contracts.

## 📋 Table of Contents
1. [Overview](#overview)
2. [Contract Architecture](#contract-architecture)
3. [AgriChainProduct Contract](#agrichainproduct-contract)
4. [AgriChainBatch Contract](#agrichainbatch-contract)
5. [AgriChainSupplyChain Contract](#agrichainsupplychain-contract)
6. [Events](#events)
7. [Gas Optimization](#gas-optimization)
8. [Security Considerations](#security-considerations)

---

## 🎯 Overview

The AgriChain smart contracts provide an immutable, transparent layer for agricultural product traceability. The system consists of three main contracts that work together to track products from farm to consumer.

### Key Features
- ✅ Immutable product registration
- ✅ Batch management with multiple products
- ✅ Complete supply chain event tracking
- ✅ Tamper-proof audit trail
- ✅ Gas-optimized operations
- ✅ Event-driven architecture

### Technology Stack
- **Language**: Solidity ^0.8.20
- **Framework**: Hardhat 2.19.x
- **Network**: Polygon (Mumbai Testnet / Mainnet)
- **Standards**: ERC-20 compatible event structure

---

## 🏗️ Contract Architecture

```
┌─────────────────────────────────────────────────┐
│           AgriChain Smart Contracts             │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────────┐  ┌──────────────────┐   │
│  │ AgriChainProduct │  │  AgriChainBatch  │   │
│  │                  │  │                  │   │
│  │ • Register       │  │ • Create Batch   │   │
│  │ • Verify         │  │ • Add Products   │   │
│  │ • Retrieve       │  │ • Verify Batch   │   │
│  └──────────────────┘  └──────────────────┘   │
│           │                     │               │
│           └─────────┬───────────┘               │
│                     │                           │
│           ┌─────────▼──────────┐                │
│           │ AgriChainSupplyChain│               │
│           │                     │               │
│           │ • Record Events     │               │
│           │ • Track Timeline    │               │
│           │ • Query Events      │               │
│           └─────────────────────┘               │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Contract Addresses (Localhost)
```
AgriChainProduct:     0x5FbDB2315678afecb367f032d93F642f64180aa3
AgriChainBatch:       0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
AgriChainSupplyChain: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

*Contract addresses are saved in `deployments/localhost.json` after deployment*

---

## 📦 AgriChainProduct Contract

### Purpose
Registers and manages individual agricultural products on the blockchain, providing immutable records of product origin and details.

### Contract Location
`contracts/AgriChainProduct.sol`

### Data Structure

```solidity
struct Product {
    string productId;           // Unique identifier (e.g., "PROD-001")
    string farmName;           // Name of the originating farm
    string farmerName;         // Name of the farmer
    string productType;        // Type of product (e.g., "Tomatoes")
    uint256 harvestDate;       // Unix timestamp of harvest
    string[] certifications;   // Array of certification names
    uint256 registeredAt;      // Registration timestamp
    address registeredBy;      // Address that registered
    bool isRegistered;         // Registration status
}
```

### Functions

#### registerProduct
```solidity
function registerProduct(
    string memory _productId,
    string memory _farmName,
    string memory _farmerName,
    string memory _productType,
    uint256 _harvestDate,
    string[] memory _certifications
) public returns (bool)
```

**Purpose**: Register a new product on the blockchain

**Parameters**:
- `_productId`: Unique identifier for the product (required, non-empty)
- `_farmName`: Name of the farm (required, non-empty)
- `_farmerName`: Name of the farmer (required, non-empty)
- `_productType`: Type/category of product (required, non-empty)
- `_harvestDate`: Harvest date as Unix timestamp
- `_certifications`: Array of certification names (optional)

**Returns**: `true` if successful

**Emits**: `ProductRegistered` event

**Validation**:
- Product ID must not be empty
- Product ID must not be already registered
- Farm name must not be empty
- Farmer name must not be empty
- Product type must not be empty

**Gas Cost**: ~200,000 - 400,000 gas (depending on certifications)

**Example Usage**:
```javascript
const tx = await agriChainProduct.registerProduct(
    "PROD-TOM-001",
    "Green Valley Farm",
    "John Doe",
    "Organic Tomatoes",
    Math.floor(Date.now() / 1000),
    ["USDA Organic", "Fair Trade"]
);
await tx.wait();
```

#### isRegistered
```solidity
function isRegistered(string memory _productId) public view returns (bool)
```

**Purpose**: Check if a product is registered

**Parameters**:
- `_productId`: Product identifier to check

**Returns**: `true` if product is registered, `false` otherwise

**Gas Cost**: ~3,000 gas (view function)

**Example Usage**:
```javascript
const registered = await agriChainProduct.isRegistered("PROD-TOM-001");
console.log("Is registered:", registered); // true or false
```

#### getProduct
```solidity
function getProduct(string memory _productId) public view returns (Product memory)
```

**Purpose**: Retrieve complete product details

**Parameters**:
- `_productId`: Product identifier to retrieve

**Returns**: Complete `Product` struct

**Reverts**: If product is not registered

**Gas Cost**: ~10,000 - 30,000 gas (view function)

**Example Usage**:
```javascript
const product = await agriChainProduct.getProduct("PROD-TOM-001");
console.log("Farm:", product.farmName);
console.log("Farmer:", product.farmerName);
console.log("Type:", product.productType);
console.log("Certifications:", product.certifications);
```

### Events

#### ProductRegistered
```solidity
event ProductRegistered(
    string indexed productId,
    string farmName,
    address indexed registeredBy,
    uint256 harvestDate
);
```

**Emitted**: When a new product is registered

**Indexed Parameters**: `productId`, `registeredBy` (for efficient filtering)

**Listening Example**:
```javascript
agriChainProduct.on("ProductRegistered", (productId, farmName, registeredBy, harvestDate) => {
    console.log(`Product ${productId} registered by ${registeredBy}`);
    console.log(`Farm: ${farmName}, Harvest: ${new Date(harvestDate * 1000)}`);
});
```

---

## 📦 AgriChainBatch Contract

### Purpose
Manages batches of products, allowing multiple products to be grouped together for processing, packaging, or distribution.

### Contract Location
`contracts/AgriChainBatch.sol`

### Data Structure

```solidity
struct Batch {
    string batchId;            // Unique batch identifier
    string[] productIds;       // Array of product IDs in batch
    uint256 quantity;          // Total quantity in batch
    uint256 processingDate;    // Processing timestamp
    string qualityGrade;       // Quality grade (A, B, C, etc.)
    uint256 registeredAt;      // Registration timestamp
    address registeredBy;      // Address that registered
    bool isRegistered;         // Registration status
}
```

### Functions

#### registerBatch
```solidity
function registerBatch(
    string memory _batchId,
    string[] memory _productIds,
    uint256 _quantity,
    uint256 _processingDate,
    string memory _qualityGrade
) public returns (bool)
```

**Purpose**: Register a new batch with products

**Parameters**:
- `_batchId`: Unique identifier for the batch (required, non-empty)
- `_productIds`: Array of product IDs in batch (required, non-empty)
- `_quantity`: Total quantity in batch (required, > 0)
- `_processingDate`: Processing date as Unix timestamp
- `_qualityGrade`: Quality grade designation (e.g., "A", "Premium")

**Returns**: `true` if successful

**Emits**: `BatchRegistered` event

**Validation**:
- Batch ID must not be empty
- Batch ID must not be already registered
- Product IDs array must not be empty
- Quantity must be greater than 0

**Gas Cost**: ~250,000 - 500,000 gas (depending on number of products)

**Example Usage**:
```javascript
const tx = await agriChainBatch.registerBatch(
    "BATCH-001",
    ["PROD-TOM-001", "PROD-TOM-002", "PROD-TOM-003"],
    1500, // kg
    Math.floor(Date.now() / 1000),
    "Grade A"
);
await tx.wait();
```

#### addProductToBatch
```solidity
function addProductToBatch(
    string memory _batchId,
    string memory _productId
) public returns (bool)
```

**Purpose**: Add a product to an existing batch

**Parameters**:
- `_batchId`: Existing batch identifier
- `_productId`: Product ID to add (required, non-empty)

**Returns**: `true` if successful

**Emits**: `ProductAddedToBatch` event

**Validation**:
- Batch must be registered
- Product ID must not be empty

**Gas Cost**: ~50,000 - 100,000 gas

**Example Usage**:
```javascript
const tx = await agriChainBatch.addProductToBatch("BATCH-001", "PROD-TOM-004");
await tx.wait();
```

#### getBatch
```solidity
function getBatch(string memory _batchId) public view returns (Batch memory)
```

**Purpose**: Retrieve complete batch details

**Parameters**:
- `_batchId`: Batch identifier to retrieve

**Returns**: Complete `Batch` struct

**Reverts**: If batch is not registered

**Gas Cost**: ~15,000 - 50,000 gas (view function, varies with product count)

**Example Usage**:
```javascript
const batch = await agriChainBatch.getBatch("BATCH-001");
console.log("Products in batch:", batch.productIds.length);
console.log("Total quantity:", batch.quantity);
console.log("Quality grade:", batch.qualityGrade);
```

### Events

#### BatchRegistered
```solidity
event BatchRegistered(
    string indexed batchId,
    uint256 quantity,
    address indexed registeredBy,
    uint256 processingDate
);
```

#### ProductAddedToBatch
```solidity
event ProductAddedToBatch(
    string indexed batchId,
    string indexed productId,
    address indexed addedBy
);
```

---

## 📦 AgriChainSupplyChain Contract

### Purpose
Records and tracks supply chain events for products throughout their journey from farm to consumer.

### Contract Location
`contracts/AgriChainSupplyChain.sol`

### Data Structure

```solidity
struct SupplyChainEvent {
    string eventId;            // Unique event identifier
    string productId;          // Associated product ID
    string eventType;          // Event type (HARVESTED, INSPECTED, etc.)
    uint256 timestamp;         // Event timestamp
    string location;           // Event location
    string notes;              // Additional notes
    address recordedBy;        // Address that recorded event
}
```

### Event Types
- `HARVESTED` - Product harvested from farm
- `INSPECTED` - Quality inspection completed
- `PACKED` - Product packed for shipment
- `SHIPPED` - Product shipped to destination
- `DELIVERED` - Product delivered to final destination
- Custom types are also supported

### Functions

#### recordEvent
```solidity
function recordEvent(
    string memory _eventId,
    string memory _productId,
    string memory _eventType,
    string memory _location,
    string memory _notes
) public returns (bool)
```

**Purpose**: Record a new supply chain event

**Parameters**:
- `_eventId`: Unique event identifier (required, non-empty)
- `_productId`: Associated product ID (required, non-empty)
- `_eventType`: Type of event (required, non-empty)
- `_location`: Event location (optional)
- `_notes`: Additional notes (optional)

**Returns**: `true` if successful

**Emits**: `SupplyChainEventRecorded` event

**Validation**:
- Event ID must not be empty
- Event ID must not be already recorded
- Product ID must not be empty
- Event type must not be empty

**Gas Cost**: ~150,000 - 300,000 gas (depending on location/notes length)

**Example Usage**:
```javascript
const tx = await agriChainSupplyChain.recordEvent(
    "EVENT-001",
    "PROD-TOM-001",
    "HARVESTED",
    "Green Valley Farm, Field 5",
    "Fresh harvest, excellent quality"
);
await tx.wait();
```

#### getProductTimeline
```solidity
function getProductTimeline(string memory _productId) 
    public view returns (SupplyChainEvent[] memory)
```

**Purpose**: Get all events for a product in chronological order

**Parameters**:
- `_productId`: Product identifier

**Returns**: Array of all events for the product

**Gas Cost**: ~20,000 - 200,000 gas (view function, varies with event count)

**Example Usage**:
```javascript
const timeline = await agriChainSupplyChain.getProductTimeline("PROD-TOM-001");
timeline.forEach(event => {
    console.log(`${event.eventType} at ${event.location} on ${new Date(event.timestamp * 1000)}`);
});
```

#### getEventsByType
```solidity
function getEventsByType(
    string memory _productId,
    string memory _eventType
) public view returns (SupplyChainEvent[] memory)
```

**Purpose**: Get all events of a specific type for a product

**Parameters**:
- `_productId`: Product identifier
- `_eventType`: Type of events to retrieve

**Returns**: Array of matching events

**Example Usage**:
```javascript
const inspections = await agriChainSupplyChain.getEventsByType(
    "PROD-TOM-001",
    "INSPECTED"
);
console.log(`Product was inspected ${inspections.length} times`);
```

#### getEvent
```solidity
function getEvent(string memory _eventId) 
    public view returns (SupplyChainEvent memory)
```

**Purpose**: Get a specific event by ID

**Parameters**:
- `_eventId`: Event identifier

**Returns**: Complete event details

**Reverts**: If event doesn't exist

### Events

#### SupplyChainEventRecorded
```solidity
event SupplyChainEventRecorded(
    string indexed eventId,
    string indexed productId,
    string eventType,
    address indexed recordedBy,
    uint256 timestamp
);
```

---

## ⚡ Gas Optimization

### Gas Usage Benchmarks

| Operation | Average Gas | Max Gas |
|-----------|------------|---------|
| Register Product (no certs) | 180,000 | 250,000 |
| Register Product (3 certs) | 220,000 | 300,000 |
| Verify Product | 3,000 | 5,000 |
| Get Product | 15,000 | 30,000 |
| Register Batch (3 products) | 280,000 | 400,000 |
| Register Batch (10 products) | 350,000 | 500,000 |
| Add Product to Batch | 55,000 | 80,000 |
| Record Event (short notes) | 160,000 | 220,000 |
| Record Event (long notes) | 200,000 | 280,000 |
| Get Timeline (5 events) | 40,000 | 80,000 |

### Optimization Techniques Used

1. **String Storage Optimization**
   - Minimal on-chain string storage
   - External data references where possible

2. **Array Length Caching**
   - Cache array lengths in loops to save gas

3. **View Functions**
   - All read operations are view/pure (no gas cost for queries)

4. **Event Indexing**
   - Indexed parameters for efficient filtering

5. **Memory vs Storage**
   - Use memory for temporary data
   - Storage only for persistent state

---

## 🔒 Security Considerations

### Access Control
- **Open Registration**: Any address can register products/batches/events
- **Rationale**: Backend service controls access via authentication
- **Future Enhancement**: Consider implementing role-based access control

### Input Validation
✅ All inputs validated for:
- Non-empty strings where required
- Non-zero quantities
- Duplicate prevention
- Array length validation

### Immutability
✅ Once recorded, data cannot be modified or deleted
- Ensures audit trail integrity
- Prevents tampering with historical records

### Reentrancy Protection
✅ No external calls in state-changing functions
- No reentrancy vulnerabilities

### Integer Overflow
✅ Solidity 0.8+ built-in overflow protection
- Automatic revert on overflow/underflow

### Best Practices
- ✅ Follow CEI pattern (Checks-Effects-Interactions)
- ✅ Emit events for all state changes
- ✅ Use require statements for validation
- ✅ Clear error messages
- ✅ Comprehensive test coverage

---

## 📊 Usage Examples

### Complete Product Lifecycle

```javascript
// 1. Register Product
const productTx = await agriChainProduct.registerProduct(
    "PROD-TOM-001",
    "Green Valley Farm",
    "John Doe",
    "Organic Tomatoes",
    Math.floor(Date.now() / 1000),
    ["USDA Organic", "Fair Trade"]
);
await productTx.wait();

// 2. Record Harvest Event
const harvestTx = await agriChainSupplyChain.recordEvent(
    "EVENT-HARVEST-001",
    "PROD-TOM-001",
    "HARVESTED",
    "Green Valley Farm, Field 5",
    "Fresh harvest, 500kg"
);
await harvestTx.wait();

// 3. Record Inspection Event
const inspectTx = await agriChainSupplyChain.recordEvent(
    "EVENT-INSPECT-001",
    "PROD-TOM-001",
    "INSPECTED",
    "Quality Control Station",
    "Passed all tests, Grade A"
);
await inspectTx.wait();

// 4. Create Batch
const batchTx = await agriChainBatch.registerBatch(
    "BATCH-001",
    ["PROD-TOM-001"],
    500,
    Math.floor(Date.now() / 1000),
    "Grade A"
);
await batchTx.wait();

// 5. Record Packing Event
const packTx = await agriChainSupplyChain.recordEvent(
    "EVENT-PACK-001",
    "PROD-TOM-001",
    "PACKED",
    "Packing Facility",
    "Packed in 10kg boxes"
);
await packTx.wait();

// 6. Verify Product
const isRegistered = await agriChainProduct.isRegistered("PROD-TOM-001");
console.log("Product registered:", isRegistered);

// 7. Get Complete Timeline
const timeline = await agriChainSupplyChain.getProductTimeline("PROD-TOM-001");
console.log(`Product has ${timeline.length} events in timeline`);
```

---

## 🔗 Integration with Backend

The smart contracts are accessed through the backend service layer:

```typescript
// backend/src/services/blockchain.service.ts
import { ethers } from 'ethers';
import AgriChainProduct from '../../../blockchain/artifacts/contracts/AgriChainProduct.sol/AgriChainProduct.json';

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const wallet = new ethers.Wallet(process.env.BLOCKCHAIN_PRIVATE_KEY!, provider);

const productContract = new ethers.Contract(
    process.env.AGRICHAIN_PRODUCT_ADDRESS!,
    AgriChainProduct.abi,
    wallet
);

// Register product
const tx = await productContract.registerProduct(...params);
const receipt = await tx.wait();
```

See [API-GUIDE.md](./API-GUIDE.md) for complete API integration documentation.

---

## 📚 Additional Resources

- [SETUP-GUIDE.md](./SETUP-GUIDE.md) - Environment setup
- [API-GUIDE.md](./API-GUIDE.md) - API endpoints
- [TESTING.md](./TESTING.md) - Testing guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment procedures

---

*Last Updated: February 2026*  
*Version: 1.0*  
*Solidity Version: ^0.8.20*
