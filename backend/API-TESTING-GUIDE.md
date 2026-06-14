# API Testing Guide

## Prerequisites
- Backend server running on `http://localhost:5000`
- Redis running on `localhost:6379`
- PostgreSQL running with `agrichain_db` database

## Start the Server
```bash
cd backend
npm run dev
```

## Testing Flow

### 1. Register a Producer
**Endpoint:** `POST /api/auth/register`

```json
{
  "email": "farmer@agrichain.com",
  "password": "Farmer123!",
  "firstName": "John",
  "lastName": "Farmer",
  "phone": "+1234567890",
  "role": "PRODUCER"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "farmer@agrichain.com",
      ...
    },
    "tokens": {
      "accessToken": "jwt-token",
      "refreshToken": "refresh-token"
    }
  }
}
```

### 2. Login
**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "farmer@agrichain.com",
  "password": "Farmer123!"
}
```

**Save the `accessToken` from response!**

### 3. Get Profile
**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 4. Create Harvest
**Endpoint:** `POST /api/harvests`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Body:**
```json
{
  "cropType": "Tomatoes",
  "harvestDate": "2026-01-05",
  "quantity": 500,
  "unit": "kg",
  "fieldName": "North Field",
  "plotLocation": "Plot A-12",
  "qualityGrade": "A",
  "notes": "Excellent quality harvest"
}
```

### 5. List Harvests
**Endpoint:** `GET /api/harvests?page=1&limit=20`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 6. Get Harvest Details
**Endpoint:** `GET /api/harvests/:harvestId`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 7. Update Harvest
**Endpoint:** `PATCH /api/harvests/:harvestId`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Body:**
```json
{
  "quantity": 550,
  "qualityGrade": "B",
  "notes": "Updated harvest quantity"
}
```

### 8. Delete Harvest
**Endpoint:** `DELETE /api/harvests/:harvestId`

**Headers:**
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Testing with Postman

Import the `AgriChain-API.postman_collection.json` file into Postman:
1. Open Postman
2. Click Import
3. Select the JSON file from backend folder
4. All endpoints will be available

## Expected Validation Errors

### Register with weak password:
```json
{
  "email": "test@test.com",
  "password": "weak",
  "firstName": "Test",
  "lastName": "User",
  "role": "PRODUCER"
}
```

**Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "password",
      "message": "Password must be at least 8 characters long"
    }
  ]
}
```

### Create harvest without authentication:
**Response:**
```json
{
  "success": false,
  "message": "Access token is required"
}
```

### Create harvest as CONSUMER:
**Response:**
```json
{
  "success": false,
  "message": "Only producers can create harvests"
}
```

## Available Roles
- `PRODUCER` - Can create and manage harvests
- `CONSUMER` - Can browse marketplace and make orders
- `INSPECTOR` - Can create quality inspections
- `DISTRIBUTOR` - Can manage shipments

## Quality Grades
- `A` - Grade A
- `B` - Grade B (default)
- `C` - Grade C

## Harvest Status
- `HARVESTED` (default)
- `PROCESSING`
- `CONVERTED`
- `ARCHIVED`

## Units
- `kg` (default)
- `ton`
- `lb`
- `bushel`
- `quintal`

## Token Expiry
- **Access Token:** 15 minutes
- **Refresh Token:** 7 days

Use the refresh endpoint when access token expires.

## Error Response Format
```json
{
  "success": false,
  "message": "Error description"
}
```

## Success Response Format
```json
{
  "success": true,
  "message": "Optional success message",
  "data": { }
}
```
