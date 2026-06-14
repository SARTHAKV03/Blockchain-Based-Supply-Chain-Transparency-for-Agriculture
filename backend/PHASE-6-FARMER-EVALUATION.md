# Phase 6: Farmer Evaluation Feature - 70-30 Weighted Scoring System

**Date Completed**: January 14, 2026  
**Version**: 1.0  
**Status**: ✅ Production Ready

---

## 📋 Overview

The **70-30 Weighted Scoring System** is a collaborative quality assessment feature that combines professional inspector evaluations (70% weight) with farmer self-assessments (30% weight) to generate a final quality grade for agricultural products.

### Why 70-30 Weighting?

- **70% Inspector Weight**: Professional, unbiased quality assessment
- **30% Farmer Weight**: On-ground observations and product knowledge
- **Result**: Balanced final score reflecting both perspectives

---

## 🎯 Feature Objectives

1. Enable farmers to provide their own quality assessment after professional inspection
2. Automatically calculate weighted final scores combining both evaluations
3. Adjust quality grades based on combined weighted scoring
4. Maintain transparency in scoring breakdown
5. Prevent manipulation through ownership and completion validation

---

## 🏗️ Architecture

### Database Schema Changes

**Migration**: `20260114083415_add_farmer_evaluation_to_inspections`

Added fields to `quality_inspections` table:

```prisma
model QualityInspection {
  // ... existing inspector fields ...
  
  // Farmer Evaluation Fields (30% weight)
  farmerAppearanceScore Decimal?  @db.Decimal(3, 2) // 1.00 - 5.00
  farmerFreshnessScore  Decimal?  @db.Decimal(3, 2)
  farmerSizeScore       Decimal?  @db.Decimal(3, 2)
  farmerColorScore      Decimal?  @db.Decimal(3, 2)
  farmerTextureScore    Decimal?  @db.Decimal(3, 2)
  farmerAromaScore      Decimal?  @db.Decimal(3, 2)
  farmerEvaluatedBy     String?   @db.VarChar(255)
  farmerEvaluatedAt     DateTime?
  farmerNotes           String?   @db.Text
  
  // Combined Result
  finalScore            Decimal?  @db.Decimal(3, 2) // Weighted result
  finalGrade            QualityGrade?
}
```

### Workflow Sequence

```
1. Inspector creates inspection (PENDING status)
   └─> Scores 6 parameters (1-5 scale)
   
2. Inspector completes inspection (COMPLETED status)
   └─> Calculates average inspector score
   └─> Assigns preliminary grade
   
3. Farmer adds evaluation (farmer fields populated)
   └─> Scores same 6 parameters (1-5 scale)
   └─> System calculates weighted final score
   └─> System assigns final grade
   └─> Status remains COMPLETED
   
4. Get inspection returns combined data
   └─> Inspector scores + Farmer scores + Final weighted result
```

---

## 🔢 Scoring Algorithm

### 1. Calculate Average Inspector Score

```typescript
const calculateAverageScore = (scores: {
  appearance: number;
  freshness: number;
  size: number;
  color: number;
  texture: number;
  aroma: number;
}): number => {
  const total = scores.appearance + scores.freshness + 
                scores.size + scores.color + 
                scores.texture + scores.aroma;
  return Math.round((total / 6) * 100) / 100; // Round to 2 decimals
};
```

**Example**:
```
Inspector Scores: 5, 4, 5, 4, 5, 4
Average = (5+4+5+4+5+4) / 6 = 27 / 6 = 4.50
```

### 2. Calculate Average Farmer Score

Same logic applied to farmer's 6 quality parameters:

```
Farmer Scores: 4, 3, 4, 3, 4, 3
Average = (4+3+4+3+4+3) / 6 = 21 / 6 = 3.50
```

### 3. Calculate Weighted Final Score

```typescript
const calculateWeightedScore = (
  inspectorScore: number, 
  farmerScore: number
): number => {
  const weighted = (inspectorScore * 0.7) + (farmerScore * 0.3);
  return Math.round(weighted * 100) / 100; // Round to 2 decimals
};
```

**Example Calculation**:
```
Inspector Average: 4.50  (70% weight = 4.50 × 0.7 = 3.15)
Farmer Average:    3.50  (30% weight = 3.50 × 0.3 = 1.05)
Final Score:       3.15 + 1.05 = 4.20
```

### 4. Determine Final Grade

