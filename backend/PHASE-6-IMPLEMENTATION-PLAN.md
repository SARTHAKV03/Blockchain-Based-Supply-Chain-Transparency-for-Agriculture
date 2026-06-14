# 🎯 Phase 6 Implementation Plan
## Quality Inspection & Certification System

**Project**: AgriChain Backend  
**Phase**: 6 of 12  
**Start Date**: January 8, 2026  
**Estimated Duration**: 1-2 weeks  
**Status**: Ready to Start ✅

---

## 📋 Table of Contents
1. [Overview](#overview)
2. [Database Schema Analysis](#database-schema-analysis)
3. [Implementation Steps](#implementation-steps)
4. [File Structure](#file-structure)
5. [API Endpoints Specification](#api-endpoints-specification)
6. [Validation Rules](#validation-rules)
7. [Business Logic](#business-logic)
8. [Testing Plan](#testing-plan)
9. [Timeline & Milestones](#timeline--milestones)

---

## 🎯 Overview

### **Objectives**
Build a complete quality inspection and certification system that allows inspectors to:
- Create detailed quality inspections for harvests, products, or batches
- Score items across multiple quality parameters
- Generate quality grades (PREMIUM, A, B, C)
- Upload inspection images
- Track inspection history
- Generate and verify quality certificates

### **User Roles Involved**
- **INSPECTOR**: Creates and completes inspections
- **PRODUCER**: Views inspection results for their items
- **CONSUMER**: Views inspection certificates for products they purchase
- **ADMIN**: Views all inspections and manages inspector assignments

### **Key Features**
1. **Multi-Level Inspections**: Inspect harvests, products, or batches
2. **Detailed Scoring**: 6 quality parameters (appearance, freshness, size, color, texture, aroma)
3. **Quality Grades**: Automatic grade calculation (1-5 scale → PREMIUM/A/B/C)
4. **Image Upload**: Attach inspection photos
5. **Status Workflow**: PENDING → IN_PROGRESS → COMPLETED → FAILED
6. **Certificate Generation**: Create verifiable quality certificates

---

## 🗄️ Database Schema Analysis

### **Already in Schema ✅**

#### **QualityInspection Model**
```prisma
model QualityInspection {
  id                    String                   @id @default(uuid())
  harvestId             String?                  // Can inspect harvest
  productId             String?                  // Can inspect product
  batchId               String?                  // Can inspect batch
  inspectorId           String                   // Who performed inspection
  organizationId        String?
  inspectionDate        DateTime
  inspectionType        QualityInspectionType    // HARVEST, PRODUCT, BATCH
  status                QualityInspectionStatus  // PENDING, IN_PROGRESS, COMPLETED, FAILED

  // Quality Metrics (1-5 scale)
  appearanceScore       Int?                     // 1-5
  freshnessScore        Int?                     // 1-5
  sizeScore             Int?                     // 1-5
  colorScore            Int?                     // 1-5
  textureScore          Int?                     // 1-5
  aromaScore            Int?                     // 1-5
  overallGrade          QualityGrade?            // PREMIUM, A, B, C

  // Additional Details
  defectPercentage      Decimal?                 // 0-100%
  moistureContent       Decimal?                 // 0-100%
  sugarContent          Decimal?                 // 0-100%
  pesticideResidues     Boolean                  // true/false
  organicCertified      Boolean                  // true/false

  notes                 String?
  blockchainHash        String?
  isBlockchainVerified  Boolean
  createdAt             DateTime
  updatedAt             DateTime

  // Relations
  harvest       Harvest?
  product       Product?
  batch         ProductBatch?
  inspector     User
  organization  Organization?
  images        QualityInspectionImage[]
}
```

#### **QualityInspectionImage Model**
```prisma
model QualityInspectionImage {
  id            String   @id @default(uuid())
  inspectionId  String
  imageUrl      String
  imageType     String?   // "before", "during", "after", "defect", "certificate"
  uploadedAt    DateTime

  // Relations
  inspection QualityInspection
}
```

### **Enums in Schema ✅**

```prisma
enum QualityInspectionType {
  HARVEST
  PRODUCT
  BATCH
}

enum QualityInspectionStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  FAILED
}

enum QualityGrade {
  PREMIUM
  A
  B
  C
}
```

### **What We Need to Add** ❌ (None! Schema is ready)

✅ **All necessary models and enums are already in the schema!**  
✅ **No database migration needed!**  
✅ **We can start implementing directly!**

---

## 📝 Implementation Steps

### **Step 1: Create Inspection Validator** (Day 1)
**File**: `src/validators/inspection.validator.ts`

**Validation Functions to Create:**
1. `createInspectionValidator` - Validate inspection creation
2. `updateInspectionValidator` - Validate inspection updates
3. `completeInspectionValidator` - Validate completion with scores
4. `addInspectionImageValidator` - Validate image upload
5. `listInspectionsValidator` - Validate query filters

**Validation Rules:**
- `inspectionType`: Required, must be HARVEST, PRODUCT, or BATCH
- `harvestId/productId/batchId`: One required based on type
- `inspectionDate`: Required, must be valid date
- Quality scores: Optional but if provided must be 1-5
- `defectPercentage`: 0-100
- `moistureContent`: 0-100
- `sugarContent`: 0-100

---

### **Step 2: Create Inspection Service** (Day 2-3)
**File**: `src/services/inspection.service.ts`

**Service Functions to Create:**

1. **`createInspection()`**
   - Validate inspector role (must be INSPECTOR)
   - Validate target exists (harvest/product/batch)
   - Check if target already has a pending inspection
   - Create inspection with PENDING status
   - Return created inspection

2. **`listInspections()`**
   - Support filtering by:
     - inspectorId (show my inspections)
     - inspectionType (HARVEST/PRODUCT/BATCH)
     - status (PENDING/IN_PROGRESS/COMPLETED/FAILED)
     - date range
     - target ID (all inspections for a product)
   - Pagination support
   - Include target details (harvest/product/batch info)
   - Include inspector info

3. **`getInspectionById()`**
   - Fetch single inspection
   - Include all relations (harvest, product, batch, inspector, images)
   - Calculate average score if scores exist
   - Return detailed inspection

4. **`updateInspection()`**
   - Only inspector who created can update
   - Only if status is PENDING or IN_PROGRESS
   - Update scores, notes, measurements
   - If all scores provided, calculate overallGrade
   - Return updated inspection

5. **`completeInspection()`**
   - Validate all required scores are provided
   - Calculate overall grade based on average score:
     - Average 4.5-5.0 = PREMIUM
     - Average 3.5-4.4 = A
     - Average 2.5-3.4 = B
     - Average 1.0-2.4 = C
   - Update target's quality grade (harvest/product/batch)
   - Change status to COMPLETED
   - Generate certificate data
   - Return completed inspection

6. **`failInspection()`**
   - Mark inspection as FAILED
   - Record reason for failure
   - Notify producer

7. **`addInspectionImage()`**
   - Upload image to storage (later: use cloud storage)
   - Create QualityInspectionImage record
   - Link to inspection
   - Return image info

8. **`deleteInspectionImage()`**
   - Only if inspection not completed
   - Delete from storage
   - Delete record
   - Return success

9. **`getInspectionsByTarget()`**
   - Get all inspections for a harvest/product/batch
   - Show inspection history
   - Include inspector details

10. **`getInspectorStatistics()`**
    - Total inspections conducted
    - Inspections by status
    - Average completion time
    - Grade distribution

---

### **Step 3: Create Inspection Controller** (Day 3-4)
**File**: `src/controllers/inspection.controller.ts`

**Controller Functions to Create:**

1. **`createInspection`** - POST handler
2. **`listInspections`** - GET handler with filters
3. **`getInspection`** - GET by ID handler
4. **`updateInspection`** - PUT handler
5. **`completeInspection`** - POST handler
6. **`failInspection`** - POST handler
7. **`deleteInspection`** - DELETE handler (PENDING only)
8. **`addInspectionImage`** - POST handler
9. **`deleteInspectionImage`** - DELETE handler
10. **`getInspectorStats`** - GET handler

**Error Handling:**
- 400: Invalid input data
- 401: Not authenticated
- 403: Not authorized (not inspector or not owner)
- 404: Inspection/target not found
- 409: Inspection already exists for target

---

### **Step 4: Create Inspection Routes** (Day 4)
**File**: `src/routes/inspection.routes.ts`

**Routes to Create:**

```typescript
// Core CRUD
POST   /api/inspections                     // Create inspection
GET    /api/inspections                     // List inspections
GET    /api/inspections/stats               // Inspector statistics
GET    /api/inspections/:id                 // Get single inspection
PUT    /api/inspections/:id                 // Update inspection
DELETE /api/inspections/:id                 // Delete inspection (PENDING only)

// Workflow
POST   /api/inspections/:id/complete        // Complete inspection with final scores
POST   /api/inspections/:id/fail            // Fail inspection

// Images
POST   /api/inspections/:id/images          // Add inspection image
DELETE /api/inspections/:id/images/:imageId // Delete inspection image

// Target-specific
GET    /api/harvests/:id/inspections        // Get all inspections for a harvest
GET    /api/products/:id/inspections        // Get all inspections for a product
GET    /api/batches/:id/inspections         // Get all inspections for a batch
```

**Middleware Stack:**
```typescript
authenticateToken                           // All routes require auth
authorizeRoles(['INSPECTOR'])              // Create/update requires INSPECTOR
authorizeRoles(['INSPECTOR', 'PRODUCER'])  // View can be inspector or producer
```

---

### **Step 5: Register Routes in Server** (Day 4)
**File**: `src/server.ts`

```typescript
import inspectionRoutes from './routes/inspection.routes';

// Register routes
app.use('/api/inspections', inspectionRoutes);
```

---

### **Step 6: Update Postman Collection** (Day 5)
**File**: `AgriChain-API.postman_collection.json`

Add **Quality Inspections** folder with 13 requests:
1. Create Inspection (Harvest)
2. Create Inspection (Product)
3. Create Inspection (Batch)
4. List All Inspections
5. List My Inspections (Inspector)
6. Get Inspection Details
7. Update Inspection Scores
8. Complete Inspection
9. Fail Inspection
10. Add Inspection Image
11. Delete Inspection Image
12. Get Inspector Statistics
13. Delete Inspection

---

## 📁 File Structure

```
backend/
├── src/
│   ├── services/
│   │   ├── auth.service.ts          ✅ (existing)
│   │   ├── harvest.service.ts       ✅ (existing)
│   │   ├── product.service.ts       ✅ (existing)
│   │   ├── batch.service.ts         ✅ (existing)
│   │   └── inspection.service.ts    ⭐ (NEW - Day 2-3)
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts       ✅ (existing)
│   │   ├── harvest.controller.ts    ✅ (existing)
│   │   ├── product.controller.ts    ✅ (existing)
│   │   ├── batch.controller.ts      ✅ (existing)
│   │   └── inspection.controller.ts ⭐ (NEW - Day 3-4)
│   │
│   ├── routes/
│   │   ├── auth.routes.ts           ✅ (existing)
│   │   ├── harvest.routes.ts        ✅ (existing)
│   │   ├── product.routes.ts        ✅ (existing)
│   │   ├── batch.routes.ts          ✅ (existing)
│   │   └── inspection.routes.ts     ⭐ (NEW - Day 4)
│   │
│   ├── validators/
│   │   ├── auth.validator.ts        ✅ (existing)
│   │   ├── harvest.validator.ts     ✅ (existing)
│   │   ├── product.validator.ts     ✅ (existing)
│   │   ├── batch.validator.ts       ✅ (existing)
│   │   └── inspection.validator.ts  ⭐ (NEW - Day 1)
│   │
│   └── server.ts                    🔧 (update - Day 4)
│
├── PHASE-6-IMPLEMENTATION-PLAN.md   ⭐ (this file)
└── AgriChain-API.postman_collection.json 🔧 (update - Day 5)
```

---

## 🔍 API Endpoints Specification

### **1. Create Inspection**

**Endpoint**: `POST /api/inspections`  
**Auth**: Required (INSPECTOR role)

**Request Body**:
```json
{
  "inspectionType": "PRODUCT",
  "productId": "uuid",
  "inspectionDate": "2026-01-08",
  "notes": "Initial inspection scheduled"
}
```

**Response**: `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "inspectionType": "PRODUCT",
    "productId": "uuid",
    "inspectorId": "uuid",
    "status": "PENDING",
    "inspectionDate": "2026-01-08T00:00:00.000Z",
    "notes": "Initial inspection scheduled",
    "createdAt": "2026-01-08T10:00:00.000Z",
    "inspector": {
      "id": "uuid",
      "email": "inspector@agrichain.com",
      "firstName": "John",
      "lastName": "Inspector"
    },
    "product": {
      "id": "uuid",
      "name": "Fresh Tomatoes",
      "productType": "VEGETABLES"
    }
  }
}
```

---

### **2. List Inspections**

**Endpoint**: `GET /api/inspections`  
**Auth**: Required (INSPECTOR or PRODUCER)

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)
- `inspectorId` (optional)
- `inspectionType` (optional: HARVEST/PRODUCT/BATCH)
- `status` (optional: PENDING/IN_PROGRESS/COMPLETED/FAILED)
- `startDate` (optional)
- `endDate` (optional)

**Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "inspections": [
      {
        "id": "uuid",
        "inspectionType": "PRODUCT",
        "status": "COMPLETED",
        "overallGrade": "A",
        "inspectionDate": "2026-01-08",
        "inspector": {
          "firstName": "John",
          "lastName": "Inspector"
        },
        "product": {
          "name": "Fresh Tomatoes"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

---

### **3. Get Inspection Details**

**Endpoint**: `GET /api/inspections/:id`  
**Auth**: Required

**Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "inspectionType": "PRODUCT",
    "status": "COMPLETED",
    "inspectionDate": "2026-01-08",
    
    "appearanceScore": 5,
    "freshnessScore": 5,
    "sizeScore": 4,
    "colorScore": 5,
    "textureScore": 4,
    "aromaScore": 5,
    "averageScore": 4.67,
    "overallGrade": "PREMIUM",
    
    "defectPercentage": 2.5,
    "moistureContent": 85.3,
    "sugarContent": 4.2,
    "pesticideResidues": false,
    "organicCertified": true,
    
    "notes": "Excellent quality tomatoes. Organic certified.",
    
    "inspector": {
      "id": "uuid",
      "email": "inspector@agrichain.com",
      "firstName": "John",
      "lastName": "Inspector"
    },
    
    "product": {
      "id": "uuid",
      "name": "Fresh Tomatoes",
      "productType": "VEGETABLES",
      "batchNumber": "BTN-2026-001"
    },
    
    "images": [
      {
        "id": "uuid",
        "imageUrl": "/uploads/inspections/image1.jpg",
        "imageType": "before",
        "uploadedAt": "2026-01-08T10:00:00.000Z"
      }
    ],
    
    "createdAt": "2026-01-08T10:00:00.000Z",
    "updatedAt": "2026-01-08T11:30:00.000Z"
  }
}
```

---

### **4. Update Inspection**

**Endpoint**: `PUT /api/inspections/:id`  
**Auth**: Required (INSPECTOR - owner only)

**Request Body**:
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

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Inspection updated successfully",
  "data": { /* updated inspection */ }
}
```

---

### **5. Complete Inspection**

**Endpoint**: `POST /api/inspections/:id/complete`  
**Auth**: Required (INSPECTOR - owner only)

**Request Body**:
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

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Inspection completed successfully",
  "data": {
    "id": "uuid",
    "status": "COMPLETED",
    "overallGrade": "PREMIUM",
    "averageScore": 4.67,
    /* ... full inspection data */
  }
}
```

**Grade Calculation Logic**:
```
Average Score = (appearance + freshness + size + color + texture + aroma) / 6

Grade Assignment:
- 4.5 - 5.0  → PREMIUM
- 3.5 - 4.4  → A
- 2.5 - 3.4  → B
- 1.0 - 2.4  → C
```

---

### **6. Fail Inspection**

**Endpoint**: `POST /api/inspections/:id/fail`  
**Auth**: Required (INSPECTOR - owner only)

**Request Body**:
```json
{
  "reason": "Product does not meet minimum quality standards. High defect percentage (45%)."
}
```

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Inspection marked as failed",
  "data": {
    "id": "uuid",
    "status": "FAILED",
    "notes": "Product does not meet minimum quality standards..."
  }
}
```

---

### **7. Add Inspection Image**

**Endpoint**: `POST /api/inspections/:id/images`  
**Auth**: Required (INSPECTOR - owner only)  
**Content-Type**: `multipart/form-data`

**Request Body**:
```
image: [file]
imageType: "before" | "during" | "after" | "defect" | "certificate"
```

**Response**: `201 Created`
```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "id": "uuid",
    "inspectionId": "uuid",
    "imageUrl": "/uploads/inspections/abc123.jpg",
    "imageType": "before",
    "uploadedAt": "2026-01-08T10:00:00.000Z"
  }
}
```

---

### **8. Delete Inspection**

**Endpoint**: `DELETE /api/inspections/:id`  
**Auth**: Required (INSPECTOR - owner only)

**Constraints**:
- Can only delete if status is PENDING
- Cannot delete completed or in-progress inspections

**Response**: `200 OK`
```json
{
  "success": true,
  "message": "Inspection deleted successfully"
}
```

---

### **9. Get Inspector Statistics**

**Endpoint**: `GET /api/inspections/stats`  
**Auth**: Required (INSPECTOR)

**Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "totalInspections": 150,
    "byStatus": {
      "PENDING": 5,
      "IN_PROGRESS": 3,
      "COMPLETED": 140,
      "FAILED": 2
    },
    "byGrade": {
      "PREMIUM": 45,
      "A": 60,
      "B": 30,
      "C": 5
    },
    "byType": {
      "HARVEST": 50,
      "PRODUCT": 80,
      "BATCH": 20
    },
    "averageScore": 4.2,
    "averageCompletionTimeHours": 3.5
  }
}
```

---

## ✅ Validation Rules

### **Create Inspection**
```typescript
{
  inspectionType: [
    isIn(['HARVEST', 'PRODUCT', 'BATCH'])
  ],
  harvestId: [
    if inspectionType === 'HARVEST': isUUID(), notEmpty()
  ],
  productId: [
    if inspectionType === 'PRODUCT': isUUID(), notEmpty()
  ],
  batchId: [
    if inspectionType === 'BATCH': isUUID(), notEmpty()
  ],
  inspectionDate: [
    isISO8601()
  ],
  notes: [
    optional(),
    isLength({ max: 5000 })
  ]
}
```

### **Complete Inspection**
```typescript
{
  appearanceScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  freshnessScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  sizeScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  colorScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  textureScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  aromaScore: [
    notEmpty(),
    isInt({ min: 1, max: 5 })
  ],
  defectPercentage: [
    optional(),
    isFloat({ min: 0, max: 100 })
  ],
  moistureContent: [
    optional(),
    isFloat({ min: 0, max: 100 })
  ],
  sugarContent: [
    optional(),
    isFloat({ min: 0, max: 100 })
  ],
  pesticideResidues: [
    optional(),
    isBoolean()
  ],
  organicCertified: [
    optional(),
    isBoolean()
  ]
}
```

---

## 🧠 Business Logic

### **Inspection Creation Logic**
1. Verify user is INSPECTOR role
2. Validate target exists (harvest/product/batch)
3. Check if target already has PENDING or IN_PROGRESS inspection
   - If yes, return error "Inspection already in progress for this item"
4. Create inspection with:
   - inspectorId = current user
   - status = PENDING
   - organizationId = from target (if applicable)
5. Return created inspection

### **Inspection Completion Logic**
1. Verify inspector is the owner of the inspection
2. Verify all 6 quality scores are provided
3. Calculate average score:
   ```javascript
   const scores = [
     appearanceScore,
     freshnessScore,
     sizeScore,
     colorScore,
     textureScore,
     aromaScore
   ];
   const averageScore = scores.reduce((a, b) => a + b) / scores.length;
   ```
4. Determine grade based on average:
   ```javascript
   let overallGrade;
   if (averageScore >= 4.5) overallGrade = 'PREMIUM';
   else if (averageScore >= 3.5) overallGrade = 'A';
   else if (averageScore >= 2.5) overallGrade = 'B';
   else overallGrade = 'C';
   ```
5. Update inspection:
   - Set all scores
   - Set overallGrade
   - Set status = COMPLETED
6. Update target's qualityGrade field (if harvest/product/batch has this field)
7. Return completed inspection

### **Authorization Logic**

**Create/Update/Delete:**
- Must be INSPECTOR role
- Must be the inspector who created the inspection

**View Inspections:**
- INSPECTOR: Can view all inspections they created
- PRODUCER: Can view inspections for their harvests/products/batches
- ADMIN: Can view all inspections
- CONSUMER: Can view COMPLETED inspections for products they purchased

**Status Transitions:**
```
PENDING → IN_PROGRESS (when inspector starts scoring)
IN_PROGRESS → COMPLETED (when all scores submitted)
IN_PROGRESS → FAILED (if inspection fails)
PENDING → [deleted] (only pending inspections can be deleted)
```

---

## 🧪 Testing Plan

### **Unit Tests** (Optional for now, but good practice)
- Test grade calculation logic
- Test authorization checks
- Test validation functions

### **Manual Testing with Postman**

#### **Test Case 1: Create Inspection for Product**
1. Login as INSPECTOR
2. Create a product (or use existing)
3. POST /api/inspections
   - Body: { inspectionType: "PRODUCT", productId: "uuid", inspectionDate: "2026-01-08" }
   - Expected: 201, inspection created with PENDING status

#### **Test Case 2: Update Inspection with Scores**
1. PUT /api/inspections/:id
   - Body: { status: "IN_PROGRESS", appearanceScore: 5, freshnessScore: 4 }
   - Expected: 200, inspection updated

#### **Test Case 3: Complete Inspection**
1. POST /api/inspections/:id/complete
   - Body: { all 6 scores, measurements, notes }
   - Expected: 200, status = COMPLETED, overallGrade calculated

#### **Test Case 4: List Inspections**
1. GET /api/inspections?status=COMPLETED
   - Expected: 200, list of completed inspections

#### **Test Case 5: Add Inspection Image**
1. POST /api/inspections/:id/images
   - Body: multipart form with image file
   - Expected: 201, image uploaded

#### **Test Case 6: Authorization Tests**
1. Try to create inspection as PRODUCER → Expected: 403 Forbidden
2. Try to update someone else's inspection → Expected: 403 Forbidden
3. Try to complete inspection without all scores → Expected: 400 Bad Request

#### **Test Case 7: Inspection for Harvest**
1. Create harvest
2. Create inspection with inspectionType: "HARVEST"
3. Complete inspection
4. Verify harvest quality grade updated

#### **Test Case 8: Inspection for Batch**
1. Create batch
2. Create inspection with inspectionType: "BATCH"
3. Complete inspection
4. Verify batch statistics include inspection data

---

## 📅 Timeline & Milestones

### **Day 1** ⭐
- [ ] Create `inspection.validator.ts` (5 validation functions)
- [ ] Test validators independently
- **Deliverable**: All validators working

### **Day 2** ⭐
- [ ] Create `inspection.service.ts` - Part 1
  - [ ] createInspection()
  - [ ] listInspections()
  - [ ] getInspectionById()
  - [ ] updateInspection()
- **Deliverable**: Basic CRUD operations

### **Day 3** ⭐
- [ ] Create `inspection.service.ts` - Part 2
  - [ ] completeInspection()
  - [ ] failInspection()
  - [ ] addInspectionImage()
  - [ ] deleteInspectionImage()
  - [ ] getInspectionsByTarget()
  - [ ] getInspectorStatistics()
- **Deliverable**: Complete service layer

### **Day 4** ⭐
- [ ] Create `inspection.controller.ts` (all 10 controllers)
- [ ] Create `inspection.routes.ts` (all 13 routes)
- [ ] Register routes in `server.ts`
- [ ] Verify TypeScript compilation
- **Deliverable**: API endpoints ready

### **Day 5** ⭐
- [ ] Start backend server
- [ ] Test all endpoints with Postman
- [ ] Create/update Postman collection
- [ ] Fix any bugs found
- **Deliverable**: All endpoints tested and working

### **Day 6-7** ⭐
- [ ] End-to-end workflow testing
- [ ] Authorization testing (different user roles)
- [ ] Edge case testing
- [ ] Documentation updates
- [ ] Create PHASE-6-SUMMARY.md
- **Deliverable**: Phase 6 complete and documented

---

## 🎯 Success Criteria

### **Functional Requirements** ✅
- [ ] Inspector can create inspections for harvests, products, batches
- [ ] Inspector can update inspection scores
- [ ] Inspector can complete inspections (calculates grade)
- [ ] Inspector can upload inspection images
- [ ] Inspector can view their inspection statistics
- [ ] Producer can view inspections for their items
- [ ] System calculates correct quality grades (PREMIUM/A/B/C)
- [ ] Authorization works correctly for all roles

### **Technical Requirements** ✅
- [ ] No TypeScript errors
- [ ] All validation working
- [ ] All endpoints responding correctly
- [ ] Proper error handling
- [ ] Database transactions for data integrity
- [ ] Logging implemented

### **Testing Requirements** ✅
- [ ] All happy path scenarios tested
- [ ] Error scenarios tested
- [ ] Authorization scenarios tested
- [ ] Edge cases covered

---

## 🚀 Getting Started

### **Prerequisites**
- ✅ Backend server running (http://localhost:5000)
- ✅ PostgreSQL database connected
- ✅ Redis connected
- ✅ Phases 1-5 completed and working
- ✅ Postman collection ready

### **Ready to Start?**

**Option 1: Start with Validator**
```bash
# Create the validator file
# Copy validation patterns from batch.validator.ts
# Implement inspection-specific validations
```

**Option 2: Start with Service**
```bash
# Create the service file
# Copy service patterns from batch.service.ts
# Implement inspection-specific logic
```

**Recommended**: Start with **Validator** → **Service** → **Controller** → **Routes**

---

## 📚 Reference Files

### **For Validation Patterns**
- Look at: `src/validators/batch.validator.ts`
- Copy pattern for: express-validator chains

### **For Service Patterns**
- Look at: `src/services/batch.service.ts`
- Copy pattern for: Prisma queries, transactions, error handling

### **For Controller Patterns**
- Look at: `src/controllers/batch.controller.ts`
- Copy pattern for: Request handling, error responses

### **For Route Patterns**
- Look at: `src/routes/batch.routes.ts`
- Copy pattern for: Route definitions, middleware

---

## 💡 Tips & Best Practices

1. **Start Small**: Build one function at a time, test it, then move on
2. **Use Transactions**: Wrap create/update operations in Prisma transactions
3. **Validate Early**: Check permissions and data validity before database operations
4. **Error Messages**: Use clear, actionable error messages
5. **Logging**: Log important operations (inspection created, completed, failed)
6. **Type Safety**: Use TypeScript interfaces for all data structures
7. **Reuse Patterns**: Copy successful patterns from Phases 1-5

---

## 🎉 Phase 6 Completion Checklist

Before marking Phase 6 as complete, verify:

- [ ] All 4 files created (validator, service, controller, routes)
- [ ] Routes registered in server.ts
- [ ] TypeScript compiles with no errors
- [ ] All 13 endpoints working in Postman
- [ ] Authorization working for all user roles
- [ ] Grade calculation working correctly
- [ ] Image upload working
- [ ] Database updates happening correctly
- [ ] Error handling comprehensive
- [ ] Postman collection updated
- [ ] Documentation created (PHASE-6-SUMMARY.md)
- [ ] All test cases passed

---

## 📞 Need Help?

If you encounter issues:
1. Check error logs in `/backend/logs/`
2. Verify database schema with Prisma Studio
3. Compare with working Phase 5 code
4. Test endpoints individually in Postman
5. Use `console.log()` for debugging

---

**Ready to start? Let's build Phase 6! 🚀**

Say "start phase 6" when you're ready to begin implementation!
