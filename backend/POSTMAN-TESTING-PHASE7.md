# Phase 7 Postman Testing Guide

## Prerequisites Setup

### 1. Import Collection
- Open Postman
- Import `AgriChain-API.postman_collection.json`
- Navigate to "Supply Chain Events" folder (17 requests)

### 2. Set Environment Variables
Create/Update these variables in your Postman environment:

```
baseUrl = http://localhost:5000
producerToken = <will get after login>
distributorToken = <will get after login>
productId = 1c6c85b4-945b-4112-a3ec-5c7aed0e68cc
eventId = <will get after creating event>
```

---

## Testing Sequence

### STEP 1: Login as Producer

**Request:** `POST {{baseUrl}}/api/auth/login`

**Body:**
```json
{
  "email": "producer@test.com",
  "password": "Test@123"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

**Action:** Copy `accessToken` → Set as `{{producerToken}}` in environment variables

---

### STEP 2: Create HARVEST Event

**Request:** `POST {{baseUrl}}/api/events`  
**Headers:** `Authorization: Bearer {{producerToken}}`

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

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Supply chain event created successfully",
  "data": {
    "id": "a1b2c3d4-...",
    "productId": "1c6c85b4-...",
    "eventType": "HARVEST",
    "status": "PENDING",
    "eventDate": "2024-01-15T08:30:00.000Z",
    "location": "Green Valley Farm, Field A-12",
    "latitude": "40.7128",
    "longitude": "-74.006",
    "description": "Organic tomatoes harvested at peak ripeness",
    "performedBy": "af7fb0e5-...",
    "metadata": { ... },
    "createdAt": "2026-01-09T...",
    "updatedAt": "2026-01-09T..."
  }
}
```

**Action:** Copy `data.id` → Set as `{{eventId}}` variable

**Verify:**
- ✅ Status code is 201
- ✅ Event status is "PENDING"
- ✅ Event type is "HARVEST"
- ✅ Location and coordinates are saved

---

### STEP 3: Create PRE_PROCESSING Event

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "PRE_PROCESSING",
  "eventDate": "2024-01-15T10:00:00Z",
  "location": "Farm Processing Unit",
  "latitude": 40.7130,
  "longitude": -74.0062,
  "description": "Initial cleaning and sorting of harvested tomatoes",
  "metadata": {
    "sortingCriteria": "Size and color",
    "rejectionRate": "3%"
  }
}
```

**Expected:** 201 Created

---

### STEP 4: Create POST_PROCESSING Event

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "POST_PROCESSING",
  "eventDate": "2024-01-15T14:30:00Z",
  "location": "Processing Facility B",
  "latitude": 40.7140,
  "longitude": -74.0070,
  "description": "Final washing, grading, and preparation for packaging",
  "metadata": {
    "processingMethod": "Water wash",
    "gradingResult": "Grade A: 85%, Grade B: 15%"
  }
}
```

**Expected:** 201 Created

---

### STEP 5: Create PACKAGING Event

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "PACKAGING",
  "eventDate": "2024-01-15T16:00:00Z",
  "location": "Packaging Department",
  "latitude": 40.7145,
  "longitude": -74.0075,
  "description": "Products packaged in biodegradable containers",
  "metadata": {
    "packagingType": "Biodegradable plastic",
    "packSize": "500g per unit",
    "totalUnits": 200
  }
}
```

**Expected:** 201 Created

---

### STEP 6: Create STORAGE Event

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "STORAGE",
  "eventDate": "2024-01-15T18:00:00Z",
  "location": "Cold Storage Warehouse 1",
  "latitude": 40.7150,
  "longitude": -74.0080,
  "description": "Stored in temperature-controlled cold storage",
  "metadata": {
    "temperature": "4°C",
    "humidity": "85%",
    "storageSection": "A-12"
  }
}
```

**Expected:** 201 Created

---

### STEP 7: Create SHIPPING Event

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "SHIPPING",
  "eventDate": "2024-01-16T06:00:00Z",
  "location": "Distribution Center Alpha",
  "latitude": 40.7200,
  "longitude": -74.0100,
  "description": "Shipped to retail locations via refrigerated truck",
  "metadata": {
    "vehicleId": "TRK-1234",
    "driverName": "Mike Johnson",
    "destination": "Downtown Market",
    "estimatedArrival": "2024-01-16T14:00:00Z"
  }
}
```

**Expected:** 201 Created

**Result:** You should now have 6 events created for the product

---

### STEP 8: List All Events

**Request:** `GET {{baseUrl}}/api/events?page=1&limit=20`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "events": [
      { "id": "...", "eventType": "HARVEST", "status": "PENDING", ... },
      { "id": "...", "eventType": "PRE_PROCESSING", "status": "PENDING", ... },
      // ... 4 more events
    ],
    "pagination": {
      "total": 6,
      "page": 1,
      "limit": 20,
      "totalPages": 1
    }
  }
}
```

**Verify:**
- ✅ Returns array of events
- ✅ Pagination info is correct
- ✅ All 6 events are present

---

