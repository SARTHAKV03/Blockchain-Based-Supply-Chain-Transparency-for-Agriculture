# Phase 10 Complete Testing Script - Simplified Version
# Date: March 4, 2026

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🧪 AGRICHAIN PHASE 10 TESTING" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:5000"
$frontendUrl = "http://localhost:3000"
$testsPassed = 0
$testsFailed = 0

function Test-Result {
    param($name, $success)
    if ($success) {
        Write-Host "✅ PASS: $name" -ForegroundColor Green
        $script:testsPassed++
    } else {
        Write-Host "❌ FAIL: $name" -ForegroundColor Red
        $script:testsFailed++
    }
}

# ==========================================
# 1. AUTHENTICATION TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "1️⃣  AUTHENTICATION TESTS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

# Test 1.1: Health Check
Write-Host "🔍 Test 1.1: Backend Health Check" -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
    Test-Result "Backend Health Check" ($health.status -eq "ok")
    Write-Host "   Uptime: $([math]::Round($health.uptime, 2))s" -ForegroundColor Gray
} catch {
    Test-Result "Backend Health Check" $false
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
}
Write-Host ""

# Test 1.2: Login
Write-Host "🔍 Test 1.2: Producer Login" -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    $success = $loginResponse.success -and $loginResponse.data.tokens.accessToken
    Test-Result "Producer Login" $success
    
    if ($success) {
        $global:token = $loginResponse.data.tokens.accessToken
        $global:userId = $loginResponse.data.user.id
        Write-Host "   User ID: $global:userId" -ForegroundColor Gray
        Write-Host "   Role: $($loginResponse.data.user.role)" -ForegroundColor Gray
    }
} catch {
    Test-Result "Producer Login" $false
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "⚠️  Cannot continue without authentication" -ForegroundColor Red
    exit 1
}
Write-Host ""

$headers = @{
    "Authorization" = "Bearer $global:token"
    "Content-Type" = "application/json"
}

# Test 1.3: Get User Profile
Write-Host "🔍 Test 1.3: Get User Profile" -ForegroundColor Yellow
try {
    $profile = Invoke-RestMethod -Uri "$baseUrl/api/users/me" -Method GET -Headers $headers
    Test-Result "Get User Profile" $profile.success
    Write-Host "   Name: $($profile.data.firstName) $($profile.data.lastName)" -ForegroundColor Gray
} catch {
    Test-Result "Get User Profile" $false
}
Write-Host ""

# ==========================================
# 2. HARVEST TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "2️⃣  HARVEST MANAGEMENT" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔍 Test 2.1: Get All Harvests" -ForegroundColor Yellow
try {
    $harvests = Invoke-RestMethod -Uri "$baseUrl/api/harvests" -Method GET -Headers $headers
    $success = $harvests.success
    Test-Result "Get All Harvests" $success
    if ($success -and $harvests.data.items.Count -gt 0) {
        $global:testHarvestId = $harvests.data.items[0].id
        Write-Host "   Count: $($harvests.data.items.Count)" -ForegroundColor Gray
    }
} catch {
    Test-Result "Get All Harvests" $false
}
Write-Host ""

Write-Host "🔍 Test 2.2: Create New Harvest" -ForegroundColor Yellow
try {
    $timestamp = Get-Date -Format "HHmmss"
    $harvestData = @{
        cropType = "WHEAT"
        fieldName = "Test Field $timestamp"
        harvestDate = (Get-Date).ToString("yyyy-MM-dd")
        quantityHarvested = 1500
        unit = "kg"
        qualityGrade = "A"
        latitude = 19.0760
        longitude = 72.8777
        weatherConditions = "Sunny"
        notes = "Phase 10 test"
    } | ConvertTo-Json

    $newHarvest = Invoke-RestMethod -Uri "$baseUrl/api/harvests" -Method POST -Headers $headers -Body $harvestData
    $success = $newHarvest.success
    Test-Result "Create New Harvest" $success
    if ($success) {
        $global:newHarvestId = $newHarvest.data.id
        Write-Host "   Harvest ID: $global:newHarvestId" -ForegroundColor Gray
    }
} catch {
    Test-Result "Create New Harvest" $false
}
Write-Host ""

# ==========================================
# 3. PRODUCT TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "3️⃣  PRODUCT MANAGEMENT" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔍 Test 3.1: Get All Products" -ForegroundColor Yellow
try {
    $products = Invoke-RestMethod -Uri "$baseUrl/api/products" -Method GET -Headers $headers
    $success = $products.success
    Test-Result "Get All Products" $success
    if ($success -and $products.data.items.Count -gt 0) {
        $global:testProductId = $products.data.items[0].id
        Write-Host "   Count: $($products.data.items.Count)" -ForegroundColor Gray
    }
} catch {
    Test-Result "Get All Products" $false
}
Write-Host ""

Write-Host "🔍 Test 3.2: Create New Product" -ForegroundColor Yellow
try {
    $harvestId = if ($global:newHarvestId) { $global:newHarvestId } else { $global:testHarvestId }
    $timestamp = Get-Date -Format "HHmmss"
    
    $productData = @{
        name = "Test Product $timestamp"
        productType = "GRAINS"
        quantity = 500
        unit = "kg"
        price = 45.50
        farmName = "Test Farm"
        description = "Phase 10 test product"
        harvestId = $harvestId
    } | ConvertTo-Json

    $newProduct = Invoke-RestMethod -Uri "$baseUrl/api/products" -Method POST -Headers $headers -Body $productData
    $success = $newProduct.success
    Test-Result "Create New Product" $success
    if ($success) {
        $global:newProductId = $newProduct.data.id
        Write-Host "   Product ID: $global:newProductId" -ForegroundColor Gray
    }
} catch {
    Test-Result "Create New Product" $false
}
Write-Host ""

