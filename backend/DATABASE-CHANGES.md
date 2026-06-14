# Database Schema Changes - Phase 10.3

## Overview
This document details the database schema changes made to support blockchain integration in the AgriChain project. These changes enable tracking of blockchain transactions, verification status, and provide a complete audit trail for products, batches, and supply chain events.

## Migration Information
- **Migration Name**: `20260224114619_add_blockchain_fields`
- **Date Applied**: February 24, 2026
- **Prisma Client Version**: 5.22.0
- **Database**: PostgreSQL (agrichain_db)

---

## Schema Changes

### 1. Products Table (`products`)

#### New Columns Added
| Column Name | Type | Nullable | Default | Description |
|------------|------|----------|---------|-------------|
| `blockchain_hash` | TEXT | Yes | NULL | Unique hash of product data stored on blockchain |
| `blockchain_tx_hash` | TEXT | Yes | NULL | Transaction hash from blockchain registration |
| `is_blockchain_verified` | BOOLEAN | No | false | Whether product is verified on blockchain |
| `blockchain_timestamp` | TIMESTAMP(3) | Yes | NULL | Timestamp when product was registered on blockchain |
| `blockchain_network` | TEXT | Yes | 'localhost' | Blockchain network (localhost/polygon-mumbai) |

#### Purpose
Enable products to be registered on the AgriChainProduct smart contract and track their blockchain verification status. Each product can now maintain a reference to its immutable blockchain record.

#### Example Usage
```typescript
const product = await prisma.product.create({
  data: {
    name: "Organic Tomatoes",
    // ... other product fields
    blockchainHash: "0x1234567890abcdef...",
    blockchainTxHash: "0x9876543210fedcba...",
    isBlockchainVerified: true,
    blockchainTimestamp: new Date(),
    blockchainNetwork: "localhost"
  }
});
```

---

### 2. Product Batches Table (`product_batches`)

#### New Columns Added
| Column Name | Type | Nullable | Default | Description |
|------------|------|----------|---------|-------------|
| `blockchain_hash` | TEXT | Yes | NULL | Unique hash of batch data stored on blockchain |
| `blockchain_tx_hash` | TEXT | Yes | NULL | Transaction hash from blockchain registration |
| `is_blockchain_verified` | BOOLEAN | No | false | Whether batch is verified on blockchain |
| `blockchain_timestamp` | TIMESTAMP(3) | Yes | NULL | Timestamp when batch was registered on blockchain |

#### Purpose
Track batch-level blockchain registration using the AgriChainBatch smart contract. Batches can group multiple products and provide aggregate traceability.

#### Example Usage
```typescript
const batch = await prisma.productBatch.create({
  data: {
    batchNumber: "BATCH-2026-001",
    // ... other batch fields
    blockchainHash: "0xabcdef1234567890...",
    blockchainTxHash: "0xfedcba0987654321...",
    isBlockchainVerified: true,
    blockchainTimestamp: new Date()
  }
});
```

---

### 3. Supply Chain Events Table (`supply_chain_events`)

#### New Columns Added
| Column Name | Type | Nullable | Default | Description |
|------------|------|----------|---------|-------------|
| `blockchain_hash` | TEXT | Yes | NULL | Unique hash of event data stored on blockchain |
| `is_blockchain_verified` | BOOLEAN | No | false | Whether event is verified on blockchain |

#### Existing Columns Retained
- `blockchain_tx_hash` - Already existed, now part of complete blockchain tracking

#### Purpose
Record immutable supply chain events (HARVESTED, PACKAGED, SHIPPED, DELIVERED) on the AgriChainSupplyChain smart contract. Provides complete product journey traceability.

#### Example Usage
```typescript
const event = await prisma.supplyChainEvent.create({
  data: {
    eventType: "HARVESTED",
    productId: "product-uuid",
    // ... other event fields
    blockchainHash: "0x1a2b3c4d5e6f...",
    blockchainTxHash: "0x6f5e4d3c2b1a...",
    isBlockchainVerified: true
  }
});
```

---

### 4. Blockchain Transactions Table (NEW - `blockchain_transactions`)