### STEP 9: Filter Events by Product

**Request:** `GET {{baseUrl}}/api/events?productId={{productId}}`

**Expected:** 200 OK with only events for this product

---

### STEP 10: Filter by Event Type

**Request:** `GET {{baseUrl}}/api/events?eventType=HARVEST`

**Expected:** 200 OK with only HARVEST events

---

### STEP 11: Filter by Status

**Request:** `GET {{baseUrl}}/api/events?status=PENDING`

**Expected:** 200 OK with all PENDING events (should be all 6)

---

### STEP 12: Get Event Statistics

**Request:** `GET {{baseUrl}}/api/events/stats`

**Expected Response (200 OK):**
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
      "PENDING": 6,
      "IN_PROGRESS": 0,
      "COMPLETED": 0,
      "FAILED": 0
    },
    "averageTimeToComplete": null,
    "completionRate": 0
  }
}
```

**Verify:**
- ✅ Total events = 6
- ✅ Each event type has 1 event
- ✅ All events are PENDING
- ✅ Completion rate is 0%

---

### STEP 13: Get Single Event

**Request:** `GET {{baseUrl}}/api/events/{{eventId}}`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "productId": "...",
    "eventType": "HARVEST",
    "status": "PENDING",
    "eventDate": "2024-01-15T08:30:00.000Z",
    "location": "Green Valley Farm, Field A-12",
    "performer": {
      "id": "...",
      "firstName": "Test",
      "lastName": "Producer",
      "role": "PRODUCER"
    },
    "product": {
      "id": "...",
      "name": "Fresh Tomatoes Premium Pack",
      "batchNumber": "..."
    }
  }
}
```

**Verify:**
- ✅ Returns full event details
- ✅ Includes performer information
- ✅ Includes product information

---

### STEP 14: Update Event to IN_PROGRESS

**Request:** `PATCH {{baseUrl}}/api/events/{{eventId}}`

**Body:**
```json
{
  "status": "IN_PROGRESS",
  "description": "Harvest is now in progress - team collecting tomatoes"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": "...",
    "status": "IN_PROGRESS",
    "description": "Harvest is now in progress - team collecting tomatoes",
    ...
  }
}
```

**Verify:**
- ✅ Status changed to "IN_PROGRESS"
- ✅ Description updated

---

### STEP 15: Complete Event

**Request:** `POST {{baseUrl}}/api/events/{{eventId}}/complete`

**Body:**
```json
{
  "notes": "Harvest completed successfully. All tomatoes collected and moved to processing."
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Event completed successfully",
  "data": {
    "id": "...",
    "status": "COMPLETED",
    "description": "Harvest completed successfully. All tomatoes collected...",
    ...
  }
}
```

**Verify:**
- ✅ Status changed to "COMPLETED"
- ✅ Description includes completion notes

---

### STEP 16: Complete Event with Blockchain Hash (Optional)

**Request:** `POST {{baseUrl}}/api/events/{{eventId}}/complete`

**Body:**
```json
{
  "blockchainTxHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  "notes": "Event recorded on blockchain"
}
```

**Expected:** 200 OK with blockchainTxHash saved

**Note:** This is blockchain-ready for Phase 10. You can manually enter hash for testing.

---

### STEP 17: Get Product Timeline

**Request:** `GET {{baseUrl}}/api/products/{{productId}}/timeline`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "...",
      "name": "Fresh Tomatoes Premium Pack",
      "batchNumber": "BAT-...",
      "status": "READY_PRODUCT"
    },
    "events": [
      {
        "id": "...",
        "eventType": "HARVEST",
        "eventDate": "2024-01-15T08:30:00.000Z",
        "location": "Green Valley Farm, Field A-12",
        "status": "COMPLETED",
        "performer": {
          "firstName": "Test",
          "lastName": "Producer",
          "role": "PRODUCER"
        }
      },
      {
        "eventType": "PRE_PROCESSING",
        "eventDate": "2024-01-15T10:00:00.000Z",
        ...
      },
      // ... more events in chronological order
    ],
    "totalEvents": 6
  }
}
```

**Verify:**
- ✅ Events are in chronological order (by eventDate)
- ✅ All 6 events are present
- ✅ Each event includes performer info
- ✅ Shows complete product journey

---

### STEP 18: Get Traceability Report

**Request:** `GET {{baseUrl}}/api/products/{{productId}}/trace`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "...",
      "name": "Fresh Tomatoes Premium Pack",
      "productType": "PROCESSED",
      "batchNumber": "BAT-...",
      "status": "READY_PRODUCT",
      "createdAt": "...",
      "producer": {
        "id": "...",
        "email": "producer@test.com",
        "firstName": "Test",
        "lastName": "Producer",
        "role": "PRODUCER"
      }
    },
    "harvest": {
      "id": "...",
      "cropType": "Tomato",
      "harvestDate": "2024-01-10",
      "quantity": "50.00",
      "unit": "kg",
      "qualityGrade": "PREMIUM",
      "fieldName": "Field A-12",
      "farmer": {
        "id": "...",
        "firstName": "Test",
        "lastName": "Producer"
      }
    },
    "batches": [],
    "qualityInspections": [],
    "supplyChainEvents": [
      {
        "eventType": "HARVEST",
        "eventDate": "2024-01-15T08:30:00.000Z",
        "location": "Green Valley Farm, Field A-12",
        "status": "COMPLETED",
        "performedBy": "Test Producer",
        "blockchainTxHash": null,
        "metadata": {
          "weatherConditions": "Sunny, 22°C",
          "harvestMethod": "Manual",
          "teamSize": 5
        }
      },
      // ... all 6 events
    ],
    "blockchainVerification": {
      "isVerified": false,
      "transactionCount": 0,
      "lastVerified": null
    }
  }
}
```

