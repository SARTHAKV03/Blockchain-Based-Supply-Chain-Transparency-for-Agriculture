# =================================================================
# Progressive Concurrency Test - Find NonceManager Breaking Point
# Tests with 5, 10, 15, 20 concurrent transactions
# =================================================================

$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:5000/api"

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  PROGRESSIVE CONCURRENCY TEST" -ForegroundColor Cyan
Write-Host "  Finding NonceManager Breaking Point" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# Authentication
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

Write-Host "✅ Authenticated`n" -ForegroundColor Green

# Create harvest
$harvestResponse = Invoke-RestMethod -Uri "$baseUrl/harvests" -Method POST `
    -Headers $headers `
    -Body (@{
        cropType = "Progressive Test Crop"
        farmerId = $userId
        fieldName = "Progressive Test Field"
        quantity = 10000
        unit = "kg"
        harvestDate = (Get-Date).ToString("o")
        qualityGrade = "A"
        notes = "Progressive concurrency test"
    } | ConvertTo-Json)

$harvestId = $harvestResponse.data.id

# Create products
$productCount = 20
$productIds = @()

Write-Host "Creating $productCount test products..." -ForegroundColor Yellow
for ($i = 1; $i -le $productCount; $i++) {
    try {
        $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST `
            -Headers $headers `
            -Body (@{
                name = "Progressive Test Product $i"
                description = "Test product #$i"
                category = "GRAINS"
                harvestId = $harvestId
                quantity = 100
                unit = "KG"
                pricePerUnit = 50.00
                origin = "Test Farm"
            } | ConvertTo-Json)
        
        $productIds += $productResponse.data.id
        Start-Sleep -Milliseconds 100
    } catch {
        Write-Host "  ⚠️  Product $i creation failed" -ForegroundColor Yellow
    }
}

Write-Host "✅ Created $($productIds.Count) products`n" -ForegroundColor Green

# Create events for all products
$allEventIds = @()
$eventTypes = @("HARVEST", "PRE_PROCESSING")

Write-Host "Creating events..." -ForegroundColor Yellow
foreach ($prodId in $productIds) {
    foreach ($eventType in $eventTypes) {
        try {
            $eventResponse = Invoke-RestMethod -Uri "$baseUrl/events" -Method POST `
                -Headers $headers `
                -Body (@{
                    productId = $prodId
                    eventType = $eventType
                    eventDate = (Get-Date).ToString("o")
                    location = "Test Location"
                    latitude = 40.7128
                    longitude = -74.0060
                    description = "Progressive test: $eventType"
                    performedBy = $userId
                } | ConvertTo-Json)
            
            $allEventIds += $eventResponse.data.id
        } catch {
            # Silent fail
        }
    }
}

Write-Host "✅ Created $($allEventIds.Count) events`n" -ForegroundColor Green

# Test different concurrency levels
$concurrencyLevels = @(5, 10, 15, 20)
$allResults = @()

