# Phase 9: Notifications & Messaging System - Testing Guide

## Overview
This guide covers testing the real-time notification system including WebSocket connections, email notifications, and REST API endpoints.

## Prerequisites
- Backend server running on `http://localhost:5000`
- Valid user account (PRODUCER or CONSUMER role)
- Access token from authentication
- Postman or similar API testing tool
- WebSocket client for real-time testing (optional)

## Environment Variables Required

Add these to your `.env` file for full functionality:

```env
# Email Configuration (for email notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@agrichain.com

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

## Test Scenarios

### 1. REST API Endpoints Testing

#### A. Get Notifications
```bash
GET /api/notifications?page=1&limit=10&type=ORDER_CREATED&isRead=false
Authorization: Bearer {accessToken}
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `type` (optional): Filter by notification type
- `isRead` (optional): Filter by read status (true/false)

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "userId": "uuid",
        "type": "ORDER_CREATED",
        "title": "Order Placed Successfully",
        "message": "Your order ORD-20260114-0001 has been placed successfully",
        "data": {
          "orderId": "uuid",
          "orderNumber": "ORD-20260114-0001"
        },
        "isRead": false,
        "readAt": null,
        "createdAt": "2026-01-14T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

#### B. Get Unread Count
```bash
GET /api/notifications/unread
Authorization: Bearer {accessToken}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

#### C. Mark Notification as Read
```bash
PUT /api/notifications/{notificationId}/read
Authorization: Bearer {accessToken}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "isRead": true,
    "readAt": "2026-01-14T10:35:00.000Z"
  }
}
```

#### D. Mark All as Read
```bash
PUT /api/notifications/read-all
Authorization: Bearer {accessToken}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "updated": 5
  }
}
```

#### E. Delete Notification
```bash
DELETE /api/notifications/{notificationId}
Authorization: Bearer {accessToken}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

#### F. Get Notification Preferences
```bash
GET /api/notifications/preferences
Authorization: Bearer {accessToken}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "orderCreatedEmail": true,
    "orderConfirmedEmail": true,
    "orderShippedEmail": true,
    "orderDeliveredEmail": true,
    "orderCancelledEmail": false,
    "inspectionCompletedEmail": true,
    "inspectionFailedEmail": true,
    "paymentReceivedEmail": true,
    "batchCreatedEmail": false,
    "harvestReadyEmail": true,
    "createdAt": "2026-01-14T10:00:00.000Z",
    "updatedAt": "2026-01-14T10:00:00.000Z"
  }
}
```

#### G. Update Notification Preferences
```bash
PUT /api/notifications/preferences
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "orderCreatedEmail": true,
  "orderConfirmedEmail": true,
  "orderShippedEmail": false,
  "inspectionCompletedEmail": true
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "orderCreatedEmail": true,
    "orderShippedEmail": false,
    ...
  }
}
```

### 2. WebSocket Real-Time Testing

#### A. Connect to WebSocket Server

**Using JavaScript (Browser Console or Node.js):**
```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-access-token-here'
  }
});

// Listen for connection
socket.on('connect', () => {
  console.log('Connected to notification server');
});

// Listen for new notifications
socket.on('notification:new', (notification) => {
  console.log('New notification received:', notification);
});

// Listen for authentication errors
socket.on('connect_error', (error) => {
  console.error('Connection error:', error.message);
});

// Listen for disconnection
socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

#### B. Expected WebSocket Events

**Event: `notification:new`**
Triggered when a new notification is created for the user.

```json
{
  "id": "uuid",
  "type": "ORDER_CREATED",
  "title": "Order Placed Successfully",
  "message": "Your order ORD-20260114-0001 has been placed successfully",
  "data": {
    "orderId": "uuid",
    "orderNumber": "ORD-20260114-0001"
  },
  "createdAt": "2026-01-14T10:30:00.000Z"
}
```

### 3. Integration Testing (Trigger Real Notifications)

#### A. Order Created Notification
```bash
POST /api/orders
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "customerId": "user-uuid",
  "items": [
    {
      "productId": "product-uuid",
      "quantity": 10,
      "unit": "kg"
    }
  ],
  "deliveryAddressId": "address-uuid",
  "paymentMethod": "COD",
  "estimatedDeliveryDays": 3
}
```

**Expected Notification:**
- Type: `ORDER_CREATED`
- Title: "Order Placed Successfully"
- Email: Sent if `orderCreatedEmail` preference is enabled

#### B. Order Confirmed Notification
```bash
POST /api/orders/{orderId}/tracking
Authorization: Bearer {sellerToken}
Content-Type: application/json

{
  "status": "CONFIRMED",
  "location": "Warehouse",
  "notes": "Order confirmed and being prepared"
}
```

**Expected Notification:**
- Type: `ORDER_CONFIRMED`
- Title: "Order Confirmed"
- Email: Sent if `orderConfirmedEmail` preference is enabled

#### C. Order Shipped Notification
```bash
POST /api/orders/{orderId}/tracking
Authorization: Bearer {sellerToken}
Content-Type: application/json

