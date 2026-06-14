# Setup Test Users for Farmer Evaluation
$baseUrl = "http://localhost:5000/api"

Write-Host "`nCreating test users for farmer evaluation testing..." -ForegroundColor Cyan

# Create Inspector
Write-Host "`n1. Creating Inspector user..." -ForegroundColor Yellow
try {
    $inspector = @{
        email = "test.inspector@agrichain.com"
        password = "Test123!"
        firstName = "Test"
        lastName = "Inspector"
        phone = "+1111111111"
        role = "INSPECTOR"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method POST -Body $inspector -ContentType "application/json"
    Write-Host "✅ Inspector created: test.inspector@agrichain.com / Test123!" -ForegroundColor Green
} catch {
    if ($_.Exception.Message -like "*already exists*") {
        Write-Host "✅ Inspector already exists: test.inspector@agrichain.com / Test123!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Create Farmer (Producer)
Write-Host "`n2. Creating Farmer user..." -ForegroundColor Yellow
try {
    $farmer = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
        firstName = "Test"
        lastName = "Farmer"
        phone = "+2222222222"
        role = "PRODUCER"
    } | ConvertTo-Json
    
    $result = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method POST -Body $farmer -ContentType "application/json"
    Write-Host "✅ Farmer created: test.farmer@agrichain.com / Test123!" -ForegroundColor Green
} catch {
    if ($_.Exception.Message -like "*already exists*") {
        Write-Host "✅ Farmer already exists: test.farmer@agrichain.com / Test123!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Test users ready!" -ForegroundColor Green
Write-Host "Inspector: test.inspector@agrichain.com / Test123!" -ForegroundColor Cyan
Write-Host "Farmer:    test.farmer@agrichain.com / Test123!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