#### Schema Definition
```sql
CREATE TABLE "blockchain_transactions" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,        -- PRODUCT, BATCH, EVENT
    "entity_id" TEXT NOT NULL,          -- UUID reference
    "transaction_hash" TEXT NOT NULL,   -- Blockchain tx hash
    "block_number" INTEGER NOT NULL,    -- Block number
    "network" TEXT NOT NULL DEFAULT 'localhost',
    "gas_used" TEXT,                    -- Gas cost in wei
    "status" TEXT NOT NULL DEFAULT 'PENDING',  -- PENDING, CONFIRMED, FAILED
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMP(3),        -- When tx was confirmed
    
    CONSTRAINT "blockchain_transactions_pkey" PRIMARY KEY ("id")
);
```

#### Indexes
1. **Unique Index**: `transaction_hash` - Prevents duplicate transactions
2. **Composite Index**: `(entity_type, entity_id)` - Fast entity lookups
3. **Index**: `transaction_hash` - Quick transaction verification

#### Purpose
Complete audit trail for all blockchain operations. Tracks transaction lifecycle from creation to confirmation, enabling:
- Transaction status monitoring
- Failed transaction retry logic
- Gas usage analysis
- Historical blockchain operation queries

#### Entity Types
- `PRODUCT` - Product registration transactions
- `BATCH` - Batch registration transactions
- `EVENT` - Supply chain event recording transactions

#### Status Flow
```
PENDING → CONFIRMED (success)
   ↓
FAILED (error/revert)
```

#### Example Usage
```typescript
// Record transaction initiation
const txRecord = await prisma.blockchainTransaction.create({
  data: {
    id: uuid(),
    entityType: "PRODUCT",
    entityId: productId,
    transactionHash: txReceipt.hash,
    blockNumber: txReceipt.blockNumber,
    network: "localhost",
    gasUsed: txReceipt.gasUsed.toString(),
    status: "PENDING"
  }
});

// Update on confirmation
await prisma.blockchainTransaction.update({
  where: { id: txRecord.id },
  data: {
    status: "CONFIRMED",
    confirmedAt: new Date()
  }
});

// Query all product blockchain operations
const productHistory = await prisma.blockchainTransaction.findMany({
  where: {
    entityType: "PRODUCT",
    entityId: productId
  },
  orderBy: { createdAt: "desc" }
});
```

---

## Benefits of These Changes

### 1. **Immutable Traceability**
   - Products, batches, and events are recorded on blockchain
   - Cannot be tampered with or altered after registration
   - Provides cryptographic proof of authenticity

### 2. **Complete Audit Trail**
   - BlockchainTransaction table tracks all blockchain operations
   - Status tracking enables monitoring and error handling
   - Gas usage tracking for cost analysis

### 3. **Verification System**
   - `isBlockchainVerified` flag indicates sync status
   - Consumers can verify product authenticity via QR codes
   - Backend can detect and retry failed transactions

### 4. **Multi-Network Support**
   - `blockchainNetwork` field supports multiple environments
   - Easy migration from localhost → polygon-mumbai → polygon-mainnet
   - Network-specific queries and filtering

### 5. **Performance Optimization**
   - Indexed blockchain_tx_hash for fast verification
   - Composite index on entity_type + entity_id
   - Efficient queries for product history and timeline

---

## Migration SQL

