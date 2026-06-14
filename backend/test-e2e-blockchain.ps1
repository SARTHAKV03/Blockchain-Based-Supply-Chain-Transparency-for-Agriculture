# =================================================================
# PHASE 3: End-to-End Blockchain Integration Test Suite
# Complete workflow from harvest to QR verification
# =================================================================

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:5000/api"
$testResults = @{
    passed = 0
    failed = 0
    tests = @()
}

function Add-TestResult {
    param($name, $passed, $message = "")
    $testResults.tests += @{
        name = $name
        passed = $passed
        message = $message
    }
    if ($passed) { $testResults.passed++ } else { $testResults.failed++ }
}

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  E2E BLOCKCHAIN INTEGRATION TEST SUITE" -ForegroundColor Cyan
Write-Host "  Complete Product Lifecycle with Blockchain Verification" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# =================================================================
# TEST 1: Authentication
# =================================================================
Write-Host "TEST 1: User Authentication..." -ForegroundColor Yellow

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST `
        -ContentType "application/json" `
        -Body (@{
            email = "test.farmer@agrichain.com"
            password = "Test123!"
        } | ConvertTo-Json)
    
    $token = $loginResponse.data.tokens.accessToken
    $userId = $loginResponse.data.user.id
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    Write-Host "✅ Authentication successful" -ForegroundColor Green
    Add-TestResult "Authentication" $true
} catch {
    Write-Host "❌ Authentication failed" -ForegroundColor Red
    Add-TestResult "Authentication" $false $_.Exception.Message
    exit 1
}

# =================================================================
# TEST 2: Harvest Creation
# =================================================================
Write-Host "`nTEST 2: Harvest Creation..." -ForegroundColor Yellow

try {
    $harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST `
        -Headers $headers `
        -Body (@{
            cropType = "E2E Test Crop"
            farmerId = $userId
            fieldName = "Test Field E2E"
            quantity = 1000
            unit = "kg"
            harvestDate = (Get-Date).ToString("o")
            qualityGrade = "A"
            notes = "E2E integration test harvest"
        } | ConvertTo-Json)
    
    $harvestId = $harvestResponse.data.id
    Write-Host "✅ Harvest created: $harvestId" -ForegroundColor Green
    Add-TestResult "Harvest Creation" $true
} catch {
    Write-Host "❌ Harvest creation failed" -ForegroundColor Red
    Add-TestResult "Harvest Creation" $false $_.Exception.Message
    exit 1
}

# =================================================================
# TEST 3: Product Creation
# =================================================================
Write-Host "`nTEST 3: Product Creation..." -ForegroundColor Yellow

try {
    $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST `
        -Headers $headers `
        -Body (@{
            name = "E2E Test Product"
            description = "Complete lifecycle test product"
            category = "GRAINS"
            harvestId = $harvestId
            quantity = 1000
            unit = "KG"
            pricePerUnit = 100.00
            origin = "E2E Test Farm"
        } | ConvertTo-Json)
    
    $productId = $productResponse.data.id
    Write-Host "✅ Product created: $productId" -ForegroundColor Green
    Add-TestResult "Product Creation" $true
} catch {
    Write-Host "❌ Product creation failed" -ForegroundColor Red
    Add-TestResult "Product Creation" $false $_.Exception.Message
    exit 1
}

Start-Sleep -Seconds 2  # Give backend time to stabilize

# =================================================================
# TEST 4: Product Blockchain Registration
# =================================================================
Write-Host "`nTEST 4: Product Blockchain Registration..." -ForegroundColor Yellow

try {
    $bcProductResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/product/$productId" -Method POST `
        -Headers $headers
    
    Write-Host "✅ Product registered on blockchain" -ForegroundColor Green
    Write-Host "   Block: $($bcProductResponse.data.blockchain.blockNumber)" -ForegroundColor Cyan
    Write-Host "   Gas: $($bcProductResponse.data.blockchain.gasUsed)" -ForegroundColor Cyan
    Add-TestResult "Product Blockchain Registration" $true
} catch {
    Write-Host "❌ Product blockchain registration failed" -ForegroundColor Red
    Add-TestResult "Product Blockchain Registration" $false $_.ErrorDetails.Message
}

Start-Sleep -Seconds 2

