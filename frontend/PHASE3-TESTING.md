# Phase 3: Product Scanner + Verification - Testing Guide

## Overview
Phase 3 enhances the consumer experience with product scanning and complete verification features. Consumers can scan product QR codes, view detailed traceability information, quality inspections, blockchain verification, and complete farm-to-table journey.

## Prerequisites
✅ Phase 1 (Product Marketplace) complete
✅ Phase 2 (Purchase History) complete
✅ Mock product data seeded with `seedMockData.ts`
✅ React app running on http://localhost:3000

---

## 🔍 Feature 1: QR Scanner

### 1.1 Access QR Scanner
1. **Navigate to QR Scanner:**
   - Click on sidebar: **"Product Scanner"**
   - Or directly visit: `/app/qr-scanner`

2. **Verify Page Elements:**
   - ✅ Header: "Product Traceability Scanner"
   - ✅ QR camera placeholder section
   - ✅ Manual product ID input field
   - ✅ Sample product ID buttons (Product 1, 2, 3)
   - ✅ "Back to Dashboard" button

### 1.2 Manual Product Lookup
1. **Enter Product ID:**
   - Type a product ID in the input field (e.g., "1", "2", or "3")
   - Click **"Lookup"** button or press **Enter**

2. **View Quality Report:**
   - ✅ Quality Traceability Report card appears
   - ✅ Product name, farm name, farmer name displayed
   - ✅ Harvest date shown
   - ✅ Current Quality Grade badge (A/B/C)
   - ✅ Quality trend indicator (improving/stable/declining)
   - ✅ Three metric cards:
     - Safety & Compliance (with score percentage)
     - Freshness & Quality (with score percentage)
     - Traceability (with score percentage)
   - ✅ "View Complete Journey" button
   - ✅ "Scan Another Product" button

### 1.3 Quick Sample Testing
1. **Click Sample Buttons:**
   - Click **"Product 1"**, **"Product 2"**, or **"Product 3"** buttons
   - Verify quality information loads instantly
   - Try different products to see varying quality grades

2. **Check Warnings:**
   - Some products may show quality warnings
   - Verify warning card displays in yellow/orange
   - Check "Recommended" vs "Check Warnings" badge

### 1.4 Navigation Tests
1. **View Complete Journey:**
   - Click **"View Complete Journey"** button
   - Should navigate to `/trace/{productId}`
   - Product traceability page should open

2. **Reset Scanner:**
   - Click **"Scan Another Product"**
   - Quality report should clear
   - Input field should be ready for new scan

---

## ✅ Feature 2: Product Verification Page

### 2.1 Access Verification
1. **From QR Scanner:**
   - After scanning/looking up a product
   - Click **"View Complete Journey"**

2. **From URL:**
   - Directly navigate to `/trace/{productId}` (e.g., `/trace/1`)

3. **From Marketplace:**
   - Go to marketplace (`/app/marketplace`)
   - Click on any product card
   - Click **"View Verification"** or similar button (if added)

### 2.2 Verify Page Structure
1. **Header Section:**
   - ✅ "Product Verification" title with check icon
   - ✅ Breadcrumb or subtitle
   - ✅ "Back to Scanner" button
   - ✅ "View in Marketplace" button

2. **Product Quick Info Card:**
   - ✅ Product image (thumbnail)
   - ✅ Product name and description
   - ✅ Farm name with location icon
   - ✅ Farmer name with person icon
   - ✅ "Organic" badge (if applicable)
   - ✅ Price per unit
   - ✅ Available quantity

### 2.3 Product Story Tab
1. **Switch to "Product Story" tab** (default active)

2. **Verify Farm Origin Card:**
   - ✅ Farm name
   - ✅ Farmer name
   - ✅ Farming method badge (Organic/Conventional)
   - ✅ Harvest date
   - ✅ GPS coordinates (lat/long)
   - ✅ Certifications badges (if any)

3. **Verify Harvest Details Card:**
   - ✅ Crop type (capitalized)
   - ✅ Quality grade badge (A/B/C)
   - ✅ Field location and plot name
   - ✅ Harvest quantity with unit
   - ✅ Notes section (if available)

4. **Verify Quality Inspections Card:**
   - ✅ Number of inspections badge
   - ✅ Each inspection shows:
     - Status badge (Approved/Pending/Rejected)
     - Inspection date/time
     - Appearance score
     - Freshness score
     - Overall grade
     - Organic certified indicator
     - Inspector notes (if any)

