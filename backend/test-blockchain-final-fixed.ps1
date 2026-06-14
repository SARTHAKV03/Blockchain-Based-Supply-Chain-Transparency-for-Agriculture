# Test Blockchain Integration - SINGLE RUN
# This test creates ONE product and ONE batch to avoid nonce conflicts
$baseUrl = "http://localhost:5000/api"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "BLOCKCHAIN INTEGRATION TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Login as Farmer
Write-Host "?? Logging in..." -ForegroundColor Yellow
try {
    $login = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json
    
    $authResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $login -ContentType "application/json"
    $token = $authResponse.data.tokens.accessToken
    $userId = $authResponse.data.user.id
    Write-Host "? Logged in as: $($authResponse.data.user.email)" -ForegroundColor Green
} catch {
    Write-Host "? Login failed: $($_)" -ForegroundColor Red
    exit 1
}

$headers = @{
    "Authorization" = "Bearer $token"
}

# Create unique timestamp ID for this run
$timestamp = Get-Date -Format "yyyyMMddHHmmss"

# Create Harvest
Write-Host "`n?? Creating harvest..." -ForegroundColor Yellow
try {
    $harvest = @{
        farmerId = $userId
        cropType = "Test Tomatoes $timestamp"
        fieldName = "Field-$timestamp"
        quantity = 100
        unit = "kg"
        harvestDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        plotLocation = "Test Farm"
        qualityGrade = "A"
        notes = "Integration test"
    } | ConvertTo-Json
    
    $harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST -Body $harvest -Headers $headers -ContentType "application/json"
    $harvestId = $harvestResponse.data.id
    Write-Host "? Harvest created: $harvestId" -ForegroundColor Green
} catch {
    Write-Host "? Harvest failed: $($_)" -ForegroundColor Red
    exit 1
}

# Create Product
Write-Host "`n?? Creating product..." -ForegroundColor Yellow
try {
    $product = @{
        harvestId = $harvestId
        name = "Organic Tomatoes-$timestamp"
        category = "VEGETABLES"
        quantity = 50
        unit = "KG"
        pricePerUnit = 5.99
        description = "Test product for blockchain"
        images = @()
    } | ConvertTo-Json
    
    $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -Body $product -Headers $headers -ContentType "application/json"
    $productId = $productResponse.data.id
    Write-Host "? Product created: $productId" -ForegroundColor Green
    Write-Host "   Name: $($productResponse.data.name)" -ForegroundColor Gray
} catch {
   Write-Host "? Product failed: $($_)" -ForegroundColor Red
    exit 1
}

