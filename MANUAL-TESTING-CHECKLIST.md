# 🧪 AgriChain Manual Testing Checklist
**Date**: March 3, 2026  
**Phase**: Phase 10 Frontend Polish - Manual UI Testing  
**Test Environment**: Local Development

---

## ✅ **Pre-Testing Setup**

- [x] Blockchain: Hardhat node running (port 8545)
- [x] Backend: Express server running (port 5000)
- [x] Frontend: React app running (port 3000)
- [x] Smart contracts deployed:
  - AgriChainProduct: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
  - AgriChainBatch: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
  - AgriChainSupplyChain: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`
- [x] Environment variables updated

---

## 🧑‍🌾 **Test User Accounts**

### Producer Account
- **Email**: `test.farmer@agrichain.com`
- **Password**: `Test123!`
- **Role**: PRODUCER

### Consumer Account (if exists)
- **Email**: `test.consumer@agrichain.com`
- **Password**: `Test123!`
- **Role**: CONSUMER

### Admin Account (if exists)
- **Email**: `test.admin@agrichain.com`
- **Password**: `Test123!`
- **Role**: ADMIN

---

## 📋 **TESTING SECTIONS**

## 1️⃣ **Authentication & Registration** (Producer)

### Registration Flow
- [ ] Navigate to `/register`
- [ ] Fill registration form with valid data
- [ ] Submit and verify success message
- [ ] Check redirect to login page
- [ ] **Edge Cases**:
  - [ ] Empty fields show validation errors
  - [ ] Invalid email format rejected
  - [ ] Weak passwords rejected
  - [ ] Password confirmation mismatch rejected
  - [ ] Duplicate email shows error

### Login Flow
- [ ] Navigate to `/login`
- [ ] Login with test.farmer@agrichain.com
- [ ] Verify redirect to `/app/dashboard`
- [ ] Check user info displayed in header
- [ ] **Edge Cases**:
  - [ ] Invalid credentials show error
  - [ ] Empty fields show validation
  - [ ] "Remember me" functionality works

### Logout Flow
- [ ] Click logout button
- [ ] Verify redirect to home page
- [ ] Verify cannot access protected routes
- [ ] Check token cleared from localStorage

---

## 2️⃣ **Dashboard** (Producer)

- [ ] Navigate to `/app/dashboard`
- [ ] Verify all 7 sidebar menu items visible:
  1. [ ] Dashboard
  2. [ ] My Products
  3. [ ] Harvest & Production
  4. [ ] Quality Control
  5. [ ] Shipments
  6. [ ] QR Generator
  7. [ ] Farm Analytics
- [ ] Check dashboard statistics cards display
- [ ] Verify recent activities list
- [ ] Check charts/graphs render correctly
- [ ] Test responsive design (resize browser)

---

## 3️⃣ **Product Management** (Producer)

### View Products List
- [ ] Navigate to `/app/products`
- [ ] Verify products table loads
- [ ] Check pagination works
- [ ] Test search functionality
- [ ] Test filter by product type
- [ ] Verify sort by columns works

### Create New Product
- [ ] Click "Add Product" button
- [ ] Fill all required fields:
  - [ ] Product name
  - [ ] Product type (dropdown)
  - [ ] Quantity
  - [ ] Unit
  - [ ] Price
  - [ ] Farm name
  - [ ] Description
  - [ ] Harvest selection
- [ ] Upload product images (test multiple)
- [ ] Submit form
- [ ] Verify success notification
- [ ] Check new product appears in list
- [ ] **Edge Cases**:
  - [ ] Required field validation
  - [ ] Negative quantity rejected
  - [ ] Invalid price format rejected
  - [ ] Image file size limit
  - [ ] Image format validation (only jpg/png)

### View Product Details
- [ ] Click on a product row
- [ ] Verify all product information displayed
- [ ] Check images gallery works
- [ ] Verify harvest information linked
- [ ] Check blockchain verification status
- [ ] Test QR code display

### Edit Product
- [ ] Click "Edit" button on product
- [ ] Modify product details
- [ ] Change product images
- [ ] Submit changes
- [ ] Verify updates reflected
- [ ] **Edge Cases**:
  - [ ] Cancel button discards changes
  - [ ] Validation still applies

### Delete Product
- [ ] Click "Delete" button on product
- [ ] Verify confirmation dialog appears
- [ ] Confirm deletion
- [ ] Check product removed from list
- [ ] Verify cannot delete product with active batches

---

## 4️⃣ **Harvest Management** (Producer)

### View Harvests
- [ ] Navigate to `/app/harvest`
- [ ] Verify harvests list loads
- [ ] Check harvest status badges display correctly
- [ ] Test filter by crop type
- [ ] Test filter by harvest date range
- [ ] Test search functionality

### Create New Harvest
- [ ] Click "Add Harvest" button
- [ ] Fill harvest form:
  - [ ] Crop type
  - [ ] Field name
  - [ ] Harvest date
  - [ ] Quantity harvested
  - [ ] Quality grade
  - [ ] Latitude/Longitude (geolocation)
  - [ ] Weather conditions
  - [ ] Notes
- [ ] Upload harvest images
- [ ] Submit form
- [ ] Verify success notification
- [ ] **Edge Cases**:
  - [ ] Future harvest date rejected
  - [ ] Invalid coordinates rejected
  - [ ] Required field validation

### View Harvest Details
- [ ] Click on harvest row
- [ ] Verify all harvest data displayed
- [ ] Check map location renders (if geolocation present)
- [ ] View linked products
- [ ] Check quality metrics

### Edit Harvest
- [ ] Click "Edit" on harvest
- [ ] Modify harvest details
- [ ] Submit changes
- [ ] Verify updates saved

---

## 5️⃣ **Batch Operations & Quality Control** (Producer)

### View Batches
- [ ] Navigate to `/app/quality-control`
- [ ] Verify batches list loads
- [ ] Check batch status displayed
- [ ] Test filter by status
- [ ] Test search by batch ID

### Create New Batch
- [ ] Click "Create Batch" button
- [ ] Select products to include
- [ ] Set batch details:
  - [ ] Batch ID (auto-generated or manual)
  - [ ] Quantity
  - [ ] Manufacturing date
  - [ ] Expiry date
  - [ ] Quality grade
  - [ ] Notes
- [ ] Submit batch
- [ ] Verify batch created
- [ ] Check blockchain registration
- [ ] **Edge Cases**:
  - [ ] Cannot create batch with 0 products
  - [ ] Expiry date must be after manufacturing date
  - [ ] Insufficient product quantity shows error

### Quality Inspection
- [ ] Select a batch
- [ ] Click "Inspect" button
- [ ] Fill inspection form:
  - [ ] Inspection type
  - [ ] Quality parameters
  - [ ] Pass/Fail status
  - [ ] Inspector notes
  - [ ] Upload inspection images
- [ ] Submit inspection
- [ ] Verify batch status updated
- [ ] Check inspection history

---

## 6️⃣ **Inspection Management** (Producer)

### View Inspections
- [ ] Navigate to inspection section
- [ ] Verify inspections list loads
- [ ] Check inspection status badges
- [ ] Test filter by inspection type
- [ ] Test filter by status (Passed/Failed)
- [ ] Test date range filter

### View Inspection Details
- [ ] Click on inspection
- [ ] Verify all inspection data displayed
- [ ] Check images gallery
- [ ] View linked batch/product
- [ ] Check inspector information

---

## 7️⃣ **Order Management** (Producer)

### View Orders
- [ ] Navigate to `/app/shipments`
- [ ] Verify orders list loads
- [ ] Check order status labels
- [ ] Test filter by order status
- [ ] Test search by order ID
- [ ] Sort by date

### View Order Details
- [ ] Click on order
- [ ] Verify order information:
  - [ ] Order ID
  - [ ] Customer details
  - [ ] Products list
  - [ ] Total amount
  - [ ] Order status
  - [ ] Payment status
  - [ ] Delivery address
- [ ] Check order timeline/history

### Update Order Status
- [ ] Click "Update Status" button
- [ ] Change order status (dropdown)
- [ ] Add status notes
- [ ] Submit update
- [ ] Verify status updated
- [ ] Check notification sent (if applicable)

---

## 8️⃣ **QR Code Generator** (Producer)

### Generate QR Code
- [ ] Navigate to `/app/qr-generator`
- [ ] Select product from list
- [ ] Click "Generate QR" button
- [ ] Verify QR code displays
- [ ] Check product info shown with QR
- [ ] Test "Download QR" button (PNG)
- [ ] Test "Print QR" button
- [ ] **Edge Cases**:
  - [ ] Cannot generate QR for products without blockchain registration

### Verify QR Code
- [ ] Use QR scanner app on phone
- [ ] Scan generated QR code
- [ ] Verify redirects to traceability page
- [ ] Check product data loads correctly

---

## 9️⃣ **QR Code Traceability** (Public/Consumer)

### Access Traceability Page
- [ ] Open traceability URL: `http://localhost:3000/trace/{productId}`
- [ ] **WITHOUT LOGIN** - Public access test
- [ ] Verify product information displays:
  - [ ] Product name
  - [ ] Product type
  - [ ] Farm name
  - [ ] Producer information
  - [ ] Harvest details
  - [ ] Quality grade
  - [ ] Blockchain verification status
  - [ ] Production date
  - [ ] Images gallery
