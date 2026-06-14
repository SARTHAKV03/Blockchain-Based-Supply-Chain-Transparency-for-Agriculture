# =================================================================
# PHASE 4: Concurrent Transaction Stress Testing
# Tests NonceManager under heavy concurrent load
# =================================================================

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:5000/api"

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  CONCURRENT TRANSACTION STRESS TEST" -ForegroundColor Cyan
Write-Host "  Testing NonceManager Under Heavy Load" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# =================================================================
# SETUP: Authentication
# =================================================================
Write-Host "SETUP: Authenticating..." -ForegroundColor Yellow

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

Write-Host "✅ Authenticated" -ForegroundColor Green

# =================================================================
# STEP 1: Create Test Products (Sequential)
# =================================================================
Write-Host "`nSTEP 1: Creating Test Products..." -ForegroundColor Yellow

# Create one harvest for all products
$harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST `
    -Headers $headers `
    -Body (@{
        cropType = "Stress Test Crop"
        farmerId = $userId
        fieldName = "Stress Test Field"
        quantity = 10000
        unit = "kg"
        harvestDate = (Get-Date).ToString("o")
        qualityGrade = "A"
        notes = "Stress test harvest"
    } | ConvertTo-Json)

$harvestId = $harvestResponse.data.id
Write-Host "  ✅ Harvest created: $harvestId" -ForegroundColor Green

# Create multiple products
$productCount = 5
$productIds = @()

for ($i = 1; $i -le $productCount; $i++) {
    try {
        $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST `
            -Headers $headers `
            -Body (@{
                name = "Stress Test Product $i"
                description = "Concurrent transaction test product #$i"
                category = "GRAINS"
                harvestId = $harvestId
                quantity = 100
                unit = "KG"
                pricePerUnit = 50.00
                origin = "Stress Test Farm"
            } | ConvertTo-Json)
        
        $productIds += $productResponse.data.id
        Write-Host "  ✅ Product $i created: $($productResponse.data.id)" -ForegroundColor Green
        Start-Sleep -Milliseconds 200
    } catch {
        Write-Host "  ❌ Product $i failed" -ForegroundColor Red
    }
}

Write-Host "`n✅ Created $($productIds.Count)/$productCount products" -ForegroundColor Green
Start-Sleep -Seconds 2

# =================================================================
# STEP 2: Concurrent Event Creation and Recording
# =================================================================
Write-Host "`nSTEP 2: Creating Supply Chain Events..." -ForegroundColor Yellow

# Create events for each product
$allEventIds = @()
$eventTypes = @("HARVEST", "PRE_PROCESSING", "POST_PROCESSING", "PACKAGING", "STORAGE")

foreach ($prodId in $productIds) {
    foreach ($eventType in $eventTypes) {
        try {
            $eventResponse = Invoke-RestMethod -Uri "$baseUrl/events" -Method POST `
                -Headers $headers `
                -Body (@{
                    productId = $prodId
                    eventType = $eventType
                    eventDate = (Get-Date).ToString("o")
                    location = "Stress Test Location"
                    latitude = 40.7128
                    longitude = -74.0060
                    description = "Stress test event: $eventType"
                    performedBy = $userId
                } | ConvertTo-Json)
            
            $allEventIds += $eventResponse.data.id
        } catch {
            Write-Host "  ⚠️  Event creation failed: $eventType for product $($prodId.Substring(0,8))" -ForegroundColor Yellow
        }
    }
}

Write-Host "  ✅ Created $($allEventIds.Count) events for $($productIds.Count) products" -ForegroundColor Green
Start-Sleep -Seconds 2

# =================================================================
# STEP 3: Concurrent Event Blockchain Recording
# =================================================================
Write-Host "`nSTEP 3: Concurrent Event Blockchain Recording..." -ForegroundColor Yellow
Write-Host "  Testing NonceManager with $($allEventIds.Count) simultaneous event recordings..." -ForegroundColor Cyan

$jobs = @()
$startTime = Get-Date

