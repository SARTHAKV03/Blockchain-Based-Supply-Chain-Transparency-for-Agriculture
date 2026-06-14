# Phase 5: Batch Management - API Testing Guide

## 🎯 Overview

This guide provides step-by-step instructions for testing all Phase 5 Batch Management endpoints.

---

## 📋 Prerequisites

### 1. Services Running
```bash
# PostgreSQL
# Status: Should be running on port 5432

# Redis
redis-server
# Should be running on port 6379

# Backend Server
cd backend
npm run dev
# Running on http://localhost:5000
```

### 2. Get Authentication Token
```bash
# Register as Producer
POST http://localhost:5000/api/auth/register
{
  "email": "producer@example.com",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Producer",
  "role": "PRODUCER"
}

# Login
POST http://localhost:5000/api/auth/login
{
  "email": "producer@example.com",
  "password": "Password123"
}

# Save the accessToken from response
```

### 3. Create Products (Required)
```bash
# First create a harvest
POST http://localhost:5000/api/harvests
Authorization: Bearer YOUR_ACCESS_TOKEN
{
  "cropType": "Tomatoes",
  "harvestDate": "2026-01-05",
  "quantity": 500,
  "unit": "kg",
  "fieldName": "North Field",
  "qualityGrade": "A_GRADE"
}

# Convert harvest to products (do this 2-3 times)
POST http://localhost:5000/api/products/from-harvest
Authorization: Bearer YOUR_ACCESS_TOKEN
{
  "harvestId": "HARVEST_ID_FROM_ABOVE",
  "quantity": 100,
  "name": "Premium Organic Tomatoes",
  "category": "VEGETABLES",
  "pricePerUnit": 50
}

# Save product IDs for batch creation
```

---

## 🧪 Test Scenarios

### Test 1: Create Batch ✅

**Endpoint:** `POST /api/batches`

**Request:**
```json
{
  "batchName": "Premium Tomato Batch #1",
  "productIds": [
    "YOUR_PRODUCT_ID_1",
    "YOUR_PRODUCT_ID_2"
  ],
  "notes": "High-quality organic tomatoes for premium market",
  "destinationType": "retail",
  "destinationDetails": {
    "name": "Fresh Foods Market",
    "address": "123 Market Street, Delhi",
    "contactPerson": "Rajesh Kumar",
    "phone": "+91-9876543210",
    "email": "rajesh@freshfoods.com"
  }
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Batch created successfully",
  "data": {
    "id": "batch-uuid",
    "batchName": "Premium Tomato Batch #1",
    "batchCode": "BAT-1704718800000-X7Y2K9M",
    "status": "DRAFT",
    "totalQuantity": "200.00",
    "unit": "kg",
    "averageUnitPrice": "50.00",
    "products": [...],
    "createdAt": "2026-01-08T..."
  }
}
```

**What to Verify:**
- ✅ Batch created with DRAFT status
- ✅ Unique batch code generated
- ✅ Total quantity calculated correctly
- ✅ Average price calculated
- ✅ Products included in response
- ✅ Destination details saved

---

### Test 2: List Batches ✅

**Endpoint:** `GET /api/batches`

**Request:**
```
GET /api/batches?page=1&limit=20&sortBy=createdAt&sortOrder=desc
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "batch-uuid",
      "batchName": "Premium Tomato Batch #1",
      "batchCode": "BAT-...",
      "status": "DRAFT",
      "totalQuantity": "200.00",
      "products": [...],
      "_count": {
        "products": 2,
        "qualityInspections": 0
      }
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1
  }
}
```

**What to Verify:**
- ✅ Pagination works correctly
- ✅ Products count included
- ✅ Batches sorted by creation date

---

### Test 3: Get Batch Details ✅

**Endpoint:** `GET /api/batches/:id`

**Request:**
```
GET /api/batches/YOUR_BATCH_ID
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "batch-uuid",
    "batchName": "Premium Tomato Batch #1",
    "batchCode": "BAT-...",
    "status": "DRAFT",
    "totalQuantity": "200.00",
    "unit": "kg",
    "averageUnitPrice": "50.00",
    "creator": {
      "id": "user-uuid",
      "firstName": "John",
      "lastName": "Producer"
    },
    "products": [
      {
        "product": {
          "id": "product-uuid",
          "name": "Premium Organic Tomatoes",
          "quantity": "100.00",
          "pricePerUnit": "50.00",
          "harvest": {...},
          "images": [],
          "certifications": []
        }
      }
    ],
    "qualityInspections": []
  }
}
```

**What to Verify:**
- ✅ Complete batch details returned
- ✅ Products with full details
- ✅ Creator information included
- ✅ Harvest information linked

---

### Test 4: Get Batch Statistics ✅

**Endpoint:** `GET /api/batches/stats`

**Request:**
```
GET /api/batches/stats
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "total": 1,
    "byStatus": {
      "DRAFT": 1,
      "REGISTERED": 0,
      "QUALITY_CHECKED": 0,
      "READY_FOR_SHIPMENT": 0,
      "SHIPPED": 0,
      "COMPLETED": 0
    }
  }
}
```