- [ ] Check blockchain verification badge
- [ ] Test "View on Blockchain" link (if present)
- [ ] **Edge Cases**:
  - [ ] Invalid product ID shows "Product not found"
  - [ ] Page responsive on mobile devices

### Scan QR with Mobile
- [ ] Generate QR code from producer panel
- [ ] Download QR image
- [ ] Open on mobile device
- [ ] Scan QR with camera app
- [ ] Verify traceability page opens
- [ ] Check mobile responsive design

---

## 🔟 **Notifications** (Producer)

### Real-time Notifications
- [ ] Check notification bell icon in header
- [ ] Verify unread count badge displays
- [ ] Click notification bell
- [ ] Check notifications dropdown opens
- [ ] Verify recent notifications listed

### Notification Types to Test
- [ ] Order created notification
- [ ] Order status changed
- [ ] Inspection completed
- [ ] Batch registered
- [ ] Product approved/rejected
- [ ] Low stock alert
- [ ] Payment received

### Notification Actions
- [ ] Click on notification
- [ ] Verify redirect to relevant page
- [ ] Mark notification as read
- [ ] Check unread count decreases
- [ ] Test "Mark all as read" button
- [ ] Test notification settings (if available)

---

## 1️⃣1️⃣ **User Profile** (Producer)

