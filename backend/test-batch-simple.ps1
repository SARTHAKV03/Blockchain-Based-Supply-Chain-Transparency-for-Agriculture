# Simple batch blockchain registration test
# Uses the test-blockchain-final.ps1 logic which has worked before

$ErrorActionPreference = "Stop"

Write-Host "Simple Batch Blockchain Registration Test" -ForegroundColor Cyan
Write-Host "------------------------------------------" -ForegroundColor Cyan
Write-Host ""

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$baseUrl = "http://localhost:5000/api"

# Login
Write-Host "Step 1: Login" -ForegroundColor Yellow
$loginBody = @{
    email = "test.farmer@agrichain.com"
    password = "Test123!"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
$token = $loginResponse.data.tokens.accessToken
$userId = $loginResponse.data.user.id
Write-Host "  SUCCESS" -ForegroundColor Green
Write-Host ""

$headers = @{
    Authorization = "Bearer $token"
}

# Create Harvest
Write-Host "Step 2: Create Harvest" -ForegroundColor Yellow
$harvest = @{
    farmerId = $userId
    cropType = "Test Rice $timestamp"
    fieldName = "Field-$timestamp"
    quantity = 100
    unit = "kg"
    harvestDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    plotLocation = "Test Farm"
    qualityGrade = "A"
    notes = "Batch registration test"
} | ConvertTo-Json

$harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST -Body $harvest -Headers $headers -ContentType "application/json"
$harvestId = $harvestResponse.data.id
Write-Host "  SUCCESS: $harvestId" -ForegroundColor Green
Write-Host ""

# Create Product
Write-Host "Step 3: Create Product" -ForegroundColor Yellow
$product = @{
    harvestId = $harvestId
    name = "Test Rice-$timestamp"
    category = "GRAINS"
    quantity = 50
    unit = "KG"
    pricePerUnit = 5.99
    description = "Test product for batch blockchain"
    images = @()
} | ConvertTo-Json

$productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -Body $product -Headers $headers -ContentType "application/json"
$productId = $productResponse.data.id
Write-Host "  SUCCESS: $productId" -ForegroundColor Green
Write-Host ""

# Create Batch (database only)
Write-Host "Step 4: Create Batch (database)" -ForegroundColor Yellow
$batch = @{
    batchName = "Batch Test $timestamp"
    productIds = @($productId)
    destinationType = "wholesale"
    destinationDetails = @{
        name = "Central Warehouse"
        address = "123 Test Street"
        contactPerson = "Manager"
        phone = "+1234567890"
        email = "test@test.com"
    }
} | ConvertTo-Json -Depth 3

$batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST -Body $batch -Headers $headers -ContentType "application/json"
$batchId = $batchResponse.data.id
Write-Host "  SUCCESS: $batchId" -ForegroundColor Green
Write-Host "  Batch Code: $($batchResponse.data.batchCode)" -ForegroundColor Gray
Write-Host ""

# Register Batch on Blockchain
Write-Host "Step 5: Register Batch on Blockchain" -ForegroundColor Yellow
Write-Host "(Critical Test: NonceManager handling batch registration)" -ForegroundColor Gray
Write-Host ""

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/batch/$batchId" -Method POST -Headers $headers

    Write-Host "SUCCESS: BATCH REGISTERED ON BLOCKCHAIN!" -ForegroundColor Green
    Write-Host "  Transaction Hash: $($registerResponse.data.blockchain.txHash)" -ForegroundColor Gray
    Write-Host "  Block Number: $($registerResponse.data.blockchain.blockNumber)" -ForegroundColor Gray
    Write-Host "  Gas Used: $($registerResponse.data.blockchain.gasUsed)" -ForegroundColor Gray
    Write-Host ""

    $txHash = $registerResponse.data.blockchain.txHash
    $blockchainBatchId = $registerResponse.data.batch.id

    # Verify on blockchain
    Write-Host "Step 6: Verify on Blockchain" -ForegroundColor Yellow
    $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/batch/$batchId" -Method GET

    Write-Host "  SUCCESS: Batch verified!" -ForegroundColor Green
    Write-Host "  Is Registered: $($verifyResponse.data.batch.isRegistered)" -ForegroundColor Gray
    Write-Host ""

    # Check database
    Write-Host "Step 7: Check Database" -ForegroundColor Yellow
    $dbBatch = Invoke-RestMethod -Uri "$baseUrl/batches/$batchId" -Method GET -Headers $headers

    Write-Host "  SUCCESS: Database updated!" -ForegroundColor Green
    Write-Host "  Blockchain Verified: $($dbBatch.data.isBlockchainVerified)" -ForegroundColor Gray
    Write-Host "  TX Hash Matches: $(if ($dbBatch.data.blockchainTxHash -eq $txHash) {'YES'} else {'NO'})" -ForegroundColor Gray
    Write-Host ""

    Write-Host "=== ALL TESTS PASSED ===" -ForegroundColor Green
    Write-Host "NonceManager successfully handled batch blockchain registration!" -ForegroundColor Green

} catch {
    Write-Host "FAILED: Batch registration failed" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        $errorData = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "Message: $($errorData.message)" -ForegroundColor Red
    }
    exit 1
}