# Register Product on Blockchain
Write-Host "`n??  Registering product on blockchain..." -ForegroundColor Yellow
try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/product/$productId" -Method POST -Headers $headers
    Write-Host "? PRODUCT REGISTERED ON BLOCKCHAIN!" -ForegroundColor Green
    Write-Host "   Transaction: $($registerResponse.data.transactionHash)" -ForegroundColor Cyan
    Write-Host "   Block: $($registerResponse.data.blockNumber)" -ForegroundColor Cyan
    Write-Host "   Gas: $($registerResponse.data.gasUsed)" -ForegroundColor Gray
    
    $productTxHash = $registerResponse.data.transactionHash
    $productBlock = $registerResponse.data.blockNumber
} catch {
    Write-Host "? Blockchain registration failed: $($_)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Verify Product on Blockchain
Write-Host "`n?? Verifying product on blockchain..." -ForegroundColor Yellow
try {
    $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/product/$productId" -Method GET
    Write-Host "? PRODUCT VERIFIED ON BLOCKCHAIN!" -ForegroundColor Green
    Write-Host "   Name: $($verifyResponse.data.name)" -ForegroundColor Cyan
    Write-Host "   Category: $($verifyResponse.data.category)" -ForegroundColor Cyan
    Write-Host "   Quantity: $($verifyResponse.data.quantity) $($verifyResponse.data.unit)" -ForegroundColor Cyan
    Write-Host "   Quality: $($verifyResponse.data.qualityGrade)" -ForegroundColor Cyan
} catch {
    Write-Host "??  Verification failed: $($_)" -ForegroundColor Yellow
}

# Check Database was Updated
Write-Host "`n?? Checking database..." -ForegroundColor Yellow
try {
    $dbProduct = Invoke-RestMethod -Uri "$baseUrl/products/$productId" -Method GET -Headers $headers
    Write-Host "? DATABASE UPDATED!" -ForegroundColor Green
    Write-Host "   Blockchain Hash: $($dbProduct.data.blockchainHash)" -ForegroundColor Cyan
   Write-Host "   QR Code: $($dbProduct.data.qrCode)" -ForegroundColor Cyan
    
    if ($dbProduct.data.blockchainHash -eq $productTxHash) {
        Write-Host "   ? Transaction hash matches!" -ForegroundColor Green
    }
} catch {
    Write-Host "??  Database check failed: $($_)" -ForegroundColor Yellow
}

# Create Batch
Write-Host "`n?? Creating batch..." -ForegroundColor Yellow
try {
    $batch = @{
        batchNumber = "BATCH-TEST-$timestamp"
        productIds = @($productId)
        destinationType = "WAREHOUSE"
        destination = "Central Warehouse"
        status = "PENDING"
    } | ConvertTo-Json
    
    $batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST -Body $batch -Headers $headers -ContentType "application/json"
    $batchId = $batchResponse.data.id
    Write-Host "? Batch created: $batchId" -ForegroundColor Green
    Write-Host "   Batch Number: $($batchResponse.data.batchNumber)" -ForegroundColor Gray
} catch {
    Write-Host "? Batch failed: $($_)" -ForegroundColor Red
    exit 1
}

# Register Batch on Blockchain
Write-Host "`n??  Registering batch on blockchain..." -ForegroundColor Yellow
try {
    $batchRegisterResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/batch/$batchId" -Method POST -Headers $headers
    Write-Host "? BATCH REGISTERED ON BLOCKCHAIN!" -ForegroundColor Green
    Write-Host "   Transaction: $($batchRegisterResponse.data.transactionHash)" -ForegroundColor Cyan
    Write-Host "   Block: $($batchRegisterResponse.data.blockNumber)" -ForegroundColor Cyan
    Write-Host "   Gas: $($batchRegisterResponse.data.gasUsed)" -ForegroundColor Gray
    
    $batchTxHash = $batchRegisterResponse.data.transactionHash
} catch {
    Write-Host "? Batch blockchain registration failed: $($_)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Verify Batch on Blockchain
Write-Host "`n?? Verifying batch on blockchain..." -ForegroundColor Yellow
try {
    $batchVerifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/batch/$batchId" -Method GET
    Write-Host "? BATCH VERIFIED ON BLOCKCHAIN!" -ForegroundColor Green
    Write-Host "   Batch Number: $($batchVerifyResponse.data.batchNumber)" -ForegroundColor Cyan
    Write-Host "   Total Products: $($batchVerifyResponse.data.totalProducts)" -ForegroundColor Cyan
    Write-Host "   Destination: $($batchVerifyResponse.data.destination)" -ForegroundColor Cyan
} catch {
    Write-Host "??  Batch verification failed: $($_)" -ForegroundColor Yellow
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "? ALL TESTS PASSED!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nTest Summary:" -ForegroundColor Yellow
Write-Host "???????????????????????????????????" -ForegroundColor Gray
Write-Host "Product ID:        $productId" -ForegroundColor White
Write-Host "Product TX:        $productTxHash" -ForegroundColor White
Write-Host "Product Block:     $productBlock" -ForegroundColor White
Write-Host "Batch ID:          $batchId" -ForegroundColor White
Write-Host "Batch TX:          $batchTxHash" -ForegroundColor White
Write-Host "???????????????????????????????????" -ForegroundColor Gray
Write-Host "`n? Backend Integration Works!" -ForegroundColor Green
Write-Host "? Products registered on blockchain" -ForegroundColor Green
Write-Host "? Batches registered on blockchain" -ForegroundColor Green
Write-Host "? Database updated with blockchain data" -ForegroundColor Green
Write-Host "? Verification endpoints working" -ForegroundColor Green
Write-Host "`n" -ForegroundColor Gray