**What to Verify:**
- ✅ Total count correct
- ✅ Status breakdown accurate

---

### Test 5: Update Batch Status (Workflow) ✅

**Step 5.1: Register Batch**
```json
PUT /api/batches/YOUR_BATCH_ID/status
{
  "status": "REGISTERED",
  "notes": "Batch registered for quality inspection"
}
```

**Step 5.2: Mark Quality Checked**
```json
PUT /api/batches/YOUR_BATCH_ID/status
{
  "status": "QUALITY_CHECKED",
  "notes": "Quality inspection passed - Grade A"
}
```

**Step 5.3: Ready for Shipment**
```json
PUT /api/batches/YOUR_BATCH_ID/status
{
  "status": "READY_FOR_SHIPMENT",
  "notes": "Approved for shipment to Fresh Foods Market"
}
```

**What to Verify:**
- ✅ Each status transition succeeds
- ✅ Notes are saved
- ✅ Cannot skip statuses (test invalid transitions)
- ✅ Status history tracked

**Test Invalid Transition (Should Fail):**
```json
PUT /api/batches/YOUR_BATCH_ID/status
{
  "status": "COMPLETED"  // Should fail - must be SHIPPED first
}
```

**Expected Error (400):**
```json
{
  "success": false,
  "message": "Cannot transition from READY_FOR_SHIPMENT to COMPLETED. Valid transitions: SHIPPED"
}
```

---

### Test 6: Add Products to Batch ✅

**Endpoint:** `POST /api/batches/:id/products`

**Request:**
```json
{
  "productIds": ["PRODUCT_ID_3"]
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Products added to batch successfully",
  "data": {
    "id": "batch-uuid",
    "totalQuantity": "300.00",  // Updated
    "averageUnitPrice": "50.00",  // Recalculated
    "products": [...]  // Now includes 3 products
  }
}
```

**What to Verify:**
- ✅ Product added successfully
- ✅ Totals recalculated
- ✅ Product status changed to IN_BATCH
- ✅ Cannot add products already in a batch

---

### Test 7: Remove Products from Batch ✅

**Endpoint:** `DELETE /api/batches/:id/products`

**Request:**
```json
{
  "productIds": ["PRODUCT_ID_3"]
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Products removed from batch successfully",
  "data": {
    "totalQuantity": "200.00",  // Back to 2 products
    "products": [...]
  }
}
```

**What to Verify:**
- ✅ Product removed
- ✅ Totals recalculated
- ✅ Product status back to READY_PRODUCT
- ✅ Cannot remove all products (should delete batch)

---

### Test 8: Update Batch Information ✅

**Endpoint:** `PUT /api/batches/:id`

**Request:**
```json
{
  "batchName": "Premium Organic Tomato Batch #1 (Updated)",
  "notes": "Updated notes - Special handling required",
  "destinationType": "wholesale",
  "destinationDetails": {
    "name": "Wholesale Market Delhi",
    "address": "456 Wholesale St",
    "contactPerson": "Amit Sharma",
    "phone": "+91-9876543211"
  }
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Batch updated successfully",
  "data": {
    "id": "batch-uuid",
    "batchName": "Premium Organic Tomato Batch #1 (Updated)",
    "notes": "Updated notes...",
    "destinationType": "wholesale"
  }
}
```

**What to Verify:**
- ✅ Batch name updated
- ✅ Destination changed
- ✅ Notes updated

---

### Test 9: Mark Batch as Shipped ✅

**Endpoint:** `POST /api/batches/:id/ship`

**Prerequisite:** Batch must be in READY_FOR_SHIPMENT status

**Request:**
```json
{
  "shippingDetails": {
    "carrier": "Express Logistics Pvt Ltd",
    "trackingNumber": "EXP123456789",
    "estimatedDelivery": "2026-01-15",
    "notes": "Handle with care - perishable items. Keep refrigerated."
  }
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Batch marked as shipped successfully",
  "data": {
    "id": "batch-uuid",
    "status": "SHIPPED",
    "destinationDetails": {
      // Original details plus:
      "shipping": {
        "carrier": "Express Logistics Pvt Ltd",
        "trackingNumber": "EXP123456789",
        "estimatedDelivery": "2026-01-15",
        "notes": "Handle with care...",
        "shippedAt": "2026-01-08T..."
      }
    }
  }
}
```

**What to Verify:**
- ✅ Batch status changed to SHIPPED
- ✅ Shipping details saved
- ✅ Ship timestamp recorded
- ✅ All products in batch marked as SHIPPED

---

### Test 10: Delete Batch ✅

**Endpoint:** `DELETE /api/batches/:id`

**Note:** Can only delete DRAFT batches

**Request:**
```
DELETE /api/batches/YOUR_BATCH_ID
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Batch deleted successfully"
}
```

**What to Verify:**
- ✅ DRAFT batch deleted
- ✅ Products reverted to READY_PRODUCT status
- ✅ Cannot delete non-DRAFT batches