5. **Verify Blockchain Verification Card:**
   - ✅ Product QR code displayed
   - ✅ Blockchain hash (if available)
   - ✅ Verification status message
   - ✅ Green success alert if verified

6. **Verify Product Journey Timeline:**
   - ✅ Harvested event (green badge with flower icon)
   - ✅ Quality Inspected event (yellow badge with clipboard icon)
   - ✅ Packaged event (blue badge with box icon)
   - ✅ Available in Marketplace event (info badge with shop icon)
   - ✅ Connecting line between events
   - ✅ Dates and descriptions for each stage

### 2.4 Product Details Tab
1. **Switch to "Product Details" tab**

2. **Verify Product Information:**
   - ✅ Category (vegetables/fruits/grains)
   - ✅ Product ID (monospace font)
   - ✅ QR Code (monospace font)
   - ✅ Unit price
   - ✅ Available quantity

3. **Verify Origin Details:**
   - ✅ Farm name
   - ✅ Farmer name
   - ✅ Harvest date (formatted)
   - ✅ Farming method
   - ✅ Coordinates (if available)

### 2.5 Nutrition & Health Tab
1. **Switch to "Nutrition & Health" tab**

2. **If nutritional info exists:**
   - ✅ Calories (kcal)
   - ✅ Protein (grams)
   - ✅ Carbohydrates (grams)
   - ✅ Fat (grams)
   - ✅ Fiber (grams)
   - ✅ Dietary preferences badges (vegan, gluten-free, etc.)

3. **If no nutritional info:**
   - ✅ Info alert: "Nutritional information not available"

---

## 🧪 Feature 3: Product Story Component

### 3.1 Visual Tests
1. **Timeline Design:**
   - ✅ Vertical timeline with connecting line
   - ✅ Circular badges with icons
   - ✅ Color-coded stages (green, yellow, blue, info)
   - ✅ Hover effects on timeline items

2. **Cards Layout:**
   - ✅ Cards have proper shadows
   - ✅ Card headers have background colors
   - ✅ Icons next to headers
   - ✅ Responsive grid layout

3. **Badges and Icons:**
   - ✅ Quality grade badges (A=green, B=blue, C=yellow)
   - ✅ Organic badge (green with leaf icon)
   - ✅ Certification badges (blue with check icon)
   - ✅ Status badges in inspections

### 3.2 Data Accuracy
1. **Cross-verify information:**
   - Compare scanner quality report with verification page
   - Check harvest details match between tabs
   - Verify dates are consistent across all sections
   - Confirm farming method is same everywhere

---

## 🔗 Feature 4: Navigation Flow

### 4.1 Complete User Journey
**Test the full consumer flow:**

1. **Browse → Scan → Verify → Purchase:**
   ```
   Marketplace → Product Detail → QR Scanner → Verification Page → Back to Marketplace → Add to Cart
   ```

2. **Verify all links work:**
   - ✅ Scanner "View Complete Journey" → Verification page
   - ✅ Verification "Back to Scanner" → Scanner page
   - ✅ Verification "View in Marketplace" → Product detail/marketplace
   - ✅ Sidebar "Product Scanner" → Scanner page

### 4.2 URL Parameter Tests
1. **Test with different product IDs:**
   - `/trace/1` - Product 1
   - `/trace/2` - Product 2
   - `/trace/3` - Product 3
   - `/trace/invalid` - Should show error

2. **Test QR Scanner with URL params:**
   - `/app/qr-scanner?product=1` - Auto-loads Product 1
   - `/app/qr-scanner?product=2` - Auto-loads Product 2

---

## ⚠️ Error Handling Tests

### 5.1 Invalid Product ID
1. **Enter non-existent ID:**
   - Type "invalid_id" in scanner
   - Click Lookup
   - ✅ Error toast: "Product not found"
   - ✅ No quality report displayed

2. **Navigate to invalid verification:**
   - Go to `/trace/nonexistent`
   - ✅ Red error alert displayed
   - ✅ "Verification Failed" message
   - ✅ "Browse Products" button available
   - ✅ "Scan Another Product" button available

### 5.2 Empty Input
1. **Leave input empty:**
   - Clear input field
   - Click Lookup
   - ✅ Error toast: "Please enter a valid product ID"