### View Profile
- [ ] Navigate to `/app/profile`
- [ ] Verify user information displayed:
  - [ ] Name
  - [ ] Email
  - [ ] Phone
  - [ ] Role
  - [ ] Farm details
  - [ ] Organization
  - [ ] Profile picture

### Edit Profile
- [ ] Click "Edit Profile" button
- [ ] Update user details
- [ ] Change profile picture
- [ ] Submit changes
- [ ] Verify updates saved
- [ ] Check changes reflected in header

### Change Password
- [ ] Click "Change Password"
- [ ] Enter current password
- [ ] Enter new password
- [ ] Confirm new password
- [ ] Submit
- [ ] Verify password updated
- [ ] Test login with new password
- [ ] **Edge Cases**:
  - [ ] Wrong current password rejected
  - [ ] Password mismatch rejected
  - [ ] Weak password rejected

---

## 1️⃣2️⃣ **Farm Analytics** (Producer)

- [ ] Navigate to `/app/analytics`
- [ ] Verify analytics dashboard loads
- [ ] Check charts render correctly:
  - [ ] Harvest trends chart
  - [ ] Product performance chart
  - [ ] Revenue chart
  - [ ] Quality distribution
- [ ] Test date range filter
- [ ] Test export data button (if available)
- [ ] Verify data accuracy

---

## 1️⃣3️⃣ **Supply Chain Events** (Producer)

### View Events
- [ ] Navigate to supply chain events section
- [ ] Verify events timeline loads
- [ ] Check event types displayed correctly
- [ ] Test filter by event type
- [ ] Test search functionality

### Event Details
- [ ] Click on event
- [ ] Verify event information:
  - [ ] Event type
  - [ ] Timestamp
  - [ ] Actor (user)
  - [ ] Related product/batch
  - [ ] Blockchain transaction hash
  - [ ] Event metadata