```typescript
const determineGradeFromScore = (score: number): QualityGrade => {
  if (score >= 4.5) return QualityGrade.PREMIUM;
  if (score >= 3.5) return QualityGrade.A;
  if (score >= 2.5) return QualityGrade.B;
  return QualityGrade.C;
};
```

**Grade Thresholds**:
- **PREMIUM**: 4.50 - 5.00
- **A**: 3.50 - 4.49
- **B**: 2.50 - 3.49
- **C**: 0.00 - 2.49

**Example**:
```
Final Score: 4.20
Grade: A (because 4.20 >= 3.5 and < 4.5)
```

---

## 🔌 API Endpoint

### `POST /api/inspections/:id/farmer-evaluation`

**Authorization**: PRODUCER (farmer) only

**Request Body**:
```json
{
  "appearanceScore": 4.0,
  "freshnessScore": 3.5,
  "sizeScore": 4.0,
  "colorScore": 3.0,
  "textureScore": 4.0,
  "aromaScore": 3.5,
  "notes": "Product quality is good. Minor freshness concerns due to harvest timing."
}
```

**Validation Rules**:
- All 6 scores required
- Each score must be between 1.0 and 5.0
- Notes optional (max 2000 characters)
- Can only evaluate own products/batches/harvests
- Inspector must complete inspection first
- Cannot add farmer evaluation twice

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "id": "a06527a7-c97c-4072-8625-4e79f927f412",
    "inspectionNumber": "INS-20260114-0001",
    "status": "COMPLETED",
    
    // Inspector Evaluation (70% weight)
    "appearanceScore": 5.0,
    "freshnessScore": 4.0,
    "sizeScore": 5.0,
    "colorScore": 4.0,
    "textureScore": 5.0,
    "aromaScore": 4.0,
    "averageScore": 4.5,
    "qualityGrade": "PREMIUM",
    
    // Farmer Evaluation (30% weight)
    "farmerAppearanceScore": 4.0,
    "farmerFreshnessScore": 3.5,
    "farmerSizeScore": 4.0,
    "farmerColorScore": 3.0,
    "farmerTextureScore": 4.0,
    "farmerAromaScore": 3.5,
    "farmerNotes": "Product quality is good...",
    "farmerEvaluatedBy": "a3c55bc6-c7fa-4cd3-8dcb-8991c25aded0",
    "farmerEvaluatedAt": "2026-01-14T10:30:00.000Z",
    
    // Combined Result
    "finalScore": 4.2,
    "finalGrade": "A"
  }
}
```

**Error Responses**:

1. **Not Found** (404):
```json
{
  "success": false,
  "error": "Inspection not found"
}
```

2. **Unauthorized Ownership** (403):
```json
{
  "success": false,
  "error": "You can only evaluate inspections for your own items"
}
```

3. **Inspection Not Completed** (400):
```json
{
  "success": false,
  "error": "Cannot add farmer evaluation until inspector completes the inspection"
}
```

4. **Already Evaluated** (400):
```json
{
  "success": false,
  "error": "Farmer evaluation has already been submitted for this inspection"
}
```

5. **Validation Error** (400):
```json
{
  "success": false,
  "errors": [
    {
      "field": "freshnessScore",
      "message": "Freshness score must be between 1 and 5"
    }
  ]
}
```

---

## 🧪 Testing

### Test Coverage

**Script**: `backend/test-farmer-evaluation.ps1`

**Test Cases** (7/7 passing):

1. ✅ **Test 1**: Inspector login authentication
2. ✅ **Test 2**: Farmer login authentication
3. ✅ **Test 3**: Create product as farmer
4. ✅ **Test 4**: Inspector creates inspection with scores
5. ✅ **Test 5**: Inspector completes inspection (70% weight applied)
6. ✅ **Test 6**: Farmer adds evaluation (30% weight applied, final score calculated)
7. ✅ **Test 7**: Verify combined data retrieval

### Sample Test Results

```powershell
Test 1: Inspector Login
[PASS] Inspector authenticated successfully

Test 2: Farmer Login
[PASS] Farmer authenticated successfully
Farmer ID: a3c55bc6-c7fa-4cd3-8dcb-8991c25aded0

Test 3: Create Product
[PASS] Product created successfully
Product ID: 2c513f84-9572-4c9e-a20b-a2e5913e8025

Test 4: Inspector Creates Inspection
[PASS] Inspection created successfully
Inspection ID: a06527a7-c97c-4072-8625-4e79f927f412
Inspector Scores: 5, 4, 5, 4, 5, 4