### 5.3 No Products Available
1. **Clear localStorage:**
   - Open browser DevTools (F12)
   - Go to Application tab → Local Storage
   - Clear `agrichain_products` key
   - Refresh scanner page
   - ✅ Error message about no products

---

## 📱 Responsive Design Tests

### 6.1 Desktop (1920x1080)
- ✅ Scanner card centered with max-width
- ✅ Verification page uses full width
- ✅ Timeline items show side-by-side content
- ✅ 3-column metrics layout
- ✅ Tab navigation clean

### 6.2 Tablet (768x1024)
- ✅ Scanner maintains good proportions
- ✅ Verification switches to 2-column layout
- ✅ Timeline remains readable
- ✅ Tabs still horizontal

### 6.3 Mobile (375x667)
- ✅ Scanner input and button stack properly
- ✅ Verification product info stacks vertically
- ✅ Timeline events show full width
- ✅ Metrics cards stack one per row
- ✅ Tabs might scroll horizontally

---

## 🎨 Visual Quality Checks

### 7.1 Typography
- ✅ Headers use correct font weights (fw-bold)
- ✅ Small text is readable (text-muted)
- ✅ Monospace for IDs and hashes
- ✅ Consistent sizing across sections

### 7.2 Color Scheme
- ✅ Primary blue for main actions
- ✅ Success green for organic/verified
- ✅ Warning yellow for cautions
- ✅ Danger red for issues
- ✅ Info blue for blockchain/tracking

### 7.3 Spacing & Alignment
- ✅ Consistent padding in cards (15-20px)
- ✅ Margins between sections (mb-3, mb-4)
- ✅ Icons aligned with text
- ✅ Badges have proper spacing

---

## 🚀 Performance Tests

### 8.1 Loading Speed
- ✅ Scanner page loads instantly
- ✅ Product lookup < 100ms
- ✅ Verification page renders without flicker
- ✅ Tab switching is instant
- ✅ No layout shifts

### 8.2 State Management
1. **Scan product → Navigate away → Return:**
   - Scanner should be reset
   - Previous scan cleared

2. **Verification → Back → Forward:**
   - Browser history works correctly
   - Data loads fresh

---

## 📋 Checklist Summary

### Phase 3 Complete When:
- [ ] ✅ QR Scanner page functional with manual input
- [ ] ✅ Quality report displays all metrics correctly
- [ ] ✅ Product verification page with 3 tabs working
- [ ] ✅ Product story shows complete farm-to-table journey
- [ ] ✅ Quality inspections display with all metrics
- [ ] ✅ Blockchain verification section shown
- [ ] ✅ Visual timeline renders properly
- [ ] ✅ All navigation links functional
- [ ] ✅ Error handling works for invalid products
- [ ] ✅ Responsive design on all screen sizes
- [ ] ✅ Color coding and badges display correctly
- [ ] ✅ URL parameters work for direct access

---

## 🐛 Known Limitations

### Current Phase:
1. **Camera QR scanning not implemented** - Coming in future phase
2. **Mock data only** - Real backend integration pending
3. **Limited product samples** - Only 3 test products available
4. **Quality metrics are simulated** - Based on mock harvest data
5. **GPS coordinates are static** - Real farm locations pending

### Next Phase:
These will be addressed in Phase 4 (Shopping Cart & Checkout) and future phases.

---

## 💡 Tips for Testing

1. **Use Browser DevTools:**
   - Console for errors
   - Network tab for requests (none yet)
   - Application → Local Storage to inspect data

2. **Test Multiple Products:**
   - Each product may have different quality grades
   - Different certification levels
   - Varying numbers of inspections

3. **Test Edge Cases:**
   - Very long product names
   - Products without images
   - Products without nutritional info
   - Products without certifications

4. **Verify Data Consistency:**
   - Same product across scanner and verification
   - Quality grades match across pages
   - Dates format consistently

---

## 📞 Reporting Issues

When testing, note:
1. **What you did** (steps to reproduce)
2. **What happened** (actual behavior)
3. **What should happen** (expected behavior)
4. **Screenshots** (if visual issue)
5. **Browser** (Chrome, Firefox, etc.)
6. **Console errors** (if any)

---

**Phase 3 Status:** ✅ Ready for Testing
**Next Phase:** Phase 4 - Shopping Cart & Checkout Flow