**Test Delete Non-Draft (Should Fail):**
```
DELETE /api/batches/REGISTERED_BATCH_ID
```

**Expected Error (400):**
```json
{
  "success": false,
  "message": "Can only delete batches in DRAFT status"
}
```

---

## 🔍 Edge Cases to Test

### 1. Unit Mismatch
Try to create batch with products having different units:
```json
{
  "batchName": "Mixed Units Test",
  "productIds": ["product-kg", "product-ton"]  // Different units
}
```
**Expected:** 400 error - "All products must have the same unit"

---

### 2. Product Already in Batch
Try to add same product to two batches:
```json
POST /api/batches/:id/products
{
  "productIds": ["already-batched-product"]
}
```
**Expected:** 400 error - "Some products are already in a batch"

---

### 3. Remove All Products
Try to remove all products from batch:
```json
DELETE /api/batches/:id/products
{
  "productIds": ["all", "product", "ids"]
}
```
**Expected:** 400 error - "Cannot remove all products. Delete the batch instead"

---

### 4. Unauthorized Access
Try to access another producer's batch:
```
GET /api/batches/OTHER_PRODUCER_BATCH_ID
```
**Expected:** 403 error - "You do not have permission"

---

## 📊 Testing Checklist

- [ ] ✅ Create batch with valid products
- [ ] ✅ List batches with pagination
- [ ] ✅ Get batch details
- [ ] ✅ Get batch statistics
- [ ] ✅ Update batch information
- [ ] ✅ Add products to batch
- [ ] ✅ Remove products from batch
- [ ] ✅ Update status through workflow
- [ ] ✅ Mark batch as shipped
- [ ] ✅ Delete DRAFT batch
- [ ] ❌ Test invalid status transitions
- [ ] ❌ Test unit mismatch error
- [ ] ❌ Test duplicate product error
- [ ] ❌ Test remove all products error
- [ ] ❌ Test unauthorized access
- [ ] ❌ Test delete non-DRAFT batch

---

## 🎯 Complete Test Flow

Here's a complete end-to-end test:

```bash
# 1. Create harvest
POST /api/harvests → harvest-1

# 2. Convert to 3 products
POST /api/products/from-harvest → product-1 (100kg, ₹50/kg)
POST /api/products/from-harvest → product-2 (100kg, ₹50/kg)
POST /api/products/from-harvest → product-3 (100kg, ₹50/kg)

# 3. Create batch with 2 products
POST /api/batches → batch-1 (DRAFT, 200kg, ₹10,000)

# 4. Add 3rd product
POST /api/batches/batch-1/products → (300kg, ₹15,000)

# 5. Register batch
PUT /api/batches/batch-1/status → REGISTERED

# 6. Quality check passed
PUT /api/batches/batch-1/status → QUALITY_CHECKED

# 7. Ready for shipment
PUT /api/batches/batch-1/status → READY_FOR_SHIPMENT

# 8. Ship batch
POST /api/batches/batch-1/ship → SHIPPED

# 9. Mark completed
PUT /api/batches/batch-1/status → COMPLETED

# 10. Verify statistics
GET /api/batches/stats → 1 completed batch
```

---

## 📝 Sample Postman Environment

Create environment variables in Postman:

```json
{
  "baseUrl": "http://localhost:5000",
  "accessToken": "YOUR_JWT_TOKEN",
  "batchId": "CURRENT_BATCH_ID",
  "productId1": "PRODUCT_UUID_1",
  "productId2": "PRODUCT_UUID_2"
}
```

Use in requests:
```
{{baseUrl}}/api/batches
Authorization: Bearer {{accessToken}}
```

---

## 🐛 Common Issues

### Issue 1: Products not found
**Error:** "Some products not found or do not belong to you"
**Solution:** Ensure products exist and have READY_PRODUCT status

### Issue 2: Unit mismatch
**Error:** "All products must have the same unit"
**Solution:** Only group products with same unit (all kg or all ton)

### Issue 3: Invalid transition
**Error:** "Cannot transition from X to Y"
**Solution:** Follow workflow: DRAFT→REGISTERED→QUALITY_CHECKED→READY_FOR_SHIPMENT→SHIPPED→COMPLETED

### Issue 4: Cannot modify
**Error:** "Cannot update a batch that has been shipped"
**Solution:** Batches are locked after shipping

---

## ✅ Success Criteria

Phase 5 testing is successful when:
- ✅ All 10 main endpoints work correctly
- ✅ Status workflow enforced properly
- ✅ Calculations accurate (totals, averages)
- ✅ Products correctly added/removed
- ✅ Authorization working (only own batches)
- ✅ Validation catching invalid inputs
- ✅ Error messages clear and helpful
- ✅ Postman collection works end-to-end

---

**Happy Testing!** 🚀

For issues, check:
1. Server logs: `backend/logs/combined.log`
2. Database: Prisma Studio (`npm run prisma:studio`)
3. Redis: `redis-cli` to verify sessions
