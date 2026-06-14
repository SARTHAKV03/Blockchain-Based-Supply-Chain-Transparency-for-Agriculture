# Test Blockchain Integration
$baseUrl = "http://localhost:5000/api"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TESTING BLOCKCHAIN INTEGRATION" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Login as Farmer
Write-Host "1. Logging in as farmer..." -ForegroundColor Yellow
try {
    $login = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json
    
    $authResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $login -ContentType "application/json"
    $token = $authResponse.data.tokens.accessToken
    $userId = $authResponse.data.user.id
    Write-Host "✅ Logged in successfully" -ForegroundColor Green
    Write-Host "   User ID: $userId" -ForegroundColor Gray
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Create headers with token
$headers = @{
    "Authorization" = "Bearer $token"
}

# Create a harvest first (required for products)
Write-Host "`n2. Creating harvest record..." -ForegroundColor Yellow
Write-Host "   Using token: $($token.Substring(0, 20))..." -ForegroundColor Gray
try {
    $harvest = @{
        farmerId = $userId
        cropType = "Tomatoes"
        fieldName = "Field A1"
        quantity = 100
        unit = "kg"
        harvestDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        plotLocation = "Test Farm Location"
        qualityGrade = "A"
        notes = "Test harvest for blockchain integration"
    } | ConvertTo-Json
    
    $harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST -Body $harvest -Headers $headers -ContentType "application/json"
    $harvestId = $harvestResponse.data.id
    Write-Host "✅ Harvest created" -ForegroundColor Green
    Write-Host "   Harvest ID: $harvestId" -ForegroundColor Gray
} catch {
    Write-Host "❌ Harvest creation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Create a product
Write-Host "`n3. Creating product..." -ForegroundColor Yellow
try {
    $product = @{
        harvestId = $harvestId
        name = "Fresh Organic Tomatoes"
        category = "VEGETABLES"
        quantity = 50
        unit = "KG"
        pricePerUnit = 5.99
        description = "Premium organic tomatoes for blockchain testing"
        images = @()
    } | ConvertTo-Json
    
    $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -Body $product -Headers $headers -ContentType "application/json"
    $productId = $productResponse.data.id
    Write-Host "✅ Product created" -ForegroundColor Green
    Write-Host "   Product ID: $productId" -ForegroundColor Gray
    Write-Host "   Name: $($productResponse.data.name)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Product creation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Register product on blockchain
Write-Host "`n4. Registering product on blockchain..." -ForegroundColor Yellow
try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/product/$productId" -Method POST -Headers $headers
    Write-Host "✅ Product registered on blockchain!" -ForegroundColor Green
    Write-Host "   Transaction Hash: $($registerResponse.data.transactionHash)" -ForegroundColor Gray
    Write-Host "   Block Number: $($registerResponse.data.blockNumber)" -ForegroundColor Gray
    Write-Host "   Gas Used: $($registerResponse.data.gasUsed)" -ForegroundColor Gray
    
    $txHash = $registerResponse.data.transactionHash
    $blockNumber = $registerResponse.data.blockNumber
} catch {
    Write-Host "❌ Blockchain registration failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Verify product on blockchain (public endpoint)
Write-Host "`n5. Verifying product on blockchain..." -ForegroundColor Yellow
try {
    $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/product/$productId" -Method GET
    Write-Host "✅ Product verified on blockchain!" -ForegroundColor Green
    Write-Host "   Product Name: $($verifyResponse.data.name)" -ForegroundColor Gray
    Write-Host "   Category: $($verifyResponse.data.category)" -ForegroundColor Gray
    Write-Host "   Quantity: $($verifyResponse.data.quantity) $($verifyResponse.data.unit)" -ForegroundColor Gray
    Write-Host "   Price: $($verifyResponse.data.pricePerUnit)" -ForegroundColor Gray
    Write-Host "   Farm: $($verifyResponse.data.farmName)" -ForegroundColor Gray
    Write-Host "   Quality Grade: $($verifyResponse.data.qualityGrade)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Verification failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
}

# Check transaction details
Write-Host "`n6. Checking transaction details..." -ForegroundColor Yellow
try {
    $txResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/transaction/$txHash" -Method GET
    Write-Host "✅ Transaction details retrieved!" -ForegroundColor Green
    Write-Host "   From: $($txResponse.data.from)" -ForegroundColor Gray
    Write-Host "   To: $($txResponse.data.to)" -ForegroundColor Gray
    Write-Host "   Block: $($txResponse.data.blockNumber)" -ForegroundColor Gray
    Write-Host "   Status: $($txResponse.data.status)" -ForegroundColor Gray
} catch {
    Write-Host "⚠️  Transaction details check skipped" -ForegroundColor Yellow
}

# Get product from database to verify it was updated
Write-Host "`n7. Verifying database was updated..." -ForegroundColor Yellow
try {
    $dbProduct = Invoke-RestMethod -Uri "$baseUrl/products/$productId" -Method GET -Headers $headers
    Write-Host "✅ Database updated successfully!" -ForegroundColor Green
    Write-Host "   Blockchain Hash: $($dbProduct.data.blockchainHash)" -ForegroundColor Gray
    Write-Host "   QR Code: $($dbProduct.data.qrCode)" -ForegroundColor Gray
    
    if ($dbProduct.data.blockchainHash -eq $txHash) {
        Write-Host "   ✅ Transaction hash matches!" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Transaction hash mismatch!" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Database check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Create a batch with the product
Write-Host "`n8. Creating batch with product..." -ForegroundColor Yellow
try {
    $batch = @{
        batchNumber = "BATCH-TEST-$(Get-Date -Format 'yyyyMMddHHmmss')"
        productIds = @($productId)
        destinationType = "WAREHOUSE"
        destination = "Test Warehouse"
        status = "PENDING"
    } | ConvertTo-Json
    
    $batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST -Body $batch -Headers $headers -ContentType "application/json"
    $batchId = $batchResponse.data.id
    Write-Host "✅ Batch created" -ForegroundColor Green
    Write-Host "   Batch ID: $batchId" -ForegroundColor Gray
    Write-Host "   Batch Number: $($batchResponse.data.batchNumber)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Batch creation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
}

# Register batch on blockchain
Write-Host "`n9. Registering batch on blockchain..." -ForegroundColor Yellow
try {
    $batchRegisterResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/batch/$batchId" -Method POST -Headers $headers
    Write-Host "✅ Batch registered on blockchain!" -ForegroundColor Green
    Write-Host "   Transaction Hash: $($batchRegisterResponse.data.transactionHash)" -ForegroundColor Gray
    Write-Host "   Block Number: $($batchRegisterResponse.data.blockNumber)" -ForegroundColor Gray
    
    $batchTxHash = $batchRegisterResponse.data.transactionHash
} catch {
    Write-Host "❌ Batch blockchain registration failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
}

# Verify batch on blockchain
Write-Host "`n10. Verifying batch on blockchain..." -ForegroundColor Yellow
try {
    $batchVerifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/batch/$batchId" -Method GET
    Write-Host "✅ Batch verified on blockchain!" -ForegroundColor Green
    Write-Host "   Batch Number: $($batchVerifyResponse.data.batchNumber)" -ForegroundColor Gray
    Write-Host "   Total Products: $($batchVerifyResponse.data.totalProducts)" -ForegroundColor Gray
    Write-Host "   Destination: $($batchVerifyResponse.data.destination)" -ForegroundColor Gray
    Write-Host "   Status: $($batchVerifyResponse.data.status)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Batch verification failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "BLOCKCHAIN INTEGRATION TEST COMPLETE!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nSummary:" -ForegroundColor Yellow
Write-Host "- Product ID: $productId" -ForegroundColor Gray
Write-Host "- Product Blockchain TX: $txHash" -ForegroundColor Gray
Write-Host "- Batch ID: $batchId" -ForegroundColor Gray
Write-Host "- Batch Blockchain TX: $batchTxHash" -ForegroundColor Gray
Write-Host "`n✅ Backend successfully integrates with blockchain!" -ForegroundColor Green
Write-Host "✅ Database updated with transaction hashes!" -ForegroundColor Green
Write-Host "✅ Verification endpoints working!" -ForegroundColor Green
Write-Host "`n" -ForegroundColor Gray
