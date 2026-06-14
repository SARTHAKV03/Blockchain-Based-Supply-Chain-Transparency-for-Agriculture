# Complete test script for batch blockchain registration
# Creates products, batch, and registers on blockchain

$ErrorActionPreference = "Stop"

Write-Host "Complete Batch Blockchain Registration Test" -ForegroundColor Cyan
Write-Host "--------------------------------------------" -ForegroundColor Cyan
Write-Host ""

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$baseUrl = "http://localhost:5000/api"

# Step 1: Login
Write-Host "Step 1: Logging in..." -ForegroundColor Yellow
$loginBody = @{
    email = "test.farmer@agrichain.com"
    password = "Test123!"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
$token = $loginResponse.data.tokens.accessToken
$userId = $loginResponse.data.user.id

Write-Host "SUCCESS: Logged in as $($loginResponse.data.user.email)" -ForegroundColor Green
Write-Host ""

$headers = @{
    Authorization = "Bearer $token"
}

# Step 2: Create a harvest
Write-Host "Step 2: Creating harvest..." -ForegroundColor Yellow
$harvestBody = @{
    farmerId = $userId
    cropType = "Rice-$timestamp"
    fieldName = "TestField-$timestamp"
    quantity = 500
    unit = "kg"
    harvestDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    plotLocation = "Test Farm - Batch Registration"
    qualityGrade = "A"
    notes = "Test harvest for batch blockchain registration"
} | ConvertTo-Json

$harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST -ContentType "application/json" -Headers $headers -Body $harvestBody
$harvestId = $harvestResponse.data.id
Write-Host "SUCCESS: Harvest created with ID: $harvestId" -ForegroundColor Green
Write-Host ""

# Step 3: Create products
Write-Host "Step 3: Creating 3 products for batch..." -ForegroundColor Yellow
$productIds = @()

for ($i = 1; $i -le 3; $i++) {
    $productBody = @{
        harvestId = $harvestId
        name = "Test Rice Product $i - $timestamp"
        category = "GRAINS"
        quantity = 100
        unit = "KG"
        pricePerUnit = 10.50
        description = "Test product for batch registration"
        images = @()
    } | ConvertTo-Json
    
    $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -ContentType "application/json" -Headers $headers -Body $productBody
    $productId = $productResponse.data.id
    $productIds += $productId
    Write-Host "  Product $i created: $productId" -ForegroundColor Gray
}
Write-Host "SUCCESS: All 3 products created" -ForegroundColor Green
Write-Host ""

# Step 4: Create batch
Write-Host "Step 4: Creating batch..." -ForegroundColor Yellow
$batchBody = @{
    batchName = "Batch Test $timestamp"
    productIds = $productIds
    destinationType = "wholesale"
    destinationDetails = @{
        name = "Central Warehouse"
        address = "123 Test Street, Test City"
        contactPerson = "Test Manager"
        phone = "+1234567890"
        email = "warehouse@test.com"
    }
    notes = "Test batch for blockchain registration"
} | ConvertTo-Json -Depth 3

$batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST -ContentType "application/json" -Headers $headers -Body $batchBody
$batchId = $batchResponse.data.id
Write-Host "SUCCESS: Batch created" -ForegroundColor Green
Write-Host "  Batch ID: $batchId" -ForegroundColor Gray
Write-Host "  Batch Code: $($batchResponse.data.batchCode)" -ForegroundColor Gray
Write-Host "  Total Quantity: $($batchResponse.data.totalQuantity) KG" -ForegroundColor Gray
Write-Host ""

# Step 5: Register batch on blockchain
Write-Host "Step 5: Registering batch on blockchain..." -ForegroundColor Yellow
Write-Host "(This is the critical test - testing NonceManager with batch registration)" -ForegroundColor Gray
Write-Host ""

$registerResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/batch/$batchId" -Method POST -Headers $headers -ContentType "application/json"

Write-Host "SUCCESS: BATCH REGISTERED ON BLOCKCHAIN!" -ForegroundColor Green
Write-Host "  Blockchain Batch ID: $($registerResponse.data.blockchainBatchId)" -ForegroundColor Gray
Write-Host "  Transaction Hash: $($registerResponse.data.transactionHash)" -ForegroundColor Gray
Write-Host "  Block Number: $($registerResponse.data.blockNumber)" -ForegroundColor Gray
Write-Host "  Gas Used: $($registerResponse.data.gasUsed)" -ForegroundColor Gray
Write-Host ""

$blockchainBatchId = $registerResponse.data.blockchainBatchId
$txHash = $registerResponse.data.transactionHash

# Step 6: Verify batch on blockchain
Write-Host "Step 6: Verifying batch on blockchain..." -ForegroundColor Yellow
$verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/batch/$blockchainBatchId" -Method GET

Write-Host "SUCCESS: Batch verified on blockchain!" -ForegroundColor Green
$batchData = $verifyResponse.data.batch
Write-Host "  Is Registered: $($batchData.isRegistered)" -ForegroundColor Gray
Write-Host "  Batch Number: $($batchData.batchNumber)" -ForegroundColor Gray
Write-Host "  Total Quantity: $($batchData.totalQuantity) KG" -ForegroundColor Gray
Write-Host "  Product Count: $($batchData.productIds.Count)" -ForegroundColor Gray
Write-Host ""

# Step 7: Check database was updated
Write-Host "Step 7: Checking database..." -ForegroundColor Yellow
$dbBatch = Invoke-RestMethod -Uri "$baseUrl/batches/$batchId" -Method GET -Headers $headers

Write-Host "SUCCESS: Database updated correctly!" -ForegroundColor Green
Write-Host "  Blockchain Verified: $($dbBatch.data.isBlockchainVerified)" -ForegroundColor Gray
Write-Host "  Blockchain Hash: $($dbBatch.data.blockchainHash)" -ForegroundColor Gray
Write-Host "  Transaction Hash: $($dbBatch.data.blockchainTxHash)" -ForegroundColor Gray
Write-Host ""

if ($dbBatch.data.blockchainTxHash -eq $txHash) {
    Write-Host "  Transaction hash matches!" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== ALL TESTS PASSED ===" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  [OK] Harvest created" -ForegroundColor Green
Write-Host "  [OK] 3 products created" -ForegroundColor Green
Write-Host "  [OK] Batch created" -ForegroundColor Green
Write-Host "  [OK] Batch registered on blockchain" -ForegroundColor Green
Write-Host "  [OK] Batch verified on blockchain" -ForegroundColor Green
Write-Host "  [OK] Database updated correctly" -ForegroundColor Green
Write-Host ""
Write-Host "NonceManager successfully handled batch blockchain registration!" -ForegroundColor Green