```sql
-- Products Table
ALTER TABLE "products" 
  ADD COLUMN "blockchain_network" TEXT DEFAULT 'localhost',
  ADD COLUMN "blockchain_timestamp" TIMESTAMP(3),
  ADD COLUMN "blockchain_tx_hash" TEXT,
  ADD COLUMN "is_blockchain_verified" BOOLEAN NOT NULL DEFAULT false;

-- Product Batches Table
ALTER TABLE "product_batches" 
  ADD COLUMN "blockchain_hash" TEXT,
  ADD COLUMN "blockchain_timestamp" TIMESTAMP(3),
  ADD COLUMN "blockchain_tx_hash" TEXT,
  ADD COLUMN "is_blockchain_verified" BOOLEAN NOT NULL DEFAULT false;

-- Supply Chain Events Table
ALTER TABLE "supply_chain_events" 
  ADD COLUMN "blockchain_hash" TEXT,
  ADD COLUMN "is_blockchain_verified" BOOLEAN NOT NULL DEFAULT false;

-- New Blockchain Transactions Table
CREATE TABLE "blockchain_transactions" (
    -- See Schema Definition above
);

CREATE UNIQUE INDEX "blockchain_transactions_transaction_hash_key" 
  ON "blockchain_transactions"("transaction_hash");

CREATE INDEX "blockchain_transactions_entity_type_entity_id_idx" 
  ON "blockchain_transactions"("entity_type", "entity_id");

CREATE INDEX "blockchain_transactions_transaction_hash_idx" 
  ON "blockchain_transactions"("transaction_hash");
```

---

## Next Steps (Phase 10.3 Continued)

### 1. Backend Blockchain Service (`blockchain.service.ts`)
   - Load contract ABIs from `blockchain/artifacts/`
   - Connect to blockchain network using ethers.js
   - Implement contract interaction methods:
     - `registerProduct()`
     - `registerBatch()`
     - `recordEvent()`
     - `verifyProduct()`
     - `getProductFromBlockchain()`
     - `getBatchProducts()`
     - `getProductTimeline()`

### 2. Service Integration
   - Update `product.service.ts`:
     - Call `blockchainService.registerProduct()` after DB save
     - Store blockchain hash and tx hash
     - Mark as verified when confirmed
   - Update `batch.service.ts`:
     - Register batches on blockchain
     - Link products to batch
   - Update `event.service.ts`:
     - Record events on blockchain
     - Track event verification status

### 3. API Endpoints (`blockchain.controller.ts`)
   ```typescript
   POST   /api/blockchain/register/product/:id
   POST   /api/blockchain/register/batch/:id
   POST   /api/blockchain/event/:productId
   GET    /api/blockchain/verify/product/:id
   GET    /api/blockchain/product/:id/history
   GET    /api/blockchain/transaction/:txHash
   ```

### 4. Testing
   - Unit tests for blockchain service
   - Integration tests for contract interactions
   - E2E tests for complete flow
   - Gas usage analysis

---

## Database Statistics

### Before Migration
- Total tables: ~15
- Products table columns: ~25
- Events table columns: ~15

### After Migration
- Total tables: ~16 (+1 blockchain_transactions)
- Products table columns: ~30 (+5 blockchain fields)
- Product batches table columns: ~15 (+4 blockchain fields)
- Events table columns: ~18 (+2 blockchain fields)
- New indexes: 3 (blockchain_transactions)

---

## Rollback Procedure (If Needed)

```sql
-- Remove blockchain fields from products
ALTER TABLE "products" 
  DROP COLUMN "blockchain_network",
  DROP COLUMN "blockchain_timestamp",
  DROP COLUMN "blockchain_tx_hash",
  DROP COLUMN "is_blockchain_verified";

-- Remove blockchain fields from product_batches
ALTER TABLE "product_batches" 
  DROP COLUMN "blockchain_hash",
  DROP COLUMN "blockchain_timestamp",
  DROP COLUMN "blockchain_tx_hash",
  DROP COLUMN "is_blockchain_verified";

-- Remove blockchain fields from supply_chain_events
ALTER TABLE "supply_chain_events" 
  DROP COLUMN "blockchain_hash",
  DROP COLUMN "is_blockchain_verified";

-- Drop blockchain transactions table
DROP TABLE "blockchain_transactions";
```

---

## Contact & Resources

- **Smart Contracts**: `blockchain/contracts/`
- **Deployment Info**: `blockchain/deployments/deployment-unknown-latest.json`
- **ABIs**: `blockchain/artifacts/contracts/`
- **Prisma Schema**: `backend/prisma/schema.prisma`
- **Migration Files**: `backend/prisma/migrations/20260224114619_add_blockchain_fields/`

---

**Document Version**: 1.0  
**Last Updated**: February 24, 2026  
**Status**: ✅ Applied Successfully
