# Phase 7 Testing Guide - Supply Chain Events & Traceability

## Testing Date: January 9, 2026

## Prerequisites
- ✅ Server running on http://localhost:5000
- ✅ PostgreSQL database (agrichain_db) connected
- ✅ Redis connected
- ✅ Migration `20260109145612_update_supply_chain_events_phase7` applied
- ✅ Postman collection updated with Phase 7 endpoints

## Test Environment Setup

### 1. Required Test Accounts
You'll need tokens for different user roles:
- **Producer Token** (`{{producerToken}}`) - Can create all event types
- **Distributor Token** (`{{distributorToken}}`) - Can create shipping events
- **Retailer Token** (`{{retailerToken}}`) - Can create retail events
- **Admin Token** - Can perform all operations

### 2. Required Test Data
- **Product ID** (`{{productId}}`) - Must exist in database
- **Event IDs** - Will be generated during testing

---

## Testing Workflow

### Phase 1: Create Supply Chain Events (All Types)

#### Test 1.1: Create HARVEST Event
**Endpoint:** `POST /api/events`  
**Auth:** Producer Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "HARVEST",
  "eventDate": "2024-01-15T08:30:00Z",
  "location": "Green Valley Farm, Field A-12",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "description": "Organic tomatoes harvested at peak ripeness",
  "metadata": {
    "weatherConditions": "Sunny, 22°C",
    "harvestMethod": "Manual",
    "teamSize": 5
  }
}
```
**Expected Response:** 201 Created
```json
{
  "success": true,
  "message": "Supply chain event created successfully",
  "data": {
    "id": "event-uuid",
    "productId": "...",
    "eventType": "HARVEST",
    "status": "PENDING",
    "eventDate": "2024-01-15T08:30:00.000Z",
    "location": "Green Valley Farm, Field A-12",
    "latitude": "40.7128",
    "longitude": "-74.006",
    "performedBy": "user-uuid",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

#### Test 1.2: Create PRE_PROCESSING Event
**Endpoint:** `POST /api/events`  
**Auth:** Producer Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "PRE_PROCESSING",
  "eventDate": "2024-01-15T10:00:00Z",
  "location": "Farm Processing Unit",
  "latitude": 40.7130,
  "longitude": -74.0062,
  "description": "Initial cleaning and sorting",
  "metadata": {
    "sortingCriteria": "Size and color",
    "rejectionRate": "3%"
  }
}
```
**Expected Response:** 201 Created

#### Test 1.3: Create POST_PROCESSING Event
**Endpoint:** `POST /api/events`  
**Auth:** Producer Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "POST_PROCESSING",
  "eventDate": "2024-01-15T14:30:00Z",
  "location": "Processing Facility B",
  "description": "Final washing and grading"
}
```
**Expected Response:** 201 Created

#### Test 1.4: Create PACKAGING Event
**Endpoint:** `POST /api/events`  
**Auth:** Producer Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "PACKAGING",
  "eventDate": "2024-01-15T16:00:00Z",
  "location": "Packaging Department",
  "description": "Biodegradable containers",
  "metadata": {
    "packagingType": "Biodegradable plastic",
    "packSize": "500g per unit"
  }
}
```
**Expected Response:** 201 Created

#### Test 1.5: Create STORAGE Event
**Endpoint:** `POST /api/events`  
**Auth:** Producer Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "STORAGE",
  "eventDate": "2024-01-15T18:00:00Z",
  "location": "Cold Storage Warehouse 1",
  "description": "Temperature-controlled storage",
  "metadata": {
    "temperature": "4°C",
    "humidity": "85%"
  }
}
```
**Expected Response:** 201 Created