foreach ($level in $concurrencyLevels) {
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  TESTING: $level Concurrent Transactions" -ForegroundColor Cyan
    Write-Host "============================================================`n" -ForegroundColor Cyan
    
    # Take subset of events
    $testEvents = $allEventIds[0..([Math]::Min($level - 1, $allEventIds.Count - 1))]
    
    # Launch concurrent jobs
    $jobs = @()
    $startTime = Get-Date
    
    foreach ($eventId in $testEvents) {
        $job = Start-Job -ScriptBlock {
            param($baseUrl, $token, $eventId)
            
            $headers = @{
                "Authorization" = "Bearer $token"
                "Content-Type" = "application/json"
            }
            
            try {
                $response = Invoke-RestMethod -Uri "$baseUrl/blockchain/event/$eventId" -Method POST `
                    -Headers $headers -TimeoutSec 60
                
                return @{
                    success = $true
                    eventId = $eventId
                    block = $response.data.blockchain.blockNumber
                    gas = $response.data.blockchain.gasUsed
                }
            } catch {
                $errorMsg = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
                return @{
                    success = $false
                    eventId = $eventId
                    error = $errorMsg
                }
            }
        } -ArgumentList $baseUrl, $token, $eventId
        
        $jobs += $job
    }
    
    # Wait for all jobs
    Write-Host "Waiting for $($jobs.Count) concurrent transactions..." -ForegroundColor Gray
    $results = $jobs | Wait-Job | Receive-Job
    $jobs | Remove-Job
    
    $endTime = Get-Date
    $duration = ($endTime - $startTime).TotalSeconds
    
    $successCount = ($results | Where-Object { $_.success }).Count
    $failedCount = ($results | Where-Object { -not $_.success }).Count
    $nonceErrors = ($results | Where-Object { (-not $_.success) -and ($_.error -like "*nonce*" -or $_.error -like "*-32000*") }).Count
    
    $passRate = if ($testEvents.Count -gt 0) { [math]::Round(($successCount / $testEvents.Count) * 100, 1) } else { 0 }
    $txRate = if ($duration -gt 0) { [math]::Round($successCount / $duration, 2) } else { 0 }
    
    # Store results
    $result = @{
        level = $level
        total = $testEvents.Count
        successful = $successCount
        failed = $failedCount
        nonceErrors = $nonceErrors
        passRate = $passRate
        duration = $duration
        txRate = $txRate
    }
    $allResults += $result
    
    # Display results
    Write-Host "`nResults:" -ForegroundColor White
    Write-Host "  Successful: $successCount/$($testEvents.Count)" -ForegroundColor $(if ($successCount -eq $testEvents.Count) { "Green" } else { "Yellow" })
    Write-Host "  Failed: $failedCount (Nonce errors: $nonceErrors)" -ForegroundColor $(if ($failedCount -gt 0) { "Red" } else { "Gray" })
    Write-Host "  Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 80) { "Green" } elseif ($passRate -ge 60) { "Yellow" } else { "Red" })
    Write-Host "  Duration: $([math]::Round($duration, 2))s" -ForegroundColor Cyan
    Write-Host "  TX Rate: $txRate tx/sec`n" -ForegroundColor Cyan
    
    # Show sample errors if any
    $failedResults = $results | Where-Object { -not $_.success }
    if ($failedResults) {
        Write-Host "Sample Errors:" -ForegroundColor Red
        $sampleErrors = $failedResults | Select-Object -First 2
        foreach ($err in $sampleErrors) {
            $errorShort = if ($err.error.Length -gt 150) { $err.error.Substring(0, 150) + "..." } else { $err.error }
            Write-Host "  Event $($err.eventId.Substring(0,8)): $errorShort" -ForegroundColor Gray
        }
        Write-Host ""
    }
    
    # Remove used events from pool
    $allEventIds = $allEventIds | Where-Object { $_ -notin $testEvents }
    
    # Wait before next test
    Start-Sleep -Seconds 3
}

# =================================================================
# FINAL ANALYSIS
# =================================================================
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  PROGRESSIVE CONCURRENCY ANALYSIS" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

Write-Host "Results Summary:" -ForegroundColor White
Write-Host ""
Write-Host "Concurrency | Success | Failed | Pass Rate | Nonce Errors" -ForegroundColor Cyan
Write-Host "------------|---------|--------|-----------|-------------" -ForegroundColor Cyan

foreach ($result in $allResults) {
    $statusColor = if ($result.passRate -ge 90) { "Green" } elseif ($result.passRate -ge 70) { "Yellow" } else { "Red" }
    $line = "{0,11} | {1,7} | {2,6} | {3,8}% | {4,12}" -f `
        $result.level, `
        "$($result.successful)/$($result.total)", `
        $result.failed, `
        $result.passRate, `
        $result.nonceErrors
    Write-Host $line -ForegroundColor $statusColor
}

# Find optimal concurrency level
$optimal = $allResults | Where-Object { $_.passRate -ge 90 } | Sort-Object -Property level -Descending | Select-Object -First 1
$acceptable = $allResults | Where-Object { $_.passRate -ge 70 } | Sort-Object -Property level -Descending | Select-Object -First 1

Write-Host "`nRecommendations:" -ForegroundColor White

if ($optimal) {
    Write-Host "  ✅ Optimal Concurrency: $($optimal.level) transactions" -ForegroundColor Green
    Write-Host "     $($optimal.passRate)% success rate with $($optimal.nonceErrors) nonce errors" -ForegroundColor Green
} elseif ($acceptable) {
    Write-Host "  ⚠️  Acceptable Concurrency: $($acceptable.level) transactions" -ForegroundColor Yellow
    Write-Host "     $($acceptable.passRate)% success rate with $($acceptable.nonceErrors) nonce errors" -ForegroundColor Yellow
} else {
    Write-Host "  ❌ System struggles even with minimal concurrency" -ForegroundColor Red
    Write-Host "     Consider implementing transaction queue or mutex" -ForegroundColor Red
}

# Performance assessment
$validResults = $allResults | Where-Object { $_.txRate -is [double] }
if ($validResults) {
    $avgTxRate = ($validResults | Measure-Object -Property txRate -Average).Average
    Write-Host "`n  Average Transaction Rate: $([math]::Round($avgTxRate, 2)) tx/sec" -ForegroundColor Cyan
}

if ($optimal -and $optimal.level -ge 10) {
    Write-Host "`n🎉 NonceManager Performance: EXCELLENT" -ForegroundColor Green
    Write-Host "   Can handle 10+ concurrent transactions reliably" -ForegroundColor Green
    exit 0
} elseif ($acceptable -and $acceptable.level -ge 5) {
    Write-Host "`n✅ NonceManager Performance: GOOD" -ForegroundColor Green
    Write-Host "   Can handle 5+ concurrent transactions acceptably" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n⚠️  NonceManager Performance: NEEDS IMPROVEMENT" -ForegroundColor Yellow
    Write-Host "   Consider adding transaction queue for production" -ForegroundColor Yellow
    exit 1
}