Write-Host "🔍 Test 3.3: Get Product by ID" -ForegroundColor Yellow
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $product = Invoke-RestMethod -Uri "$baseUrl/api/products/$productId" -Method GET -Headers $headers
    Test-Result "Get Product by ID" $product.success
} catch {
    Test-Result "Get Product by ID" $false
}
Write-Host ""

Write-Host "🔍 Test 3.4: Public Product Endpoint" -ForegroundColor Yellow
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $publicProduct = Invoke-RestMethod -Uri "$baseUrl/api/products/$productId/public" -Method GET
    Test-Result "Public Product Access" $publicProduct.success
    Write-Host "   ✓ No authentication required" -ForegroundColor Gray
} catch {
    Test-Result "Public Product Access" $false
}
Write-Host ""

# ==========================================
# 4. BLOCKCHAIN TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "4️⃣  BLOCKCHAIN INTEGRATION" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔍 Test 4.1: Register Product on Blockchain" -ForegroundColor Yellow
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $blockchainReg = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/register/product/$productId" -Method POST -Headers $headers
    $success = $blockchainReg.success
    Test-Result "Blockchain Registration" $success
    if ($success) {
        Write-Host "   TX Hash: $($blockchainReg.data.transactionHash.Substring(0, 20))..." -ForegroundColor Gray
    }
} catch {
    Test-Result "Blockchain Registration" $false
}
Write-Host ""

Write-Host "🔍 Test 4.2: Verify Product on Blockchain" -ForegroundColor Yellow
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $verification = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/verify/product/$productId" -Method GET
    $success = $verification.success -and $verification.data.isVerified
    Test-Result "Blockchain Verification" $success
} catch {
    Test-Result "Blockchain Verification" $false
}
Write-Host ""

Write-Host "🔍 Test 4.3: Generate QR Code" -ForegroundColor Yellow
try {
    $productId = if ($global:newProductId) { $global:newProductId } else { $global:testProductId }
    $qrCode = Invoke-RestMethod -Uri "$baseUrl/api/blockchain/qr/product/$productId" -Method GET
    $success = $qrCode.success
    Test-Result "QR Code Generation" $success
    if ($success) {
        $global:qrTraceUrl = "$frontendUrl/trace/$productId"
        Write-Host "   Trace URL: $global:qrTraceUrl" -ForegroundColor Gray
    }
} catch {
    Test-Result "QR Code Generation" $false
}
Write-Host ""

# ==========================================
# 5. BATCH TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "5️⃣  BATCH OPERATIONS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔍 Test 5.1: Get All Batches" -ForegroundColor Yellow
try {
    $batches = Invoke-RestMethod -Uri "$baseUrl/api/batches" -Method GET -Headers $headers
    $success = $batches.success
    Test-Result "Get All Batches" $success
    if ($success) {
        Write-Host "   Count: $($batches.data.items.Count)" -ForegroundColor Gray
    }
} catch {
    Test-Result "Get All Batches" $false
}
Write-Host ""

# ==========================================
# 6. NOTIFICATION TESTS
# ==========================================
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host "6️⃣  NOTIFICATIONS" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔍 Test 6.1: Get User Notifications" -ForegroundColor Yellow
try {
    $notifications = Invoke-RestMethod -Uri "$baseUrl/api/notifications" -Method GET -Headers $headers
    $success = $notifications.success
    Test-Result "Get Notifications" $success
    if ($success) {
        $unreadCount = ($notifications.data.items | Where-Object { -not $_.isRead }).Count
        Write-Host "   Total: $($notifications.data.items.Count), Unread: $unreadCount" -ForegroundColor Gray
    }
} catch {
    Test-Result "Get Notifications" $false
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

$totalTests = $testsPassed + $testsFailed
$passRate = if ($totalTests -gt 0) { [math]::Round(($testsPassed / $totalTests) * 100, 2) } else { 0 }

Write-Host "Total Tests: $totalTests" -ForegroundColor White
Write-Host "Passed: $testsPassed" -ForegroundColor Green
Write-Host "Failed: $testsFailed" -ForegroundColor Red

if ($passRate -ge 90) {
    Write-Host "Pass Rate: $passRate% ✅" -ForegroundColor Green
} elseif ($passRate -ge 70) {
    Write-Host "Pass Rate: $passRate% ⚠️" -ForegroundColor Yellow
} else {
    Write-Host "Pass Rate: $passRate% ❌" -ForegroundColor Red
}
Write-Host ""

# ==========================================
# MANUAL TESTING
# ==========================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "👤 MANUAL TESTING" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔗 Test URLs:" -ForegroundColor Yellow
Write-Host "   • Login: http://localhost:3000/login" -ForegroundColor White
if ($global:qrTraceUrl) {
    Write-Host "   • QR Trace: $global:qrTraceUrl" -ForegroundColor White
}
Write-Host ""

Write-Host "👤 Credentials:" -ForegroundColor Yellow
Write-Host "   Email: test.farmer@agrichain.com" -ForegroundColor White
Write-Host "   Password: Test123!" -ForegroundColor White
Write-Host ""

Write-Host "📋 Manual Tests:" -ForegroundColor Yellow
Write-Host "   1. Login and check dashboard" -ForegroundColor White
Write-Host "   2. Verify all 7 sidebar menu items" -ForegroundColor White
Write-Host "   3. Create product with images" -ForegroundColor White
Write-Host "   4. Generate and test QR codes" -ForegroundColor White
Write-Host "   5. Test responsive design" -ForegroundColor White
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ TESTING COMPLETE!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
