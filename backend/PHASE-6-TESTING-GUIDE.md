# Phase 6: Quality Inspection Testing Guide

**Date**: January 9, 2026  
**Status**: Ready for Testing ✅

---

## 🎯 Testing Overview

Phase 6 implements a complete Quality Inspection & Certification system with:
- 10 API endpoints
- Automatic grade calculation (PREMIUM, A, B, C)
- Multi-target inspection (Harvest, Product, Batch)
- Image upload support
- Inspector statistics tracking

---

## 📋 Prerequisites

### 1. Server Running
```bash
cd backend
npm run dev
```
Server should be running on `http://localhost:5000`

### 2. Database Updated
✅ Migration applied: `add_inspection_enums_and_quality_grade`
- Added INSPECTOR role to UserRole enum
- Added PREMIUM grade to QualityGrade enum
- Added PRODUCT, BATCH to QualityInspectionType enum
- Added qualityGrade field to Product and ProductBatch models

### 3. Postman Collection
✅ Updated with **Quality Inspections** folder (13 requests)

---

## 🧪 Testing Steps

### Step 1: Register Inspector User

**Request**: `POST /api/auth/register`

```json
{
  "email": "inspector@example.com",
  "password": "Password123",
  "firstName": "Jane",
  "lastName": "Inspector",
  "phone": "+1234567899",
  "role": "INSPECTOR"
}
```