- [ ] Test "View on Blockchain" link

---

## 🔒 **Security & Access Control**

### Role-Based Access
- [ ] Login as PRODUCER
- [ ] Verify only producer menu items visible
- [ ] Try accessing admin routes manually
- [ ] Verify 403 Forbidden or redirect
- [ ] Logout

### Session Management
- [ ] Login to application
- [ ] Close browser tab
- [ ] Reopen application
- [ ] Verify still logged in (if "Remember me" checked)
- [ ] Wait for token expiry (15 minutes)
- [ ] Verify automatic logout or refresh token flow

### CSRF Protection
- [ ] Check all forms have CSRF tokens (if implemented)
- [ ] Verify API calls include auth headers

---

## 🎨 **UI/UX Testing**

### Responsive Design
- [ ] Desktop (1920x1080) - Test all pages
- [ ] Laptop (1366x768) - Test all pages
- [ ] Tablet (768x1024) - Test all pages
- [ ] Mobile (375x667) - Test all pages
- [ ] Test sidebar collapse on mobile
- [ ] Verify tables scroll horizontally on small screens
- [ ] Check modals responsive

### Browser Compatibility
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (if available)
- [ ] Test all major features in each browser

### Loading States
- [ ] Verify loading spinners show during API calls
- [ ] Check skeleton loaders (if implemented)
- [ ] Test slow network conditions

### Error States
- [ ] Test with backend down
- [ ] Verify error messages display
- [ ] Check "Retry" buttons work
- [ ] Test 404 page for invalid routes

### Accessibility
- [ ] Tab navigation works across forms
- [ ] Forms show focus indicators
- [ ] Error messages associated with form fields
- [ ] Alt text on images
- [ ] Buttons have descriptive text

---

## 🔗 **Blockchain Integration**

### Product Registration
- [ ] Create new product
- [ ] Verify blockchain registration triggered
- [ ] Check blockchain verification badge appears
- [ ] View transaction hash
- [ ] Verify on blockchain explorer (if available)

### Batch Registration
- [ ] Create new batch
- [ ] Verify blockchain registration
- [ ] Check batch verification status
- [ ] Test QR code shows blockchain verified

### Supply Chain Event Recording
- [ ] Perform supply chain action (e.g., transfer ownership)
- [ ] Verify event recorded on blockchain
- [ ] Check event appears in timeline
- [ ] Verify transaction hash displayed

---

## ⚡ **Performance Testing**

### Page Load Times
- [ ] Dashboard loads < 2 seconds
- [ ] Products list loads < 3 seconds
- [ ] Product details loads < 1 second
- [ ] Search results < 1 second

### API Response Times
- [ ] Login API < 1 second
- [ ] Get products API < 2 seconds
- [ ] Create product API < 3 seconds
- [ ] Blockchain registration < 5 seconds

### Large Data Sets
- [ ] Test with 100+ products
- [ ] Verify pagination works
- [ ] Check filters still fast
- [ ] Search performance acceptable

---

## 🐛 **Bug Tracking**

### Bugs Found
| # | Severity | Page/Feature | Description | Status |
|---|----------|-------------|-------------|--------|
| 1 |  |  |  | ⏳ |
| 2 |  |  |  | ⏳ |
| 3 |  |  |  | ⏳ |

---

## 📊 **Test Summary**

**Total Test Cases**: ~150  
**Passed**: ___  
**Failed**: ___  
**Blocked**: ___  
**Pass Rate**: ___%  

---

## ✅ **Final Checklist**

- [ ] All critical features working
- [ ] No console errors in browser
- [ ] No network errors in Network tab
- [ ] All forms validate correctly
- [ ] All navigation links work
- [ ] Responsive design verified
- [ ] Cross-browser testing complete
- [ ] Security tests passed
- [ ] Performance acceptable
- [ ] Blockchain integration working

---

## 📝 **Notes & Observations**

```
(Add any general observations, suggestions, or areas for improvement)
```

---

**Tested By**: _____________  
**Date Completed**: _____________  
**Sign-off**: _____________