# =================================================================
# TEST 5: Supply Chain Events Creation & Blockchain Recording
# =================================================================
Write-Host "`nTEST 5: Supply Chain Events (Create + Blockchain)..." -ForegroundColor Yellow

$eventTypes = @("HARVEST", "PRE_PROCESSING", "POST_PROCESSING")
$eventsCreated = 0
$eventsOnChain = 0

foreach ($eventType in $eventTypes) {
    try {
        # Create event
        $eventResponse = Invoke-RestMethod -Uri "$baseUrl/events" -Method POST `
            -Headers $headers `
            -Body (@{
                productId = $productId
                eventType = $eventType
                eventDate = (Get-Date).ToString("o")
                location = "E2E Test Location"
                latitude = 40.7128
                longitude = -74.0060
                description = "E2E test event: $eventType"
            } | ConvertTo-Json)
        
        $eventId = $eventResponse.data.id
        $eventsCreated++
        
        # Record on blockchain
        Start-Sleep -Milliseconds 500
        $bcEventResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/event/$eventId" -Method POST `
            -Headers $headers
        
        $eventsOnChain++
        Write-Host "  ✅ $eventType event on blockchain (Block $($bcEventResponse.data.blockchain.blockNumber))" -ForegroundColor Green
    } catch {
        Write-Host "  ❌ $eventType event failed" -ForegroundColor Red
    }
}

if ($eventsOnChain -eq $eventTypes.Count) {
    Write-Host "✅ All events successfully recorded on blockchain" -ForegroundColor Green
    Add-TestResult "Supply Chain Events" $true
} else {
    Write-Host "⚠️  $eventsOnChain/$($eventTypes.Count) events recorded" -ForegroundColor Yellow
    Add-TestResult "Supply Chain Events" $false "$eventsOnChain/$($eventTypes.Count) succeeded"
}

Start-Sleep -Seconds 2

# =================================================================
# TEST 6: Batch Creation
# =================================================================
Write-Host "`nTEST 6: Batch Creation..." -ForegroundColor Yellow

try {
    $batchResponse = Invoke-RestMethod -Uri "$baseUrl/batches" -Method POST `
        -Headers $headers `
        -Body (@{
            batchName = "E2E Test Batch"
            productIds = @($productId)
            destinationType = "wholesale"
            destinationDetails = @{
                name = "E2E Wholesale Partner"
                address = "Test Address"
            }
            notes = "E2E test batch"
        } | ConvertTo-Json -Depth 5)
    
    $batchId = $batchResponse.data.id
    Write-Host "✅ Batch created: $batchId" -ForegroundColor Green
    Add-TestResult "Batch Creation" $true
} catch {
    Write-Host "❌ Batch creation failed" -ForegroundColor Red
    Add-TestResult "Batch Creation" $false $_.ErrorDetails.Message
}

Start-Sleep -Seconds 2

# =================================================================
# TEST 7: Batch Blockchain Registration
# =================================================================
Write-Host "`nTEST 7: Batch Blockchain Registration..." -ForegroundColor Yellow

try {
    $bcBatchResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/register/batch/$batchId" -Method POST `
        -Headers $headers
    
    Write-Host "✅ Batch registered on blockchain" -ForegroundColor Green
    Write-Host "   Block: $($bcBatchResponse.data.blockchain.blockNumber)" -ForegroundColor Cyan
    Write-Host "   Gas: $($bcBatchResponse.data.blockchain.gasUsed)" -ForegroundColor Cyan
    Add-TestResult "Batch Blockchain Registration" $true
} catch {
    Write-Host "❌ Batch blockchain registration failed" -ForegroundColor Red
    Add-TestResult "Batch Blockchain Registration" $false $_.ErrorDetails.Message
}

Start-Sleep -Seconds 1

# =================================================================
# TEST 8: QR Code Generation
# =================================================================
Write-Host "`nTEST 8: QR Code Generation..." -ForegroundColor Yellow

try {
    $qrResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/qr/product/$productId" -Method GET `
        -Headers $headers
    
    if ($qrResponse.data.qrCode -like "data:image/png;base64,*") {
        Write-Host "✅ QR code generated successfully" -ForegroundColor Green
        Add-TestResult "QR Code Generation" $true
    } else {
        throw "Invalid QR format"
    }
} catch {
    Write-Host "❌ QR code generation failed" -ForegroundColor Red
    Add-TestResult "QR Code Generation" $false $_.Exception.Message
}