Test 5: Inspector Completes Inspection
[PASS] Inspection completed successfully
Inspector Average: 4.5
Initial Grade: PREMIUM

Test 6: Farmer Adds Evaluation (30% weight)
[PASS] Farmer evaluation added successfully!
Farmer Scores: 4, 3, 4, 3, 4, 3
Farmer Average: 3.5
Final Score: 4.2 (Inspector 4.5 × 0.7 + Farmer 3.5 × 0.3)
Final Grade: A

Test 7: Verify Combined Data
[PASS] Combined data retrieved successfully
✅ Inspector scores present
✅ Farmer scores present
✅ Final weighted score: 4.2
✅ Final grade: A

===================================
✅ 70-30 Weighted Scoring System Working!
===================================
```

### Manual Testing with Postman

**Step 1: Login as Inspector**
```http
POST http://localhost:5000/api/auth/login
{
  "email": "test.inspector@agrichain.com",
  "password": "Test123!"
}
```

**Step 2: Login as Farmer**
```http
POST http://localhost:5000/api/auth/login
{
  "email": "test.farmer@agrichain.com",
  "password": "Test123!"
}
```

**Step 3: Create Product (as Farmer)**
```http
POST http://localhost:5000/api/products
Authorization: Bearer <farmer-token>
{
  "name": "Premium Tomatoes",
  "category": "VEGETABLES",
  "quantity": 100,
  "unit": "KG",
  "pricePerUnit": 50,
  "harvestDate": "2026-01-14"
}
```

**Step 4: Create Inspection (as Inspector)**
```http
POST http://localhost:5000/api/inspections
Authorization: Bearer <inspector-token>
{
  "productId": "<product-id>",
  "appearanceScore": 5,
  "freshnessScore": 4,
  "sizeScore": 5,
  "colorScore": 4,
  "textureScore": 5,
  "aromaScore": 4,
  "notes": "Excellent quality tomatoes"
}
```

**Step 5: Complete Inspection (as Inspector)**
```http
POST http://localhost:5000/api/inspections/<inspection-id>/complete
Authorization: Bearer <inspector-token>
```

**Step 6: Add Farmer Evaluation (as Farmer)**
```http
POST http://localhost:5000/api/inspections/<inspection-id>/farmer-evaluation
Authorization: Bearer <farmer-token>
{
  "appearanceScore": 4,
  "freshnessScore": 3.5,
  "sizeScore": 4,
  "colorScore": 3,
  "textureScore": 4,
  "aromaScore": 3.5,
  "notes": "Good quality overall. Some variations in color consistency."
}
```

**Step 7: Verify Combined Result**
```http
GET http://localhost:5000/api/inspections/<inspection-id>
Authorization: Bearer <farmer-token-or-inspector-token>
```

---

## 🔒 Security & Validation

### Ownership Validation

```typescript
// Verify farmer owns the inspected item
if (inspection.product && inspection.product.userId !== userId) {
  throw new Error('You can only evaluate inspections for your own items');
}
```

### Completion Requirement

```typescript
// Prevent farmer evaluation before inspector completion
if (inspection.status !== 'COMPLETED') {
  throw new Error('Cannot add farmer evaluation until inspector completes the inspection');
}
```

### Duplicate Prevention

```typescript
// Prevent multiple farmer evaluations
if (inspection.farmerEvaluatedBy) {
  throw new Error('Farmer evaluation has already been submitted for this inspection');
}
```

### Score Range Validation

```typescript
// Enforce 1-5 scale for all parameters
body('appearanceScore')
  .isFloat({ min: 1, max: 5 })
  .withMessage('Appearance score must be between 1 and 5')
