# Phase 10 Complete Testing Script
# Date: March 4, 2026
# Tests: Authentication, Products, Harvests, Batches, QR, Orders

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🧪 AGRICHAIN PHASE 10 COMPLETE TESTING" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:5000"
$frontendUrl = "http://localhost:3000"
$testResults = @()

# Color functions
function Write-Success { param($msg) Write-Host "✅ $msg" -ForegroundColor Green }
function Write-Failure { param($msg) Write-Host "❌ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ️  $msg" -ForegroundColor Cyan }
function Write-Test { param($msg) Write-Host "🔍 $msg" -ForegroundColor Yellow }

# Test tracking
function Add-TestResult {
    param($name, $status, $details = "")
    $script:testResults += [PSCustomObject]@{
        Test = $name
        Status = $status
        Details = $details
    }
}

Write-Info "Testing Environment: LOCAL DEVELOPMENT"
Write-Info "Backend: $baseUrl"
Write-Info "Frontend: $frontendUrl"
Write-Host ""

# ==========================================
# 1. AUTHENTICATION TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "1️⃣  AUTHENTICATION TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 1.1: Health Check
Write-Test "Test 1.1: Backend Health Check"
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    if ($health.status -eq "ok") {
        Write-Success "Backend is healthy"
        Add-TestResult "Health Check" "PASS"
    }
} catch {
    Write-Failure "Backend health check failed: $($_.Exception.Message)"
    Add-TestResult "Health Check" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 1.2: Login - Producer
Write-Test "Test 1.2: Login as Producer"
try {
    $loginBody = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if ($loginResponse.success -and $loginResponse.data.tokens.accessToken) {
        $global:token = $loginResponse.data.tokens.accessToken
        $global:userId = $loginResponse.data.user.id
        $global:userRole = $loginResponse.data.user.role
        
        Write-Success "Login successful"
        Write-Info "   User ID: $global:userId"
        Write-Info "   Role: $global:userRole"
        Write-Info "   Token: $($global:token.Substring(0, 20))..."
        Add-TestResult "Producer Login" "PASS"
    } else {
        Write-Failure "Login failed: Invalid response"
        Add-TestResult "Producer Login" "FAIL" "Invalid response structure"
    }
} catch {
    Write-Failure "Login failed: $($_.Exception.Message)"
    Add-TestResult "Producer Login" "FAIL" $_.Exception.Message
    Write-Host ""
    Write-Host "⚠️  Cannot continue without authentication. Exiting..." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Set headers with auth token
$headers = @{
    "Authorization" = "Bearer $global:token"
    "Content-Type" = "application/json"
}

# Test 1.3: Get Current User Profile
Write-Test "Test 1.3: Get Current User Profile"
try {
    $profile = Invoke-RestMethod -Uri "$baseUrl/api/users/me" -Method GET -Headers $headers
    if ($profile.success) {
        Write-Success "Profile retrieved successfully"
        Write-Info "   Name: $($profile.data.firstName) $($profile.data.lastName)"
        Write-Info "   Email: $($profile.data.email)"
        Add-TestResult "Get User Profile" "PASS"
    }
} catch {
    Write-Failure "Get profile failed: $($_.Exception.Message)"
    Add-TestResult "Get User Profile" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# 2. HARVEST MANAGEMENT TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "2️⃣  HARVEST MANAGEMENT TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 2.1: Get All Harvests
Write-Test "Test 2.1: Get All Harvests"
try {
    $harvests = Invoke-RestMethod -Uri "$baseUrl/api/harvests" -Method GET -Headers $headers
    if ($harvests.success) {
        $harvestCount = $harvests.data.items.Count
        Write-Success "Retrieved $harvestCount harvests"
        
        if ($harvestCount -gt 0) {
            $global:testHarvestId = $harvests.data.items[0].id
            Write-Info "   Using harvest ID: $global:testHarvestId"
        }
        Add-TestResult "Get Harvests" "PASS" "$harvestCount harvests"
    }
} catch {
    Write-Failure "Get harvests failed: $($_.Exception.Message)"
    Add-TestResult "Get Harvests" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 2.2: Create New Harvest
Write-Test "Test 2.2: Create New Harvest"
try {
    $harvestData = @{
        cropType = "WHEAT"
        fieldName = "Test Field $(Get-Date -Format 'HHmmss')"
        harvestDate = (Get-Date).ToString("yyyy-MM-dd")
        quantityHarvested = 1500
        unit = "kg"
        qualityGrade = "A"
        latitude = 19.0760
        longitude = 72.8777
        weatherConditions = "Sunny, 28°C"
        notes = "Test harvest for Phase 10"
    } | ConvertTo-Json

    $newHarvest = Invoke-RestMethod -Uri "$baseUrl/api/harvests" -Method POST -Headers $headers -Body $harvestData
    
    if ($newHarvest.success) {
        $global:newHarvestId = $newHarvest.data.id
        Write-Success "Harvest created successfully"
        Write-Info "   Harvest ID: $global:newHarvestId"
        Write-Info "   Crop: $($newHarvest.data.cropType)"
        Write-Info "   Quantity: $($newHarvest.data.quantityHarvested) $($newHarvest.data.unit)"
        Add-TestResult "Create Harvest" "PASS"
    }
} catch {
    Write-Failure "Create harvest failed: $($_.Exception.Message)"
    Add-TestResult "Create Harvest" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# 3. PRODUCT MANAGEMENT TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "3️⃣  PRODUCT MANAGEMENT TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 3.1: Get All Products
Write-Test "Test 3.1: Get All Products"
try {
    $products = Invoke-RestMethod -Uri "$baseUrl/api/products" -Method GET -Headers $headers
    if ($products.success) {
        $productCount = $products.data.items.Count
        Write-Success "Retrieved $productCount products"
        
        if ($productCount -gt 0) {
            $global:testProductId = $products.data.items[0].id
            Write-Info "   Using product ID: $global:testProductId"
        }
        Add-TestResult "Get Products" "PASS" "$productCount products"
    }
} catch {
    Write-Failure "Get products failed: $($_.Exception.Message)"
    Add-TestResult "Get Products" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 3.2: Create New Product
Write-Test "Test 3.2: Create New Product"
try {
    $harvestId = if ($global:newHarvestId) { $global:newHarvestId } else { $global:testHarvestId }
    
    $productData = @{
        name = "Test Wheat Flour $(Get-Date -Format 'HHmmss')"
        productType = "GRAINS"
        quantity = 500
        unit = "kg"
        price = 45.50
        farmName = "Green Valley Farm"
        description = "Premium quality wheat flour - Phase 10 test"
        harvestId = $harvestId
    } | ConvertTo-Json

    $newProduct = Invoke-RestMethod -Uri "$baseUrl/api/products" -Method POST -Headers $headers -Body $productData
    
    if ($newProduct.success) {
        $global:newProductId = $newProduct.data.id
        Write-Success "Product created successfully"
        Write-Info "   Product ID: $global:newProductId"
        Write-Info "   Name: $($newProduct.data.name)"
        Write-Info "   Type: $($newProduct.data.productType)"
        Write-Info "   Price: ₹$($newProduct.data.price)"
        Add-TestResult "Create Product" "PASS"
    }
} catch {
    Write-Failure "Create product failed: $($_.Exception.Message)"
    Add-TestResult "Create Product" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 3.3: Get Product by ID
Write-Test "Test 3.3: Get Product by ID"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $product = Invoke-RestMethod -Uri "$baseUrl/api/products/$productId" -Method GET -Headers $headers
    
    if ($product.success) {
        Write-Success "Product details retrieved"
        Write-Info "   Product: $($product.data.name)"
        Write-Info "   Blockchain Verified: $($product.data.isBlockchainVerified)"
        Add-TestResult "Get Product by ID" "PASS"
    }
} catch {
    Write-Failure "Get product by ID failed: $($_.Exception.Message)"
    Add-TestResult "Get Product by ID" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 3.4: Public Product Endpoint (No Auth)
Write-Test "Test 3.4: Public Product Endpoint (No Auth)"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $publicProduct = Invoke-RestMethod -Uri "$baseUrl/api/products/$productId/public" -Method GET
    
    if ($publicProduct.success) {
        Write-Success "Public product endpoint working"
        Write-Info "   ✓ No authentication required"
        Write-Info "   ✓ Product data accessible"
        Add-TestResult "Public Product Access" "PASS"
    }
} catch {
    Write-Failure "Public product endpoint failed: $($_.Exception.Message)"
    Add-TestResult "Public Product Access" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# 4. BLOCKCHAIN INTEGRATION TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "4️⃣  BLOCKCHAIN INTEGRATION TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 4.1: Register Product on Blockchain
Write-Test "Test 4.1: Register Product on Blockchain"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $blockchainReg = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/register/product/$productId" -Method POST -Headers $headers
    
    if ($blockchainReg.success) {
        Write-Success "Product registered on blockchain"
        Write-Info "   Transaction Hash: $($blockchainReg.data.transactionHash)"
        Write-Info "   Block Number: $($blockchainReg.data.blockNumber)"
        $global:txHash = $blockchainReg.data.transactionHash
        Add-TestResult "Blockchain Registration" "PASS"
    }
} catch {
    Write-Failure "Blockchain registration failed: $($_.Exception.Message)"
    Add-TestResult "Blockchain Registration" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 4.2: Verify Product on Blockchain
Write-Test "Test 4.2: Verify Product on Blockchain"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $verification = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/verify/product/$productId" -Method GET
    
    if ($verification.success -and $verification.data.isVerified) {
        Write-Success "Product verified on blockchain"
        Write-Info "   Verified: $($verification.data.isVerified)"
        Write-Info "   Owner: $($verification.data.owner.substring(0, 10))..."
        Add-TestResult "Blockchain Verification" "PASS"
    } else {
        Write-Failure "Product not verified on blockchain"
        Add-TestResult "Blockchain Verification" "FAIL" "Not verified"
    }
} catch {
    Write-Failure "Blockchain verification failed: $($_.Exception.Message)"
    Add-TestResult "Blockchain Verification" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 4.3: Generate QR Code
Write-Test "Test 4.3: Generate QR Code"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $qrCode = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/qr/product/$productId" -Method GET
    
    if ($qrCode.success) {
        Write-Success "QR code generated"
        Write-Info "   QR Data Length: $($qrCode.data.qrCode.Length) characters"
        Write-Info "   Traceability URL: $frontendUrl/trace/$productId"
        $global:qrTraceUrl = "$frontendUrl/trace/$productId"
        Add-TestResult "QR Code Generation" "PASS"
    }
} catch {
    Write-Failure "QR code generation failed: $($_.Exception.Message)"
    Add-TestResult "QR Code Generation" "FAIL" $_.Exception.Message
}
Write-Host ""

# Test 4.4: Get Product Info via QR Endpoint
Write-Test "Test 4.4: Get Product Info via QR Endpoint"
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $qrInfo = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/qr/info/$productId" -Method GET
    
    if ($qrInfo.success) {
        Write-Success "QR info retrieved"
        Write-Info "   Product: $($qrInfo.data.product.name)"
        Write-Info "   Blockchain: $($qrInfo.data.blockchainData.isVerified)"
        Add-TestResult "QR Info Retrieval" "PASS"
    }
} catch {
    Write-Failure "QR info retrieval failed: $($_.Exception.Message)"
    Add-TestResult "QR Info Retrieval" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# 5. BATCH OPERATIONS TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "5️⃣  BATCH OPERATIONS TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 5.1: Get All Batches
Write-Test "Test 5.1: Get All Batches"
try {
    $batches = Invoke-RestMethod -Uri "$baseUrl/api/batches" -Method GET -Headers $headers
    if ($batches.success) {
        $batchCount = $batches.data.items.Count
        Write-Success "Retrieved $batchCount batches"
        
        if ($batchCount -gt 0) {
            $global:testBatchId = $batches.data.items[0].id
            Write-Info "   Using batch ID: $global:testBatchId"
        }
        Add-TestResult "Get Batches" "PASS" "$batchCount batches"
    }
} catch {
    Write-Failure "Get batches failed: $($_.Exception.Message)"
    Add-TestResult "Get Batches" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# 6. NOTIFICATION TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "6️⃣  NOTIFICATION TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 6.1: Get User Notifications
Write-Test "Test 6.1: Get User Notifications"
try {
    $notifications = Invoke-RestMethod -Uri "$baseUrl/api/notifications" -Method GET -Headers $headers
    if ($notifications.success) {
        $notificationCount = $notifications.data.items.Count
        Write-Success "Retrieved $notificationCount notifications"
        Write-Info "   Unread: $($notifications.data.items | Where-Object {-not $_.isRead} | Measure-Object | Select-Object -ExpandProperty Count)"
        Add-TestResult "Get Notifications" "PASS" "$notificationCount notifications"
    }
} catch {
    Write-Failure "Get notifications failed: $($_.Exception.Message)"
    Add-TestResult "Get Notifications" "FAIL" $_.Exception.Message
}
Write-Host ""

# ==========================================
# TEST SUMMARY
# ==========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📊 TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$totalTests = $testResults.Count
$passedTests = ($testResults | Where-Object {$_.Status -eq "PASS"}).Count
$failedTests = ($testResults | Where-Object {$_.Status -eq "FAIL"}).Count
$passRate = [math]::Round(($passedTests / $totalTests) * 100, 2)

Write-Host "Total Tests: $totalTests" -ForegroundColor White
Write-Host "Passed: $passedTests" -ForegroundColor Green
Write-Host "Failed: $failedTests" -ForegroundColor Red
$rateColor = if($passRate -ge 80){"Green"} else {"Yellow"}
Write-Host "Pass Rate: $passRate%" -ForegroundColor $rateColor
Write-Host ""

Write-Host "Detailed Results:" -ForegroundColor Cyan
Write-Host "─────────────────────────────────────────" -ForegroundColor Gray
foreach ($result in $testResults) {
    if ($result.Status -eq "PASS") {
        $statusIcon = "✅"
        $color = "Green"
    } else {
        $statusIcon = "❌"
        $color = "Red"
    }
    Write-Host "$statusIcon $($result.Test)" -ForegroundColor $color
    if (![string]::IsNullOrEmpty($result.Details)) {
        Write-Host "   └─ $($result.Details)" -ForegroundColor Gray
    }
}
Write-Host ""

# ==========================================
# MANUAL TESTING INSTRUCTIONS
# ==========================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "👤 MANUAL TESTING INSTRUCTIONS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔗 Test URLs:" -ForegroundColor Yellow
Write-Host "   • Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   • Login: http://localhost:3000/login" -ForegroundColor White
if ($global:qrTraceUrl) {
    Write-Host "   • QR Traceability: $global:qrTraceUrl" -ForegroundColor White
}
Write-Host ""

Write-Host "👤 Test Credentials:" -ForegroundColor Yellow
Write-Host "   • Email: test.farmer@agrichain.com" -ForegroundColor White
Write-Host "   • Password: Test123!" -ForegroundColor White
Write-Host ""

Write-Host "📋 Manual Tests to Perform:" -ForegroundColor Yellow
Write-Host "   1. Login and verify dashboard displays correctly" -ForegroundColor White
Write-Host "   2. Check all 7 sidebar menu items visible" -ForegroundColor White
Write-Host "   3. Navigate through all pages" -ForegroundColor White
Write-Host "   4. Test product creation with image upload" -ForegroundColor White
Write-Host "   5. Generate and scan QR codes" -ForegroundColor White
Write-Host "   6. Test traceability page (no auth required)" -ForegroundColor White
Write-Host "   7. Test responsive design (resize browser)" -ForegroundColor White
Write-Host "   8. Check notifications bell icon" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ TESTING COMPLETE!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