**Verify:**
- ✅ Complete product information
- ✅ Harvest source details (if linked)
- ✅ All supply chain events
- ✅ Blockchain verification status
- ✅ Shows full traceability from farm to delivery

---

## Validation Tests (Should FAIL)

### TEST 19: Invalid Event Type

**Request:** `POST {{baseUrl}}/api/events`

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "INVALID_TYPE",
  "eventDate": "2024-01-15T08:30:00Z",
  "location": "Test"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "errors": [
    {
      "field": "eventType",
      "message": "Event type must be one of: HARVEST, PRE_PROCESSING, POST_PROCESSING, PACKAGING, STORAGE, SHIPPING"
    }
  ]
}
```

---

### TEST 20: Missing Required Fields

**Body:**
```json
{
  "eventType": "HARVEST"
}
```

**Expected:** 400 Bad Request - Validation errors for missing productId and eventDate

---

### TEST 21: Invalid Coordinates

**Body:**
```json
{
  "productId": "{{productId}}",
  "eventType": "HARVEST",
  "eventDate": "2024-01-15T08:30:00Z",
  "location": "Test",
  "latitude": 100,
  "longitude": 200
}
```

**Expected:** 400 Bad Request - Latitude must be between -90 and 90, Longitude between -180 and 180

---

### TEST 22: Non-existent Product

**Body:**
```json
{
  "productId": "00000000-0000-0000-0000-000000000000",
  "eventType": "HARVEST",
  "eventDate": "2024-01-15T08:30:00Z",
  "location": "Test"
}
```

**Expected:** 500 Internal Server Error or 404 Not Found - "Product not found"

---

### TEST 23: Duplicate Active Event

1. Create a HARVEST event (status: PENDING)
2. Try to create another HARVEST event for same product

**Expected:** 400 Bad Request - "An active event of this type already exists for this product"

---

### TEST 24: Try to Delete COMPLETED Event

**Request:** `DELETE {{baseUrl}}/api/events/{{eventId}}`  
(where eventId is a COMPLETED event)

**Expected:** 400 Bad Request - "Only PENDING events can be deleted"

---

### TEST 25: Fail an Event

**Request:** `POST {{baseUrl}}/api/events/{{eventId}}/fail`

**Body:**
```json
{
  "reason": "Equipment malfunction caused processing delay. Unable to complete harvest as scheduled."
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Event marked as failed",
  "data": {
    "status": "FAILED",
    "description": "Equipment malfunction caused processing delay. Unable to complete harvest as scheduled."
  }
}
```

---

### TEST 26: Delete PENDING Event

**Request:** `DELETE {{baseUrl}}/api/events/{{eventId}}`  
(where eventId is a PENDING event)

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

---

## Test Results Checklist

- [ ] All 6 event types created successfully
- [ ] List all events returns correct pagination
- [ ] Filters work (by product, type, status)
- [ ] Statistics show correct counts and percentages
- [ ] Single event retrieval includes relations
- [ ] Update event status works
- [ ] Complete event changes status to COMPLETED
- [ ] Product timeline shows chronological events
- [ ] Traceability report includes all sections
- [ ] Invalid event type is rejected
- [ ] Missing fields are validated
- [ ] Invalid coordinates are rejected
- [ ] Duplicate active events are prevented
- [ ] Delete only works for PENDING events
- [ ] Fail event works and updates status

---

## Common Issues & Solutions

**Issue:** Token expired  
**Solution:** Login again and update `{{producerToken}}`

**Issue:** Product not found  
**Solution:** Update `{{productId}}` with existing product ID from database

**Issue:** "An active event already exists"  
**Solution:** Complete or delete the existing event first, or use a different product

**Issue:** 401 Unauthorized  
**Solution:** Check Authorization header has `Bearer {{producerToken}}`

**Issue:** Server not responding  
**Solution:** Ensure backend is running on http://localhost:5000

---

## Phase 7 Complete ✅

All tests passing means:
- ✅ Supply chain event tracking working
- ✅ All 6 event types supported
- ✅ Event lifecycle (PENDING → IN_PROGRESS → COMPLETED/FAILED)
- ✅ Product timeline generation
- ✅ Complete traceability reporting
- ✅ Blockchain-ready (optional hash field)
- ✅ Validation and authorization working
- ✅ Statistics and filtering functional