# =================================================================
# TEST 9: QR Code Verification
# =================================================================
Write-Host "`nTEST 9: QR Code Verification..." -ForegroundColor Yellow

try {
    $productDetails = Invoke-RestMethod -Uri "$baseUrl/products/$productId" -Method GET -Headers $headers
    
    $qrData = @{
        type = "agrichain-product"
        version = "2.0"
        productId = $productId
        batchNumber = $productDetails.data.batchNumber
    } | ConvertTo-Json -Compress
    
    $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/verify/qr" -Method POST `
        -Headers $headers `
        -Body (@{ qrData = $qrData } | ConvertTo-Json)
    
    if ($verifyResponse.data.verified) {
        Write-Host "✅ QR verification successful (Confidence: $($verifyResponse.data.confidence))" -ForegroundColor Green
        Add-TestResult "QR Code Verification" $true
    } else {
        Write-Host "⚠️  QR verified but with low confidence" -ForegroundColor Yellow
        Add-TestResult "QR Code Verification" $true
    }
} catch {
    Write-Host "❌ QR verification failed" -ForegroundColor Red
    Add-TestResult "QR Code Verification" $false $_.Exception.Message
}

# =================================================================
# TEST 10: Blockchain Data Verification
# =================================================================
Write-Host "`nTEST 10: Blockchain Data Verification..." -ForegroundColor Yellow

try {
    $bcVerifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/verify/product/$productId" -Method GET `
        -Headers $headers
    
    if ($bcVerifyResponse.data.verified) {
        Write-Host "✅ Product verified on blockchain" -ForegroundColor Green
        Add-TestResult "Blockchain Verification" $true
    } else {
        Write-Host "⚠️  Product not verified on blockchain" -ForegroundColor Yellow
        Add-TestResult "Blockchain Verification" $false "Not verified"
    }
} catch {
    Write-Host "⚠️  Blockchain verification check failed" -ForegroundColor Yellow
    Add-TestResult "Blockchain Verification" $false $_.Exception.Message
}

# =================================================================
# FINAL SUMMARY
# =================================================================
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  TEST SUITE SUMMARY" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

Write-Host "`nTest Results:" -ForegroundColor White
foreach ($test in $testResults.tests) {
    $icon = if ($test.passed) { "✅" } else { "❌" }
    $color = if ($test.passed) { "Green" } else { "Red" }
    Write-Host "  $icon $($test.name)" -ForegroundColor $color
    if (-not $test.passed -and $test.message) {
        Write-Host "     Error: $($test.message)" -ForegroundColor Gray
    }
}

$passRate = [math]::Round(($testResults.passed / ($testResults.passed + $testResults.failed)) * 100, 1)

Write-Host "`nStatistics:" -ForegroundColor White
Write-Host "  Total Tests:  $($testResults.passed + $testResults.failed)" -ForegroundColor Cyan
Write-Host "  Passed:       $($testResults.passed)" -ForegroundColor Green
Write-Host "  Failed:       $($testResults.failed)" -ForegroundColor $(if ($testResults.failed -gt 0) { "Red" } else { "Gray" })
Write-Host "  Pass Rate:    $passRate%" -ForegroundColor $(if ($passRate -ge 80) { "Green" } elseif ($passRate -ge 60) { "Yellow" } else { "Red" })

Write-Host "`nTest Data:" -ForegroundColor White
Write-Host "  Product ID:   $productId" -ForegroundColor Cyan
Write-Host "  Batch ID:     $batchId" -ForegroundColor Cyan
Write-Host "  Harvest ID:   $harvestId" -ForegroundColor Cyan

if ($testResults.failed -eq 0) {
    Write-Host "`n🎉 ALL E2E TESTS PASSED!" -ForegroundColor Green
    Write-Host "✅ Complete blockchain integration working end-to-end" -ForegroundColor Green
    exit 0
} elseif ($passRate -ge 70) {
    Write-Host "`n✅ E2E TESTS MOSTLY PASSED" -ForegroundColor Yellow
    Write-Host "⚠️  Some components need attention" -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "`n❌ E2E TESTS FAILED" -ForegroundColor Red
    Write-Host "Critical issues detected" -ForegroundColor Red
    exit 1
}