**Expected Response**: `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "...",
    "role": "INSPECTOR",
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

**Action**: Save the `accessToken` - use it as `{{inspectorToken}}` in Postman

---

### Step 2: Create Test Data

You'll need existing items to inspect. Use your existing Postman requests:

**Option A: Create a Product**
```json
POST /api/products
{
  "name": "Fresh Tomatoes",
  "productType": "VEGETABLES",
  "description": "Organic cherry tomatoes",
  "harvestId": "EXISTING_HARVEST_ID",
  ...
}
```

**Option B: Use Existing Product/Harvest/Batch**
- Get a product ID from `GET /api/products`
- Get a harvest ID from `GET /api/harvests`
- Get a batch ID from `GET /api/batches`

---

### Step 3: Create Inspection

**Request**: `POST /api/inspections`

```json
{
  "inspectionType": "PRODUCT",
  "productId": "YOUR_PRODUCT_ID_HERE",
  "inspectionDate": "2026-01-09",
  "notes": "Initial quality inspection"
}
```

**Expected Response**: `201 Created`
```json
{
  "success": true,
  "message": "Inspection created successfully",
  "data": {
    "id": "inspection-uuid",
    "inspectionType": "PRODUCT",
    "status": "PENDING",
    "inspectionDate": "2026-01-09T00:00:00.000Z",
    "inspector": {
      "id": "...",
      "email": "inspector@example.com",
      "firstName": "Jane",
      "lastName": "Inspector"
    },
    "product": {
      "id": "...",
      "name": "Fresh Tomatoes",
      "productType": "VEGETABLES"
    }
  }
}
```

**Action**: Save the inspection `id` for next steps

---

### Step 4: Update Inspection with Scores

**Request**: `PUT /api/inspections/:id`

```json
{
  "status": "IN_PROGRESS",
  "appearanceScore": 5,
  "freshnessScore": 5,
  "sizeScore": 4,
  "colorScore": 5,
  "defectPercentage": 2.5,
  "moistureContent": 85.3,
  "notes": "Quality looks excellent so far"
}
```

**Expected**: `200 OK` - Inspection updated with scores

---

### Step 5: Add Inspection Images

**Request**: `POST /api/inspections/:id/images`

```json
{
  "imageUrl": "/uploads/inspections/IMG_20260109_001.jpg",
  "imageType": "before"
}
```

**Expected**: `201 Created` - Image added to inspection

---

### Step 6: Complete Inspection

**Request**: `POST /api/inspections/:id/complete`

```json
{
  "appearanceScore": 5,
  "freshnessScore": 5,
  "sizeScore": 4,
  "colorScore": 5,
  "textureScore": 4,
  "aromaScore": 5,
  "defectPercentage": 2.5,
  "moistureContent": 85.3,
  "sugarContent": 4.2,
  "pesticideResidues": false,
  "organicCertified": true,
  "notes": "Inspection completed. Excellent quality."
}
```

**Expected Response**: `200 OK`
```json
{
  "success": true,
  "message": "Inspection completed successfully",
  "data": {
    "id": "...",
    "status": "COMPLETED",
    "overallGrade": "PREMIUM",
    "averageScore": 4.67,
    "appearanceScore": 5,
    "freshnessScore": 5,
    "sizeScore": 4,
    "colorScore": 5,
    "textureScore": 4,
    "aromaScore": 5,
    ...
  }
}
```

**✅ Verification**: 
- Check that `overallGrade` is calculated correctly
- Average score: (5+5+4+5+4+5)/6 = 4.67 → **PREMIUM** ✓

---

### Step 7: Verify Target Updated

**Request**: `GET /api/products/:productId`

**Expected**: Product should now have `qualityGrade: "PREMIUM"`

---

### Step 8: List Inspections

**Request**: `GET /api/inspections?page=1&limit=10`

**Expected**: `200 OK` - List of inspections with pagination

**Try Filters**:
- `?status=COMPLETED`
- `?inspectionType=PRODUCT`
- `?overallGrade=PREMIUM`

---

### Step 9: Get Inspector Statistics

**Request**: `GET /api/inspections/stats`

**Expected**: `200 OK`
```json
{
  "success": true,
  "data": {
    "totalInspections": 1,
    "byStatus": [
      { "status": "COMPLETED", "count": 1 }
    ],
    "byGrade": [
      { "grade": "PREMIUM", "count": 1 }
    ],
    "recentInspections": [...]
  }
}
```

---

## 🔍 Grade Calculation Test Cases

Test the automatic grade calculation by completing inspections with different scores:

### Test Case 1: PREMIUM Grade
**Average Score**: 4.5 - 5.0  
**Example Scores**: 5, 5, 5, 5, 4, 5 → Average: 4.83  
**Expected Grade**: PREMIUM ✅

### Test Case 2: A Grade
**Average Score**: 3.5 - 4.4  
**Example Scores**: 4, 4, 3, 4, 4, 4 → Average: 3.83  
**Expected Grade**: A ✅

### Test Case 3: B Grade
**Average Score**: 2.5 - 3.4  
**Example Scores**: 3, 3, 3, 3, 3, 3 → Average: 3.0  
**Expected Grade**: B ✅

### Test Case 4: C Grade
**Average Score**: 1.0 - 2.4  
**Example Scores**: 2, 2, 2, 2, 2, 2 → Average: 2.0  
**Expected Grade**: C ✅

---

## ❌ Error Testing

### Test Unauthorized Access
**Request**: `POST /api/inspections` (without Authorization header)  
**Expected**: `401 Unauthorized`

### Test Wrong Role
**Request**: `POST /api/inspections` (using PRODUCER token)  
**Expected**: `403 Forbidden` - Only inspectors can create inspections

### Test Invalid Inspection Type
**Request**: `POST /api/inspections`
```json
{
  "inspectionType": "INVALID_TYPE",
  "productId": "...",
  "inspectionDate": "2026-01-09"
}
```
**Expected**: `400 Bad Request` - Validation error

### Test Missing Target ID
**Request**: `POST /api/inspections`
```json
{
  "inspectionType": "PRODUCT",
  "inspectionDate": "2026-01-09"
}
```
**Expected**: `400 Bad Request` - Product ID is required

### Test Duplicate Inspection
**Request**: Create inspection for same product twice  
**Expected**: `409 Conflict` - Active inspection already exists

### Test Complete Without All Scores
**Request**: `POST /api/inspections/:id/complete` (missing aromaScore)  
**Expected**: `400 Bad Request` - All 6 scores required

### Test Update Completed Inspection
**Request**: `PUT /api/inspections/:id` (on COMPLETED inspection)  
**Expected**: `400 Bad Request` - Cannot update completed inspection

### Test Delete Non-PENDING Inspection
**Request**: `DELETE /api/inspections/:id` (on IN_PROGRESS inspection)  
**Expected**: `400 Bad Request` - Can only delete PENDING inspections

---

## 📊 All Endpoints Checklist

Test each endpoint and mark as complete:

- [x] **POST** `/api/inspections` - Create inspection
- [ ] **GET** `/api/inspections` - List inspections
- [ ] **GET** `/api/inspections/stats` - Inspector statistics
- [ ] **GET** `/api/inspections/:id` - Get inspection details
- [ ] **PUT** `/api/inspections/:id` - Update inspection
- [ ] **DELETE** `/api/inspections/:id` - Delete inspection
- [ ] **POST** `/api/inspections/:id/complete` - Complete inspection
- [ ] **POST** `/api/inspections/:id/fail` - Fail inspection
- [ ] **POST** `/api/inspections/:id/images` - Add image
- [ ] **DELETE** `/api/inspections/:id/images/:imageId` - Delete image

---

## 🎯 Success Criteria

Phase 6 is complete when:

✅ All 10 endpoints respond correctly  
✅ Grade calculation works (PREMIUM, A, B, C)  
✅ Authorization enforced (INSPECTOR role required)  
✅ Target quality grade updated after completion  
✅ Images can be added/deleted  
✅ Statistics endpoint returns correct counts  
✅ Error handling works for all edge cases  
✅ TypeScript compiles with no errors  
✅ Database operations succeed  

---

## 🐛 Common Issues & Solutions

### Issue 1: "Only inspectors can create inspections"
**Solution**: Make sure you're using the inspector token (`{{inspectorToken}}`), not producer token

### Issue 2: "Target not found"
**Solution**: Verify the productId/harvestId/batchId exists in database. Use GET endpoints to find valid IDs

### Issue 3: "Active inspection already exists"
**Solution**: Either complete/delete the existing inspection or inspect a different item

### Issue 4: Grade calculation wrong
**Solution**: Check all 6 scores are integers 1-5. Average is calculated: (sum of all 6 scores) / 6

---

## 📝 Notes

- Inspector users can only see their own inspections (filtered automatically)
- PRODUCER and ADMIN roles can view all inspections
- All authenticated users can view individual inspection details
- Quality grade is automatically calculated and cannot be set manually
- Target's quality grade is updated when inspection completes
- Images can only be deleted before inspection is completed
- Inspection can only be deleted if status is PENDING

---

**Next Steps**: After successful testing, proceed to Phase 7 or other features as planned.

**Questions?** Check implementation files or Phase 6 Implementation Plan for details.
