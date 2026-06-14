#!/usr/bin/env pwsh
# Test script for batch blockchain registration

Write-Host "=== Batch Blockchain Registration Test ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Login
Write-Host "[Step 1] Logging in..." -ForegroundColor Yellow
$loginBody = @{
    email = "test.farmer@agrichain.com"
    password = "Test123!"
}
$loginJson = $loginBody | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginJson
    
    $token = $loginResponse.data.tokens.accessToken
    
    Write-Host "✅ Login successful" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0,20))..." -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Get existing batches
Write-Host "[Step 2] Fetching existing batches..." -ForegroundColor Yellow
try {
    $headers = @{
        Authorization = "Bearer $token"
    }
    
    $batchesResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/batches" `
        -Method GET `
        -Headers $headers
    
    $batches = $batchesResponse.data.batches
    Write-Host "✅ Found $($batches.Count) batches" -ForegroundColor Green
    Write-Host ""
    
    if ($batches.Count -eq 0) {
        Write-Host "⚠️  No batches found in database" -ForegroundColor Yellow
        Write-Host "Please create a batch first using the API" -ForegroundColor Yellow
        exit 0
    }
    
    # Display batch info
    $batch = $batches[0]
    Write-Host "Batch Information:" -ForegroundColor Cyan
    Write-Host "  ID: $($batch.id)" -ForegroundColor Gray
    Write-Host "  Batch Code: $($batch.batchCode)" -ForegroundColor Gray
    Write-Host "  Total Quantity: $($batch.totalQuantity)" -ForegroundColor Gray
    Write-Host "  Blockchain Verified: $($batch.isBlockchainVerified)" -ForegroundColor Gray
    Write-Host ""
    
} catch {
    Write-Host "❌ Failed to fetch batches: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 3: Check if batch is already registered
if ($batch.isBlockchainVerified) {
    Write-Host "⚠️  Batch already registered on blockchain" -ForegroundColor Yellow
    Write-Host "  Blockchain Hash: $($batch.blockchainHash)" -ForegroundColor Gray
    Write-Host "  Transaction Hash: $($batch.blockchainTxHash)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Test completed - batch already on blockchain" -ForegroundColor Green
    exit 0
}

# Step 4: Register batch on blockchain
Write-Host "[Step 3] Registering batch on blockchain..." -ForegroundColor Yellow
Write-Host "  Batch ID: $($batch.id)" -ForegroundColor Gray
Write-Host ""

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/blockchain/register/batch/$($batch.id)" `
        -Method POST `
        -Headers $headers `
        -ContentType "application/json"
    
    Write-Host "✅ SUCCESS: Batch registered on blockchain!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Registration Details:" -ForegroundColor Cyan
    Write-Host "  Blockchain Batch ID: $($registerResponse.data.blockchainBatchId)" -ForegroundColor Gray
    Write-Host "  Transaction Hash: $($registerResponse.data.transactionHash)" -ForegroundColor Gray
    Write-Host "  Block Number: $($registerResponse.data.blockNumber)" -ForegroundColor Gray
    Write-Host "  Gas Used: $($registerResponse.data.gasUsed)" -ForegroundColor Gray
    Write-Host ""
    
} catch {
    Write-Host "❌ FAILED: Batch registration failed" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.ErrorDetails) {
        $errorData = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "Details: $($errorData.message)" -ForegroundColor Red
        if ($errorData.error) {
            Write-Host "Error: $($errorData.error)" -ForegroundColor Red
        }
    }
    exit 1
}

# Step 5: Verify on blockchain
Write-Host "[Step 4] Verifying batch on blockchain..." -ForegroundColor Yellow
try {
    $blockchainBatchId = $registerResponse.data.blockchainBatchId
    $verifyResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/blockchain/batch/$blockchainBatchId" `
        -Method GET
    
    Write-Host "✅ Verification successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Blockchain Data:" -ForegroundColor Cyan
    $batchData = $verifyResponse.data.batch
    Write-Host "  Is Registered: $($batchData.isRegistered)" -ForegroundColor Gray
    Write-Host "  Total Quantity: $($batchData.totalQuantity)" -ForegroundColor Gray
    Write-Host "  Product Count: $($batchData.productIds.Count)" -ForegroundColor Gray
    Write-Host ""
    
} catch {
    Write-Host "⚠️  Verification failed: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "=== Test Complete ===" -ForegroundColor Cyan
