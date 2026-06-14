# Phase 5 Batch Management - Quick Test Script

Write-Host "🧪 Testing Phase 5 - Batch Management" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:5000/api"

# Test 1: Check if batch routes are available
Write-Host "Test 1: Checking batch endpoint availability..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/batches/stats" -Method GET -ErrorAction Stop
    Write-Host "❌ FAIL: Batch endpoint accessible without authentication (should require auth)" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ PASS: Batch endpoint requires authentication" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Unexpected response: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host ""

# Test 2: Login to get access token
Write-Host "Test 2: Logging in to get access token..." -ForegroundColor Yellow
$loginBody = @{
    email = "producer@test.com"
    password = "Test@123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginBody -ContentType "application/json" -ErrorAction Stop
    $token = $loginResponse.data.accessToken
    Write-Host "✅ PASS: Login successful" -ForegroundColor Green
    Write-Host "   Token: $($token.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ FAIL: Login failed - $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Make sure you have a producer account created" -ForegroundColor Yellow
    Write-Host "   Email: producer@test.com, Password: Test@123" -ForegroundColor Yellow
    exit
}
Write-Host ""

# Test 3: Get batch statistics
Write-Host "Test 3: Getting batch statistics..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/batches/stats" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "✅ PASS: Batch statistics endpoint working" -ForegroundColor Green
    Write-Host "   Total Batches: $($statsResponse.data.totalBatches)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAIL: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 4: List all batches
Write-Host "Test 4: Listing all batches..." -ForegroundColor Yellow
try {
    $batchesUrl = $baseUrl + '/batches?page=1&limit=10'
    $batchesResponse = Invoke-RestMethod -Uri $batchesUrl -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "✅ PASS: List batches endpoint working" -ForegroundColor Green
    Write-Host "   Found: $($batchesResponse.data.length) batches" -ForegroundColor Gray
    
    if ($batchesResponse.data.length -gt 0) {
        $batchId = $batchesResponse.data[0].id
        Write-Host "   First batch ID: $batchId" -ForegroundColor Gray
        
        # Test 5: Get single batch details
        Write-Host ""
        Write-Host "Test 5: Getting batch details..." -ForegroundColor Yellow
        try {
            $batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches/$batchId" -Method GET -Headers $headers -ErrorAction Stop
            Write-Host "✅ PASS: Get batch details working" -ForegroundColor Green
            Write-Host "   Batch Name: $($batchResponse.data.batchName)" -ForegroundColor Gray
            Write-Host "   Status: $($batchResponse.data.status)" -ForegroundColor Gray
            Write-Host "   Products: $($batchResponse.data.products.length)" -ForegroundColor Gray
        } catch {
            Write-Host "❌ FAIL: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "   ℹ️  No batches exist yet. To create a batch, you need products first." -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ FAIL: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 6: Check if products exist
Write-Host "Test 6: Checking for available products..." -ForegroundColor Yellow
try {
    $productsUrl = $baseUrl + '/products?page=1&limit=5'
    $productsResponse = Invoke-RestMethod -Uri $productsUrl -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "✅ PASS: Products endpoint working" -ForegroundColor Green
    Write-Host "   Found: $($productsResponse.pagination.total) products" -ForegroundColor Gray
    
    if ($productsResponse.pagination.total -ge 2) {
        # Test 7: Try creating a batch
        Write-Host ""
        Write-Host "Test 7: Creating a test batch..." -ForegroundColor Yellow
        
        $productIds = $productsResponse.data[0..1] | ForEach-Object { $_.id }
        $createBatchBody = @{
            batchName = "Test Batch - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
            productIds = $productIds
            notes = "Automated test batch created by Phase 5 test script"
            destinationType = "WAREHOUSE"
            destinationDetails = @{
                name = "Main Warehouse"
                address = "123 Test St"
                contactPerson = "Test Manager"
                phone = "1234567890"
            }
        } | ConvertTo-Json
        
        try {
            $createResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST -Body $createBatchBody -Headers $headers -ErrorAction Stop
            Write-Host "✅ PASS: Batch created successfully!" -ForegroundColor Green
            Write-Host "   Batch ID: $($createResponse.data.id)" -ForegroundColor Gray
            Write-Host "   Batch Code: $($createResponse.data.batchCode)" -ForegroundColor Gray
            Write-Host "   Status: $($createResponse.data.status)" -ForegroundColor Gray
        } catch {
            Write-Host "⚠️  Could not create batch: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ℹ️  Not enough products to create a batch (need at least 2)" -ForegroundColor Yellow
        Write-Host "   Create some products first using Phase 4 endpoints" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ FAIL: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "🎉 Phase 5 Testing Complete!" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 For detailed testing guide, see: BATCH-TESTING-GUIDE.md" -ForegroundColor Gray
Write-Host "📮 For Postman collection, use: AgriChain-API.postman_collection.json" -ForegroundColor Gray
