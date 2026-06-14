# AgriChain Workflow Guide

## Complete Harvest → Product → QR Traceability Flow

### 1. HARVEST RECORDING WORKFLOW
```
📱 Producer Dashboard
    ↓
🌾 Record New Harvest
    ↓ (Fill harvest form)
📋 Harvest Details:
    - Crop Type (tomatoes, apples, etc.)
    - Harvest Date
    - Quantity & Unit (kg, tons)
    - Field Name & Plot Location
    - Quality Grade (A, B, C)
    - Farm Information
    - Harvest Notes
    ↓
💾 Save to Harvest Database
    ↓
📊 Shows in Harvest & Production Page
```

### 2. PRODUCT CONVERSION WORKFLOW
```
📊 Harvest & Production Page
    ↓ (View harvest list)
🌾 Select Harvest (Status: HARVESTED)
    ↓ (Click "Convert" button)
🔄 Harvest Converter Page
    ↓ (Fill conversion form)
📦 Product Details:
    - Product Name (auto-suggested)
    - Description (auto-filled from harvest)
    - Quantity to Convert
    - Batch Number (auto-generated)
    - Product Status ⭐ (NEW: Set initial status)
    - Product Images (optional)
    ↓ (Auto-populated from harvest)
🏭 Origin Information:
    - Farm Name
    - Farmer Name
    - Harvest Date
    - Quality Grade
    - GPS Coordinates
    ↓ (Click "Convert to Product")
💾 Create Product Record
    ↓
🔄 Update Harvest:
    - Status: HARVESTED → CONVERTED
    - Link Product ID
    - Track converted quantity
    ↓
📦 Navigate to Product Page
```

### 3. PRODUCT STATUS TRACKING WORKFLOW
```
📦 New Product Created
    ↓ (Initial status set during conversion)
📊 Product Statuses Available:
    - HARVESTED (just converted from harvest)
    - PROCESSING (being processed/packaged)
    - PACKAGED (ready for shipping)
    - IN_TRANSIT (being transported)
    - DISTRIBUTED (reached distributor)
    - RETAIL_READY (ready for sale)
    - SOLD (purchased by consumer)
    - RECALLED (quality issue)
    ↓
📱 Status Updates:
    - Manual update via Product Edit form
    - Automatic via supply chain events
    ↓
📊 Status Visibility:
    - Products Page (badge display)
    - Product Detail Page
    - Dashboard Metrics
    - QR Code Data (future)
```

### 4. CURRENT DATA FLOW

#### A. Harvest & Production Page Flow:
```
Harvest & Production Page
├── Dashboard Metrics
│   ├── Total Harvests: 8
│   ├── Pending Conversion: 3 (status: HARVESTED)
│   ├── Processing: 2 (status: PROCESSING)
│   └── Converted: 3 (status: CONVERTED)
├── Filters & Search
│   ├── Crop Type filter
│   ├── Status filter
│   ├── Quality Grade filter
│   └── Date range filter
└── Harvest Table
    ├── Harvest Info (crop, date, quantity, quality)
    ├── Status Badge (HARVESTED/PROCESSING/CONVERTED)
    └── Actions:
        ├── Edit (modify harvest details)
        ├── Convert (only for HARVESTED status)
        └── View Product (only for CONVERTED status)
```

#### B. Products Page Flow:
```
My Products Page
├── Dashboard Metrics
│   ├── Total Products: 5
│   ├── Active Products: 4
│   └── Status breakdown
├── View Modes
│   ├── Grid View (cards with images)
│   └── List View (detailed table)
├── Filters & Search
│   ├── Product Type filter
│   ├── Product Status filter ⭐
│   └── Search by name/description
└── Product Display
    ├── Product Info (name, type, batch, origin)
    ├── Status Badge ⭐ (colored based on status)
    ├── Images & Description
    └── Actions:
        ├── Edit Product
        ├── View Details
        └── Generate QR (future)
```

### 5. STATUS TRACKING LOGIC

#### How Product Status Works:
```
1. INITIAL STATUS (During Conversion):
   ┌─────────────────────────────────┐
   │ Harvest Converter Form          │
   │ ├── Product Name               │
   │ ├── Description                │
   │ ├── Quantity                   │
   │ ├── Batch Number               │
   │ └── Product Status ⭐          │
   │     ├── HARVESTED (default)    │
   │     ├── PROCESSING             │
   │     ├── PACKAGED               │
   │     ├── RETAIL_READY           │
   │     └── etc.                   │
   └─────────────────────────────────┘
   
2. STATUS UPDATES (After Creation):
   - Edit Product Form → Change Status
   - Supply Chain Events → Auto Update
   - Manual Dashboard Actions → Quick Update

3. STATUS VISIBILITY:
   - Products Page → Status Badge
   - Product Details → Status Display
   - Harvest Page → "View Product" shows status
   - Dashboard → Status-based metrics
```

### 6. COMPLETE WORKFLOW EXAMPLE

Let's trace a tomato from harvest to product:

```
Step 1: Record Harvest
├── Producer goes to "Harvest & Production"
├── Clicks "Record Harvest"
├── Fills form:
│   ├── Crop: "tomatoes"
│   ├── Date: "2025-11-05"
│   ├── Quantity: "500 kg"
│   ├── Field: "North Field A"
│   ├── Quality: "Grade A"
│   └── Notes: "Perfect ripeness"
└── Status: HARVESTED

Step 2: Convert to Product
├── From Harvest table, click "Convert"
├── Converter auto-fills:
│   ├── Name: "Tomatoes - North Field A"
│   ├── Description: "Premium tomatoes..."
│   ├── Batch: "TOM-20251105-A-123"
│   └── Origin: (from harvest data)
├── Producer sets Status: "PACKAGED"
└── Click "Convert to Product"

Step 3: Product Created
├── New product appears in "My Products"
├── Status badge shows "PACKAGED"
├── Harvest status changes to "CONVERTED"
├── "View Product" button appears in harvest table
└── Product linked to original harvest

Step 4: Status Updates (Future)
├── Change status to "IN_TRANSIT"
├── Update to "DISTRIBUTED"
├── Finally "SOLD"
└── Full traceability chain complete
```

## Current Issues & Solutions Needed

### Issue 1: Status Confusion
**Problem**: Not clear how status flows from harvest → product → updates
**Solution**: 
- Clear status selection in converter
- Visual status flow diagram in UI
- Status update history tracking

### Issue 2: Workflow Clarity
**Problem**: Users don't understand the harvest → product relationship
**Solution**:
- Add workflow guide in UI
- Visual indicators showing conversion links
- Step-by-step wizard interface

### Issue 3: Status Updates
**Problem**: No easy way to update product status after creation
**Solution**:
- Quick status update buttons
- Bulk status operations
- Automatic status progression rules

## Next Steps to Improve Workflow

1. **Add Workflow Guide in UI** - Help section explaining the flow
2. **Visual Status Timeline** - Show product journey visually
3. **Quick Status Updates** - One-click status changes
4. **Harvest-Product Links** - Clear visual connections
5. **QR Code Integration** - Complete the traceability chain

Would you like me to implement any of these improvements?