#### Test 1.6: Create SHIPPING Event
**Endpoint:** `POST /api/events`  
**Auth:** Distributor Token  
**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "SHIPPING",
  "eventDate": "2024-01-16T06:00:00Z",
  "location": "Distribution Center Alpha",
  "description": "Shipped via refrigerated truck",
  "metadata": {
    "vehicleId": "TRK-1234",
    "destination": "Downtown Market"
  }
}
```
**Expected Response:** 201 Created

---

### Phase 2: List and Filter Events

#### Test 2.1: List All Events (Paginated)
**Endpoint:** `GET /api/events?page=1&limit=10`  
**Auth:** Any authenticated user  
**Expected Response:** 200 OK
```json
{
  "success": true,
  "data": {
    "events": [...],
    "pagination": {
      "total": 6,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

#### Test 2.2: List Events by Product
**Endpoint:** `GET /api/events?productId={{productId}}`  
**Auth:** Any authenticated user  
**Expected:** All 6 events for the product

#### Test 2.3: Filter by Event Type
**Endpoint:** `GET /api/events?eventType=HARVEST`  
**Auth:** Any authenticated user  
**Expected:** Only HARVEST events

#### Test 2.4: Filter by Status
**Endpoint:** `GET /api/events?status=PENDING`  
**Auth:** Any authenticated user  
**Expected:** All PENDING events (should be all 6)

#### Test 2.5: Filter by Date Range
**Endpoint:** `GET /api/events?startDate=2024-01-15&endDate=2024-01-16`  
**Auth:** Any authenticated user  
**Expected:** Events within date range

#### Test 2.6: Filter by Location
**Endpoint:** `GET /api/events?location=Farm`  
**Auth:** Any authenticated user  
**Expected:** Events matching "Farm" in location

---

### Phase 3: Event Operations

#### Test 3.1: Get Single Event
**Endpoint:** `GET /api/events/:id`  
**Auth:** Any authenticated user  
**Expected Response:** 200 OK with full event details including performer relation

#### Test 3.2: Update Event Status to IN_PROGRESS
**Endpoint:** `PATCH /api/events/:id`  
**Auth:** Event performer or Admin  
**Body:**
```json
{
  "status": "IN_PROGRESS",
  "description": "Processing started"
}
```
**Expected Response:** 200 OK

#### Test 3.3: Complete Event
**Endpoint:** `POST /api/events/:id/complete`  
**Auth:** Event performer or Admin  
**Body:**
```json
{
  "notes": "Event completed successfully"
}
```
**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Event completed successfully",
  "data": {
    "status": "COMPLETED",
    ...
  }
}
```

#### Test 3.4: Complete Event with Blockchain Hash
**Endpoint:** `POST /api/events/:id/complete`  
**Auth:** Event performer or Admin  
**Body:**
```json
{
  "blockchainTxHash": "0x1234567890abcdef",
  "notes": "Recorded on blockchain"
}
```
**Expected Response:** 200 OK with blockchainTxHash saved

#### Test 3.5: Fail Event
**Endpoint:** `POST /api/events/:id/fail`  
**Auth:** Event performer or Admin  
**Body:**
```json
{
  "reason": "Equipment malfunction caused processing delay"
}
```
**Expected Response:** 200 OK with status changed to FAILED

#### Test 3.6: Delete PENDING Event
**Endpoint:** `DELETE /api/events/:id`  
**Auth:** Event performer or Admin  
**Expected Response:** 200 OK

#### Test 3.7: Try to Delete COMPLETED Event (Should Fail)
**Endpoint:** `DELETE /api/events/:id`  
**Auth:** Event performer or Admin  
**Expected Response:** 400 Bad Request - "Only PENDING events can be deleted"

---

### Phase 4: Event Statistics

#### Test 4.1: Get Overall Statistics
**Endpoint:** `GET /api/events/stats`  
**Auth:** Any authenticated user  
**Expected Response:** 200 OK
```json
{
  "success": true,
  "data": {
    "totalEvents": 6,
    "eventsByType": {
      "HARVEST": 1,
      "PRE_PROCESSING": 1,
      "POST_PROCESSING": 1,
      "PACKAGING": 1,
      "STORAGE": 1,
      "SHIPPING": 1
    },
    "eventsByStatus": {
      "PENDING": 2,
      "IN_PROGRESS": 1,
      "COMPLETED": 2,
      "FAILED": 1
    },
    "averageTimeToComplete": 14400000,
    "completionRate": 33.33
  }
}
```

#### Test 4.2: Get Statistics with Date Filter
**Endpoint:** `GET /api/events/stats?startDate=2024-01-15&endDate=2024-01-16`  
**Auth:** Any authenticated user  
**Expected:** Statistics for date range only

#### Test 4.3: Get Statistics for Specific Product
**Endpoint:** `GET /api/events/stats?productId={{productId}}`  
**Auth:** Any authenticated user  
**Expected:** Statistics for that product only

---

### Phase 5: Product Timeline & Traceability

#### Test 5.1: Get Product Timeline
**Endpoint:** `GET /api/products/:id/timeline`  
**Auth:** Any authenticated user  
**Expected Response:** 200 OK
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "...",
      "name": "Organic Tomatoes",
      "batchNumber": "...",
      ...
    },
    "events": [
      {
        "id": "...",
        "eventType": "HARVEST",
        "eventDate": "2024-01-15T08:30:00Z",
        "location": "Green Valley Farm",
        "status": "COMPLETED",
        "performer": {
          "firstName": "John",
          "lastName": "Farmer"
        }
      },
      // ... more events in chronological order
    ],
    "totalEvents": 6
  }
}
```

#### Test 5.2: Get Traceability Report
**Endpoint:** `GET /api/products/:id/trace`  
**Auth:** Any authenticated user  
**Expected Response:** 200 OK
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "...",
      "name": "Organic Tomatoes",
      "productType": "PROCESSED",
      "batchNumber": "...",
      "status": "READY_PRODUCT",
      "producer": {
        "id": "...",
        "email": "farmer@example.com",
        "firstName": "John",
        "lastName": "Farmer"
      }
    },
    "harvest": {
      "id": "...",
      "cropType": "Tomato",
      "harvestDate": "2024-01-15",
      "quantity": "100",
      "qualityGrade": "PREMIUM",
      "farmer": {
        "firstName": "John",
        "lastName": "Farmer"
      }
    },
    "batches": [...],
    "qualityInspections": [...],
    "supplyChainEvents": [
      {
        "eventType": "HARVEST",
        "eventDate": "2024-01-15T08:30:00Z",
        "location": "Green Valley Farm",
        "status": "COMPLETED",
        "performedBy": "John Farmer",
        "blockchainTxHash": "0x123...",
        "metadata": {...}
      },
      // ... all events
    ],
    "blockchainVerification": {
      "isVerified": true,
      "transactionCount": 3,
      "lastVerified": "2024-01-16T10:00:00Z"
    }
  }
}
```

---

## Validation Tests

### Test 6.1: Invalid Event Type
**Endpoint:** `POST /api/events`  
**Body:** `{ "eventType": "INVALID_TYPE" }`  
**Expected:** 400 Bad Request - Validation error

### Test 6.2: Missing Required Fields
**Endpoint:** `POST /api/events`  
**Body:** `{ "eventType": "HARVEST" }`  
**Expected:** 400 Bad Request - Missing productId and eventDate

### Test 6.3: Invalid Coordinates
**Endpoint:** `POST /api/events`  
**Body:** `{ "latitude": 100, "longitude": 200 }`  
**Expected:** 400 Bad Request - Invalid latitude/longitude range

### Test 6.4: Duplicate Active Event
**Endpoint:** `POST /api/events` (create same event type twice)  
**Expected:** 400 Bad Request - "An active event of this type already exists"

### Test 6.5: Unauthorized Event Completion
**Endpoint:** `POST /api/events/:id/complete`  
**Auth:** Different user token  
**Expected:** 403 Forbidden - "You do not have permission"

### Test 6.6: Invalid Event Status Transition
**Endpoint:** `PATCH /api/events/:id`  
**Body:** `{ "status": "INVALID_STATUS" }`  
**Expected:** 400 Bad Request - Validation error

---

## Error Handling Tests

### Test 7.1: Non-existent Product
**Endpoint:** `POST /api/events`  
**Body:** `{ "productId": "non-existent-id", ... }`  
**Expected:** 404 Not Found - "Product not found"

### Test 7.2: Non-existent Event
**Endpoint:** `GET /api/events/non-existent-id`  
**Expected:** 404 Not Found - "Event not found"

### Test 7.3: Unauthorized Role
**Endpoint:** `POST /api/events` with Consumer token  
**Expected:** 403 Forbidden - Role not allowed

---

## Performance Tests

### Test 8.1: Pagination with Large Dataset
**Endpoint:** `GET /api/events?page=1&limit=100`  
**Expected:** Response time < 500ms

### Test 8.2: Complex Filter Query
**Endpoint:** `GET /api/events?productId=...&eventType=HARVEST&status=COMPLETED&startDate=...&endDate=...`  
**Expected:** Correct filtered results, response time < 500ms

---

## Test Results Summary

| Test Category | Total Tests | Passed | Failed | Notes |
|--------------|-------------|--------|--------|-------|
| Create Events | 6 | - | - | |
| List & Filter | 6 | - | - | |
| Event Operations | 7 | - | - | |
| Statistics | 3 | - | - | |
| Timeline & Trace | 2 | - | - | |
| Validation | 6 | - | - | |
| Error Handling | 3 | - | - | |
| Performance | 2 | - | - | |
| **TOTAL** | **35** | **-** | **-** | |

---

## Notes
- All tests assume proper authentication tokens are set in Postman environment
- Replace `{{productId}}` with actual product ID from database
- Save event IDs after creation for update/delete tests
- Blockchain integration is optional in Phase 7 (actual recording in Phase 10)
- Test with different user roles to verify authorization
