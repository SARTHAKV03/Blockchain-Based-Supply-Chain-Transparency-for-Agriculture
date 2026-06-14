# Simple Phase 7 Test
Write-Host "`n=== PHASE 7 SIMPLE TEST ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Login
Write-Host "[1/3] Login..." -ForegroundColor Yellow
try {
    $loginResp = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body '{"email":"testfarmer1@agrichain.com","password":"TestPass123!"}' `
        -ContentType "application/json" `
        -TimeoutSec 10
    
    $token = $loginResp.data.tokens.accessToken
    Write-Host "      SUCCESS - Token obtained" -ForegroundColor Green
    Write-Host "      User: $($loginResp.data.user.email)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "      FAILED: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Create HARVEST Event
Write-Host "[2/3] Create HARVEST Event..." -ForegroundColor Yellow
try {
    $eventData = @{
        productId = "b149c5bb-53d4-4561-91c2-5c2b250ff813"
        eventType = "HARVEST"
        eventDate = "2024-01-15T08:30:00Z"
        location = "Green Valley Farm - Field A"
        latitude = 34.0522
        longitude = -118.2437
        description = "Fresh organic tomatoes harvested in early morning"
    } | ConvertTo-Json
    
    $eventResp = Invoke-RestMethod -Uri "http://localhost:5000/api/events" `
        -Method POST `
        -Body $eventData `
        -Headers @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        } `
        -TimeoutSec 10
    
    Write-Host "      SUCCESS - Event created!" -ForegroundColor Green
    Write-Host "      Event ID: $($eventResp.data.id)" -ForegroundColor Gray
    Write-Host "      Type: $($eventResp.data.eventType)" -ForegroundColor Gray
    Write-Host "      Status: $($eventResp.data.status)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "      FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "      Response: $errorBody" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 3: List Events
Write-Host "[3/3] List All Events..." -ForegroundColor Yellow
try {
    $listResp = Invoke-RestMethod -Uri "http://localhost:5000/api/events?page=1&limit=5" `
        -Method GET `
        -Headers @{"Authorization" = "Bearer $token"} `
        -TimeoutSec 10
    
    Write-Host "      SUCCESS - Events listed" -ForegroundColor Green
    Write-Host "      Total: $($listResp.data.total)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "      FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host "=== TEST COMPLETE ===" -ForegroundColor Cyan
Write-Host ""
