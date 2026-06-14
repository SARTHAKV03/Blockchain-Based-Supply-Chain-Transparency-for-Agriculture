# Phase 7 Testing Script
Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host " PHASE 7 TESTING" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

$tests = 0
$passed = 0
$failed = 0

# Test 1: Login
$tests++
Write-Host "Test $tests`: Login" -ForegroundColor Yellow
try {
    $resp1 = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body '{"email":"testfarmer1@agrichain.com","password":"TestPass123!"}' `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $data1 = $resp1.Content | ConvertFrom-Json
    $token = $data1.data.tokens.accessToken
    Write-Host "  [PASS] Login successful" -ForegroundColor Green
    Write-Host "  User: $($data1.data.user.email)" -ForegroundColor Gray
    Write-Host "  Token obtained" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
    exit 1
}

Write-Host ""

# Test 2: Create HARVEST Event
$tests++
Write-Host "Test $tests`: Create HARVEST Event" -ForegroundColor Yellow
try {
    $body2 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "HARVEST"
        eventDate = "2024-01-15T08:30:00Z"
        location = "Green Valley Farm - Field A"
        latitude = 34.0522
        longitude = -118.2437
        description = "Fresh organic tomatoes harvested in early morning"
    } | ConvertTo-Json

    $resp2 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body2 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data2 = $resp2.Content | ConvertFrom-Json
    $eventId = $data2.data.id
    Write-Host "  [PASS] HARVEST event created" -ForegroundColor Green
    Write-Host "  Event ID: $eventId" -ForegroundColor Gray
    Write-Host "  Status: $($data2.data.status)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 3: Create PRE_PROCESSING Event
$tests++
Write-Host "Test $tests`: Create PRE_PROCESSING Event" -ForegroundColor Yellow
try {
    $body3 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "PRE_PROCESSING"
        eventDate = "2024-01-15T10:00:00Z"
        location = "Processing Center - Cleaning Station"
        latitude = 34.0533
        longitude = -118.2447
        description = "Washing and sorting tomatoes"
    } | ConvertTo-Json

    $resp3 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body3 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data3 = $resp3.Content | ConvertFrom-Json
    Write-Host "  [PASS] PRE_PROCESSING event created" -ForegroundColor Green
    Write-Host "  Event ID: $($data3.data.id)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 4: Create POST_PROCESSING Event
$tests++
Write-Host "Test $tests`: Create POST_PROCESSING Event" -ForegroundColor Yellow
try {
    $body4 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "POST_PROCESSING"
        eventDate = "2024-01-15T12:00:00Z"
        location = "Processing Center - Quality Control"
        latitude = 34.0533
        longitude = -118.2447
        description = "Quality inspection and grading"
    } | ConvertTo-Json

    $resp4 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body4 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data4 = $resp4.Content | ConvertFrom-Json
    Write-Host "  [PASS] POST_PROCESSING event created" -ForegroundColor Green
    Write-Host "  Event ID: $($data4.data.id)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 5: Create PACKAGING Event
$tests++
Write-Host "Test $tests`: Create PACKAGING Event" -ForegroundColor Yellow
try {
    $body5 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "PACKAGING"
        eventDate = "2024-01-15T14:00:00Z"
        location = "Packaging Facility"
        latitude = 34.0544
        longitude = -118.2457
        description = "Packed in 5kg crates with temperature control"
    } | ConvertTo-Json

    $resp5 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body5 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data5 = $resp5.Content | ConvertFrom-Json
    Write-Host "  [PASS] PACKAGING event created" -ForegroundColor Green
    Write-Host "  Event ID: $($data5.data.id)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 6: Create STORAGE Event
$tests++
Write-Host "Test $tests`: Create STORAGE Event" -ForegroundColor Yellow
try {
    $body6 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "STORAGE"
        eventDate = "2024-01-15T16:00:00Z"
        location = "Cold Storage Warehouse"
        latitude = 34.0555
        longitude = -118.2467
        description = "Stored at 4 degrees C in controlled atmosphere"
    } | ConvertTo-Json

    $resp6 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body6 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data6 = $resp6.Content | ConvertFrom-Json
    Write-Host "  [PASS] STORAGE event created" -ForegroundColor Green
    Write-Host "  Event ID: $($data6.data.id)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 7: Create SHIPPING Event
$tests++
Write-Host "Test $tests`: Create SHIPPING Event" -ForegroundColor Yellow
try {
    $body7 = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "SHIPPING"
        eventDate = "2024-01-16T08:00:00Z"
        location = "Distribution Center"
        latitude = 34.0566
        longitude = -118.2477
        description = "Shipped to retail stores via refrigerated truck"
    } | ConvertTo-Json

    $resp7 = Invoke-WebRequest -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $body7 `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -UseBasicParsing
    
    $data7 = $resp7.Content | ConvertFrom-Json
    Write-Host "  [PASS] SHIPPING event created" -ForegroundColor Green
    Write-Host "  Event ID: $($data7.data.id)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 8: List All Events
$tests++
Write-Host "Test $tests`: List All Events" -ForegroundColor Yellow
try {
    $resp8 = Invoke-WebRequest -Uri "http://localhost:5000/api/events?page=1&limit=10" `
        -Method GET `
        -Headers @{"Authorization" = "Bearer $token"} `
        -UseBasicParsing
    
    $data8 = $resp8.Content | ConvertFrom-Json
    Write-Host "  [PASS] Events listed" -ForegroundColor Green
    Write-Host "  Total: $($data8.data.total)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 9: Get Event Statistics
$tests++
Write-Host "Test $tests`: Get Event Statistics" -ForegroundColor Yellow
try {
    $resp9 = Invoke-WebRequest -Uri "http://localhost:5000/api/events/stats" `
        -Method GET `
        -Headers @{"Authorization" = "Bearer $token"} `
        -UseBasicParsing
    
    $data9 = $resp9.Content | ConvertFrom-Json
    Write-Host "  [PASS] Statistics retrieved" -ForegroundColor Green
    Write-Host "  Total Events: $($data9.data.totalEvents)" -ForegroundColor Gray
    Write-Host "  Pending: $($data9.data.byStatus.PENDING)" -ForegroundColor Gray
    Write-Host "  In Progress: $($data9.data.byStatus.IN_PROGRESS)" -ForegroundColor Gray
    Write-Host "  Completed: $($data9.data.byStatus.COMPLETED)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 10: Get Product Timeline
$tests++
Write-Host "Test $tests`: Get Product Timeline" -ForegroundColor Yellow
try {
    $resp10 = Invoke-WebRequest -Uri "http://localhost:5000/api/events/products/b149c5bb-53d4-4561-91c2-5c2b250ff813/timeline" `
        -Method GET `
        -Headers @{"Authorization" = "Bearer $token"} `
        -UseBasicParsing
    
    $data10 = $resp10.Content | ConvertFrom-Json
    Write-Host "  [PASS] Timeline retrieved" -ForegroundColor Green
    Write-Host "  Product: $($data10.data.product.name)" -ForegroundColor Gray
    Write-Host "  Events: $($data10.data.events.Count)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""

# Test 11: Get Traceability Report
$tests++
Write-Host "Test $tests`: Get Traceability Report" -ForegroundColor Yellow
try {
    $resp11 = Invoke-WebRequest -Uri "http://localhost:5000/api/events/products/b149c5bb-53d4-4561-91c2-5c2b250ff813/trace" `
        -Method GET `
        -Headers @{"Authorization" = "Bearer $token"} `
        -UseBasicParsing
    
    $data11 = $resp11.Content | ConvertFrom-Json
    Write-Host "  [PASS] Traceability report retrieved" -ForegroundColor Green
    Write-Host "  Product: $($data11.data.product.name)" -ForegroundColor Gray
    Write-Host "  Status: $($data11.data.product.status)" -ForegroundColor Gray
    Write-Host "  Supply Chain Events: $($data11.data.supplyChainEvents.Count)" -ForegroundColor Gray
    $passed++
} catch {
    Write-Host "  [FAIL] $($_.Exception.Message)" -ForegroundColor Red
    $failed++
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host " TEST SUMMARY" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Total: $tests" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red
Write-Host ""

if ($failed -eq 0) {
    Write-Host "ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "Phase 7 is working correctly!" -ForegroundColor Green
} else {
    Write-Host "Some tests failed. Please review above." -ForegroundColor Yellow
}
Write-Host ""
