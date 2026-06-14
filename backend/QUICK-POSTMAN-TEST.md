# Quick Postman Test - Phase 7

## Problem: "Invalid or expired access token"
**Solution:** You need to login first to get a fresh token!

---

## STEP-BY-STEP TEST (5 minutes)

### ✅ STEP 1: Login (MUST DO FIRST!)

**Request:** 
```
POST http://localhost:5000/api/auth/login
```

**Headers:**
```
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "email": "testproducer@agrichain.com",
  "password": "Test@123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "60895ffd-a72c-44ad-b2d9-fcad08a5a067",
      "email": "testproducer@agrichain.com",
      ...
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2MDg5NWZm...",
    "refreshToken": "..."
  }
}
```

**ACTION:** Copy the entire `accessToken` value (the long string starting with "eyJ...")

---

### ✅ STEP 2: Create HARVEST Event

**Request:**
```
POST http://localhost:5000/api/events
```

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  (PASTE YOUR TOKEN HERE!)
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "productId": "1c6c85b4-945b-4112-a3ec-5c7aed0e68cc",
  "eventType": "HARVEST",
  "eventDate": "2024-01-15T08:30:00Z",
  "location": "Green Valley Farm",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "description": "Tomatoes harvested"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Supply chain event created successfully",
  "data": {
    "id": "some-uuid-here",
    "productId": "1c6c85b4-945b-4112-a3ec-5c7aed0e68cc",
    "eventType": "HARVEST",
    "status": "PENDING",
    ...
  }
}
```

---

### ✅ STEP 3: List Events

**Request:**
```
GET http://localhost:5000/api/events
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected:** Returns array of events

---

### ✅ STEP 4: Get Product Timeline

**Request:**
```
GET http://localhost:5000/api/products/1c6c85b4-945b-4112-a3ec-5c7aed0e68cc/timeline
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected:** Returns product with events timeline

---

## Common Mistakes:

❌ **Mistake 1:** Not including "Bearer " before token
```
Wrong: Authorization: eyJhbGci...
Right: Authorization: Bearer eyJhbGci...
```

❌ **Mistake 2:** Using old/expired token
- Token expires after some time
- Solution: Login again to get fresh token

❌ **Mistake 3:** Forgetting Content-Type header
```
Must have: Content-Type: application/json
```

❌ **Mistake 4:** Wrong product ID
- Use: `1c6c85b4-945b-4112-a3ec-5c7aed0e68cc`
- This product exists in your database

---

## Testing in Postman Environment Variables (Easier Way!)

1. **Create Environment** (top right corner) → Name it "AgriChain Dev"

2. **Add Variables:**
   - `baseUrl` = `http://localhost:5000`
   - `token` = (leave empty - will set after login)
   - `productId` = `1c6c85b4-945b-4112-a3ec-5c7aed0e68cc`

3. **After Login:** In the response, go to "Tests" tab and add:
```javascript
pm.environment.set("token", pm.response.json().data.accessToken);
```

4. **In Other Requests:** Use:
   - URL: `{{baseUrl}}/api/events`
   - Authorization: `Bearer {{token}}`
   - Body: `"productId": "{{productId}}"`

---

## If Still Not Working:

**Check Server Status:**
- Server console should show: "✅ Database connected successfully"
- No errors in red

**Check Postman Settings:**
- Turn OFF "SSL certificate verification" (Settings → General)
- Set Request timeout to 30 seconds

**Check Request Format:**
- Body type must be "raw" + "JSON" (dropdown on right)
- All curly braces and quotes correct

**Test Simple Endpoint First:**
```
GET http://localhost:5000/api/auth/profile
(with Authorization header)
```