{
  "status": "SHIPPED",
  "location": "Distribution Center",
  "notes": "Order shipped with tracking number"
}
```

**Expected Notification:**
- Type: `ORDER_SHIPPED`
- Title: "Order Shipped"
- Email: Sent with tracking number

#### D. Order Delivered Notification
```bash
POST /api/orders/{orderId}/tracking
Authorization: Bearer {sellerToken}
Content-Type: application/json

{
  "status": "DELIVERED",
  "location": "Customer Address",
  "notes": "Order delivered successfully"
}
```

**Expected Notification:**
- Type: `ORDER_DELIVERED`
- Title: "Order Delivered"
- Email: Sent with delivery confirmation

#### E. Inspection Completed Notification
```bash
PUT /api/inspections/{inspectionId}/complete
Authorization: Bearer {inspectorToken}
Content-Type: application/json

{
  "appearanceScore": 4.5,
  "freshnessScore": 4.0,
  "sizeScore": 4.2,
  "colorScore": 4.8,
  "textureScore": 4.3,
  "aromaScore": 4.6,
  "notes": "Excellent quality produce"
}
```

**Expected Notification:**
- Type: `INSPECTION_COMPLETED`
- Title: "Quality Inspection Completed"
- Recipient: Product/Harvest owner (farmer)
- Email: Sent with inspection scores and grade

#### F. Inspection Failed Notification
```bash
POST /api/inspections/{inspectionId}/fail
Authorization: Bearer {inspectorToken}
Content-Type: application/json

{
  "reason": "Product did not meet quality standards"
}
```

**Expected Notification:**
- Type: `INSPECTION_FAILED`
- Title: "Quality Inspection Failed"
- Recipient: Product/Harvest owner (farmer)
- Email: Sent with failure reason

### 4. Automated Testing Script

Run the PowerShell testing script:

```powershell
.\test-phase9-notifications.ps1
```

This script tests:
- ✅ User authentication
- ✅ Get all notifications with pagination
- ✅ Get unread count
- ✅ Get notification preferences
- ✅ Update notification preferences
- ✅ Filter notifications by type
- ✅ Filter unread notifications
- ✅ Mark notification as read
- ✅ Mark all as read
- ✅ Delete notification

### 5. Email Testing

To test email notifications:

1. **Configure SMTP credentials** in `.env`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

2. **For Gmail users**, generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"

3. **Trigger an order or inspection** and check the recipient's email inbox

4. **Verify email content**:
   - AgriChain branding with green theme
   - Responsive HTML layout
   - Order/inspection details included
   - Call-to-action button (View Order/View Inspection)

### 6. Notification Types Reference

| Type | Trigger | Recipient | Email Support |
|------|---------|-----------|---------------|
| ORDER_CREATED | Order placed | Customer | ✅ |
| ORDER_CONFIRMED | Seller confirms | Customer | ✅ |
| ORDER_SHIPPED | Order shipped | Customer | ✅ |
| ORDER_DELIVERED | Order delivered | Customer | ✅ |
| ORDER_CANCELLED | Order cancelled | Customer | ✅ |
| INSPECTION_COMPLETED | Inspection passed | Owner (Farmer) | ✅ |
| INSPECTION_FAILED | Inspection failed | Owner (Farmer) | ✅ |
| PAYMENT_RECEIVED | Payment confirmed | Seller | ✅ |
| BATCH_CREATED | Batch created | Creator | ✅ |
| HARVEST_READY | Harvest ready | Farmer | ✅ |

## Test Results Checklist

- [ ] All 7 notification API endpoints working
- [ ] Pagination and filtering working correctly
- [ ] Notification preferences can be updated
- [ ] WebSocket connection established with JWT auth
- [ ] Real-time notifications received via WebSocket
- [ ] Notifications triggered by order events
- [ ] Notifications triggered by inspection events
- [ ] Email notifications sent (if SMTP configured)
- [ ] Email templates display correctly
- [ ] Unread count updates correctly
- [ ] Mark as read functionality working
- [ ] Delete notification working

## Common Issues & Solutions

### Issue 1: WebSocket Connection Failed
**Solution:** Verify JWT token is valid and not expired. Check CORS settings.

### Issue 2: Email Not Sent
**Solution:** 
- Verify SMTP credentials in `.env`
- Check user's notification preferences
- Review server logs for email errors

### Issue 3: Notification Not Created
**Solution:**
- Check if the triggering event (order, inspection) was successful
- Review server logs for notification creation errors
- Verify database connection

### Issue 4: 401 Unauthorized
**Solution:** 
- Ensure access token is included in Authorization header
- Token may be expired - login again to get new token

## Production Deployment Notes

Before deploying to production:

1. **Configure production SMTP server**
2. **Set up proper CORS origins** for production frontend
3. **Enable SSL/TLS for WebSocket** connections
4. **Set up monitoring** for notification delivery rates
5. **Configure rate limiting** to prevent notification spam
6. **Set up email queue** for high-volume scenarios (e.g., Bull + Redis)

## Success Criteria

✅ Phase 9 is complete when:
- All API endpoints return correct responses
- WebSocket real-time notifications work
- Email notifications sent based on preferences
- Integration tests pass with real orders/inspections
- Documentation complete and accurate
- Postman collection updated with all endpoints