foreach ($eventId in $allEventIds) {
    $job = Start-Job -ScriptBlock {
        param($baseUrl, $token, $eventId)
        
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        try {
            $response = Invoke-RestMethod -Uri "$baseUrl/blockchain/event/$eventId" -Method POST `
                -Headers $headers
            
            return @{
                success = $true
                eventId = $eventId
                block = $response.data.blockchain.blockNumber
                gas = $response.data.blockchain.gasUsed
                txHash = $response.data.blockchain.txHash
            }
        } catch {
            $errorDetails = $_.ErrorDetails.Message
            if (-not $errorDetails) {
                $errorDetails = $_.Exception.Message
            }
            return @{
                success = $false
                eventId = $eventId
                error = $errorDetails
            }
        }
    } -ArgumentList $baseUrl, $token, $eventId
    
    $jobs += $job
}

# Wait for all jobs to complete
Write-Host "  Waiting for $($jobs.Count) concurrent event recordings..." -ForegroundColor Gray
$results = $jobs | Wait-Job | Receive-Job
$jobs | Remove-Job

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

$successCount = ($results | Where-Object { $_.success }).Count
$failedCount = ($results | Where-Object { -not $_.success }).Count

Write-Host "`n  Results:" -ForegroundColor White
Write-Host "    Duration: $([math]::Round($duration, 2)) seconds" -ForegroundColor Cyan
Write-Host "    Successful: $successCount" -ForegroundColor Green
Write-Host "    Failed: $failedCount" -ForegroundColor $(if ($failedCount -gt 0) { "Red" } else { "Gray" })
Write-Host "    Transaction Rate: $([math]::Round($successCount / $duration, 2)) tx/sec" -ForegroundColor Cyan

# Show sample successful transactions
$successful = $results | Where-Object { $_.success }
if ($successful) {
    $sampleSize = [Math]::Min(5, $successful.Count)
    Write-Host "`n  Sample Successful Transactions ($sampleSize of $($successful.Count)):" -ForegroundColor Green
    for ($i = 0; $i -lt $sampleSize; $i++) {
        $result = $successful[$i]
        Write-Host "    ✅ Event $($result.eventId.Substring(0,8))... → Block $($result.block), Gas: $($result.gas)" -ForegroundColor Green
    }
    if ($successful.Count -gt $sampleSize) {
        Write-Host "    ... and $($successful.Count - $sampleSize) more successful transactions" -ForegroundColor Gray
    }
}

# Show failed transactions
$failed = $results | Where-Object { -not $_.success }
if ($failed) {
    Write-Host "`n  Failed Transactions:" -ForegroundColor Red
    foreach ($result in $failed) {
        $errorShort = if ($result.error.Length -gt 100) { $result.error.Substring(0, 100) + "..." } else { $result.error }
        Write-Host "    ❌ Event $($result.eventId.Substring(0,8))..." -ForegroundColor Red
        Write-Host "       Error: $errorShort" -ForegroundColor Gray
    }
}

# Check for nonce errors
$nonceErrors = ($failed | Where-Object { $_.error -like "*nonce*" }).Count
if ($nonceErrors -gt 0) {
    Write-Host "`n  ⚠️  $nonceErrors transactions failed due to nonce issues" -ForegroundColor Yellow
    Write-Host "      NonceManager may need tuning for concurrent transactions" -ForegroundColor Yellow
}

# =================================================================
# FINAL SUMMARY
# =================================================================
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  STRESS TEST SUMMARY" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

$totalTests = $successCount + $failedCount
$passRate = if ($totalTests -gt 0) { [math]::Round(($successCount / $totalTests) * 100, 1) } else { 0 }

Write-Host "`nConcurrent Event Recording:" -ForegroundColor White
Write-Host "  Events Created: $($allEventIds.Count)" -ForegroundColor Cyan
Write-Host "  Events Recorded on Blockchain: $successCount/$totalTests" -ForegroundColor $(if ($successCount -eq $totalTests) { "Green" } else { "Yellow" })
Write-Host "  Nonce Conflicts: $nonceErrors" -ForegroundColor $(if ($nonceErrors -eq 0) { "Green" } else { "Red" })
Write-Host "  Transaction Rate: $([math]::Round($successCount / $duration, 2)) tx/sec" -ForegroundColor Cyan

Write-Host "`nOverall Statistics:" -ForegroundColor White
Write-Host "  Total Transactions: $totalTests" -ForegroundColor Cyan
Write-Host "  Successful: $successCount" -ForegroundColor Green
Write-Host "  Failed: $failedCount" -ForegroundColor $(if ($failedCount -gt 0) { "Red" } else { "Gray" })
Write-Host "  Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 90) { "Green" } elseif ($passRate -ge 70) { "Yellow" } else { "Red" })

Write-Host "`nNonceManager Performance:" -ForegroundColor White
if ($nonceErrors -eq 0 -and $passRate -ge 90) {
    Write-Host "  ✅ EXCELLENT - No nonce conflicts detected!" -ForegroundColor Green
    Write-Host "  NonceManager handling concurrent transactions correctly" -ForegroundColor Green
} elseif ($nonceErrors -eq 0 -and $passRate -ge 70) {
    Write-Host "  ✅ GOOD - No nonce conflicts" -ForegroundColor Green
    Write-Host "  Some transactions failed for other reasons" -ForegroundColor Yellow
} elseif ($nonceErrors -gt 0 -and $nonceErrors -lt 3) {
    Write-Host "  ⚠️  ACCEPTABLE - Minor nonce conflicts ($nonceErrors)" -ForegroundColor Yellow
    Write-Host "  NonceManager working but could be improved" -ForegroundColor Yellow
} else {
    Write-Host "  ❌ NEEDS ATTENTION - Multiple nonce conflicts ($nonceErrors)" -ForegroundColor Red
    Write-Host "  NonceManager may need tuning or lock mechanism" -ForegroundColor Red
}

if ($passRate -ge 80) {
    Write-Host "`n🎉 STRESS TEST PASSED!" -ForegroundColor Green
    Write-Host "✅ System handles concurrent transactions acceptably" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n⚠️  STRESS TEST NEEDS IMPROVEMENT" -ForegroundColor Yellow
    Write-Host "System struggles with concurrent load" -ForegroundColor Yellow
    exit 1
}