```

---

## 📊 Real-World Examples

### Example 1: High Inspector, Lower Farmer Scores

**Scenario**: Inspector rates tomatoes 4.5/5, farmer rates 3.0/5

```
Inspector Average: 4.5 × 0.7 = 3.15
Farmer Average:    3.0 × 0.3 = 0.90
Final Score:       3.15 + 0.90 = 4.05
Final Grade:       A (3.5 ≤ 4.05 < 4.5)
```

### Example 2: Matching High Scores

**Scenario**: Both inspector and farmer rate 4.8/5

```
Inspector Average: 4.8 × 0.7 = 3.36
Farmer Average:    4.8 × 0.3 = 1.44
Final Score:       3.36 + 1.44 = 4.80
Final Grade:       PREMIUM (4.80 ≥ 4.5)
```

### Example 3: Inspector High, Farmer Very Low

**Scenario**: Inspector rates 4.5/5, farmer rates 2.0/5

```
Inspector Average: 4.5 × 0.7 = 3.15
Farmer Average:    2.0 × 0.3 = 0.60
Final Score:       3.15 + 0.60 = 3.75
Final Grade:       A (3.5 ≤ 3.75 < 4.5)
```

### Example 4: Both Rate Low

**Scenario**: Inspector rates 2.5/5, farmer rates 2.0/5

```
Inspector Average: 2.5 × 0.7 = 1.75
Farmer Average:    2.0 × 0.3 = 0.60
Final Score:       1.75 + 0.60 = 2.35
Final Grade:       C (2.35 < 2.5)
```

---

## 📈 Benefits

### For Farmers
- ✅ Voice in quality assessment process
- ✅ Share ground-level product knowledge
- ✅ Transparent scoring breakdown
- ✅ Fair representation in final grade

### For Inspectors
- ✅ Professional evaluation carries primary weight (70%)
- ✅ Farmer input adds context
- ✅ Reduced disputes over quality assessments
- ✅ More holistic product evaluation

### For System
- ✅ Balanced quality assessment
- ✅ Increased trust and transparency
- ✅ Better reflects product reality
- ✅ Reduces false positives/negatives

---

## 🐛 Known Limitations

1. **No Weight Customization**: 70-30 ratio is fixed (future: configurable per category?)
2. **No Dispute Resolution**: If inspector and farmer scores differ significantly, no mediation process
3. **No Score History**: Cannot track changes over time if inspection is updated
4. **Single Evaluation**: Farmer can only evaluate once (no re-evaluation)

---

## 🚀 Future Enhancements

### Potential Improvements:

1. **Configurable Weights**
   - Allow admins to adjust inspector/farmer weight ratios
   - Different ratios for different product categories

2. **Dispute Resolution**
   - Flag inspections with score variance > threshold
   - Admin review workflow for disputed inspections

3. **Score Analytics**
   - Track historical accuracy of farmer vs inspector scores
   - Identify patterns and outliers

4. **Multiple Evaluators**
   - Allow multiple farmers to evaluate (average their scores)
   - Multiple inspector evaluations for critical products

5. **Confidence Intervals**
   - Add confidence ratings to scores
   - Weight by evaluator confidence

---

## 📁 Related Files

### Service Layer
- `backend/src/services/inspection.service.ts` (1073 lines)
  - `addFarmerEvaluation()` - Main implementation
  - `calculateWeightedScore()` - Weighted calculation
  - `calculateAverageScore()` - Average calculation
  - `determineGradeFromScore()` - Grade assignment

### Controller Layer
- `backend/src/controllers/inspection.controller.ts`
  - `addFarmerEvaluation` - HTTP handler

### Route Layer
- `backend/src/routes/inspection.routes.ts`
  - `POST /:id/farmer-evaluation` - Route definition

### Validation Layer
- `backend/src/validators/inspection.validator.ts`
  - `farmerEvaluationValidator` - Input validation rules

### Database
- `backend/prisma/schema.prisma` - Schema definition
- `backend/prisma/migrations/20260114083415_add_farmer_evaluation_to_inspections/` - Migration

### Testing
- `backend/test-farmer-evaluation.ps1` - Automated test script
- `backend/setup-test-users.ps1` - Test user creation

### Documentation
- `backend/BACKEND-ROADMAP.md` - Phase 6 overview
- `backend/PHASE-6-TESTING-GUIDE.md` - Testing procedures
- `backend/PHASE-6-FARMER-EVALUATION.md` - This document

---

## ✅ Completion Checklist

- [x] Database schema updated with farmer evaluation fields
- [x] Migration created and applied successfully
- [x] Service layer implements weighted scoring algorithm
- [x] Controller handles farmer evaluation endpoint
- [x] Route registered with PRODUCER authorization
- [x] Validation ensures score ranges and ownership
- [x] Automated test script created (7/7 passing)
- [x] Manual Postman testing completed
- [x] Documentation created
- [x] Roadmap updated

---

## 📞 Contact

**Developer**: AgriChain Development Team  
**Date**: January 14, 2026  
**Version**: 1.0  
**Status**: ✅ Production Ready

---

**End of Documentation**
