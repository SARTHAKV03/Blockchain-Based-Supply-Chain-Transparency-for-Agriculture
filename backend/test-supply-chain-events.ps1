# =================================================================
# PHASE 1: Supply Chain Event Blockchain Testing
# Tests recording supply chain events on blockchain
# =================================================================

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:5000/api"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  SUPPLY CHAIN EVENTS - BLOCKCHAIN TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# =================================================================
# STEP 1: Login and Get Token
# =================================================================
Write-Host "STEP 1: Login as Farmer..." -ForegroundColor Yellow
$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST `
    -ContentType "application/json" `
    -Body (@{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json)

if (-not $loginResponse.success) {
    Write-Host "❌ Login failed!" -ForegroundColor Red
    exit 1
}

$token = $loginResponse.data.tokens.accessToken
$userId = $loginResponse.data.user.id
Write-Host "✅ Login successful (User: $userId)" -ForegroundColor Green

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# =================================================================
# STEP 2: Create Harvest Record
# =================================================================
Write-Host "`nSTEP 2: Creating Harvest Record..." -ForegroundColor Yellow
$harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST `
    -Headers $headers `
    -Body (@{
        cropType = "Organic Vegetables"
        farmerId = $userId
        fieldName = "Field A-12"
        quantity = 500
        unit = "kg"
        harvestDate = (Get-Date).ToString("o")
        qualityGrade = "A"
        notes = "Premium quality organic vegetables"
    } | ConvertTo-Json)

$harvestId = $harvestResponse.data.id
Write-Host "✅ Harvest created: $harvestId" -ForegroundColor Green

# =================================================================
# STEP 3: Create Product from Harvest
# =================================================================
Write-Host "`nSTEP 3: Creating Product..." -ForegroundColor Yellow
$productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST `
    -Headers $headers `
    -Body (@{
        name = "Organic Vegetables Batch"
        description = "Fresh organic vegetables from Field A-12"
        category = "VEGETABLES"
        harvestId = $harvestId
        quantity = 500
        unit = "KG"
        pricePerUnit = 150.00
        origin = "Test Farm, Field A-12"
    } | ConvertTo-Json)

$productId = $productResponse.data.id
Write-Host "✅ Product created: $productId" -ForegroundColor Green

# =================================================================
# STEP 4: Register Product on Blockchain
# =================================================================
Write-Host "`nSTEP 4: Registering Product on Blockchain..." -ForegroundColor Yellow
try {
    $bcProductResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/product/$productId" -Method POST `
        -Headers $headers
    Write-Host "✅ Product registered on blockchain" -ForegroundColor Green
    Write-Host "   Tx Hash: $($bcProductResponse.data.blockchain.txHash)" -ForegroundColor Cyan
    Write-Host "   Block: $($bcProductResponse.data.blockchain.blockNumber)" -ForegroundColor Cyan
} catch {
    Write-Host "⚠️  Product blockchain registration failed (may already be registered)" -ForegroundColor Yellow
}

# =================================================================
# STEP 5: Create Supply Chain Events (Database)
# =================================================================
Write-Host "`nSTEP 5: Creating Supply Chain Events..." -ForegroundColor Yellow

$eventTypes = @(
    @{ type = "HARVEST"; desc = "Vegetables harvested from Field A-12"; loc = "Field A-12, Test Farm" }
    @{ type = "PRE_PROCESSING"; desc = "Cleaned and washed"; loc = "Processing Facility" }
    @{ type = "POST_PROCESSING"; desc = "Quality inspection passed"; loc = "QC Department" }
    @{ type = "PACKAGING"; desc = "Packed in eco-friendly containers"; loc = "Packaging Unit" }
    @{ type = "STORAGE"; desc = "Stored in refrigerated warehouse"; loc = "Cold Storage A" }
    @{ type = "SHIPPING"; desc = "Shipped to distribution center"; loc = "Distribution Hub" }
)

$eventIds = @()

foreach ($event in $eventTypes) {
    Write-Host "  Creating $($event.type) event..." -ForegroundColor Gray
    
    $eventResponse = Invoke-RestMethod -Uri "$baseUrl/events" -Method POST `
        -Headers $headers `
        -Body (@{
            productId = $productId
            eventType = $event.type
            eventDate = (Get-Date).ToString("o")
            location = $event.loc
            latitude = 40.7128
            longitude = -74.0060
            description = $event.desc
            metadata = @{
                temperature = 22
                humidity = 65
                performedBy = "Test Farmer"
            }
        } | ConvertTo-Json)
    
    $eventIds += $eventResponse.data.id
    Write-Host "  ✅ $($event.type) event created: $($eventResponse.data.id)" -ForegroundColor Green
    Start-Sleep -Milliseconds 500
}

Write-Host "`n✅ All 6 events created successfully" -ForegroundColor Green

# =================================================================
# STEP 6: Record Events on Blockchain
# =================================================================
Write-Host "`nSTEP 6: Recording Events on Blockchain..." -ForegroundColor Yellow
$successCount = 0
$failCount = 0

foreach ($eventId in $eventIds) {
    try {
        $bcEventResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/event/$eventId" -Method POST `
            -Headers $headers
        
        Write-Host "  ✅ Event $eventId recorded on blockchain" -ForegroundColor Green
        Write-Host "     Tx: $($bcEventResponse.data.blockchain.txHash)" -ForegroundColor Cyan
        Write-Host "     Block: $($bcEventResponse.data.blockchain.blockNumber)" -ForegroundColor Cyan
        $successCount++
        Start-Sleep -Milliseconds 500
    } catch {
        Write-Host "  ❌ Event $eventId failed: $($_.Exception.Message)" -ForegroundColor Red
        $failCount++
    }
}

# =================================================================
# STEP 7: Verify Blockchain Data
# =================================================================
Write-Host "`nSTEP 7: Verifying Blockchain Records..." -ForegroundColor Yellow

try {
    $historyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/history/product/$productId" -Method GET `
        -Headers $headers
    
    Write-Host "✅ Product History Retrieved:" -ForegroundColor Green
    Write-Host "   Total Events: $($historyResponse.data.history.length)" -ForegroundColor Cyan
    
    foreach ($histEvent in $historyResponse.data.history) {
        Write-Host "   - $($histEvent.eventType) at block $($histEvent.blockNumber)" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Could not retrieve product history" -ForegroundColor Yellow
}

# =================================================================
# SUMMARY
# =================================================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Product ID:       $productId" -ForegroundColor White
Write-Host "Events Created:   $($eventIds.Count)" -ForegroundColor White
Write-Host "Events on Chain:  $successCount" -ForegroundColor Green
Write-Host "Failed:           $failCount" -ForegroundColor $(if ($failCount -gt 0) { "Red" } else { "Gray" })

if ($successCount -eq $eventIds.Count) {
    Write-Host "`n🎉 ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "✅ Supply chain events successfully recorded on blockchain" -ForegroundColor Green
    Write-Host "✅ NonceManager handled sequential transactions correctly" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n⚠️  SOME TESTS FAILED" -ForegroundColor Yellow
    Write-Host "Some events could not be recorded on blockchain" -ForegroundColor Yellow
    exit 1
}
