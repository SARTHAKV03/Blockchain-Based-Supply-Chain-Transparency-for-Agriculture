# Quick test for address creation endpoint

$baseUrl = "http://localhost:5000/api"

Write-Host "Creating test user..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$email = "quicktest$timestamp@test.com"

$regBody = @{
    email = $email
    password = "Test123!"
    firstName = "Quick"
    lastName = "Test"
    phone = "1234567890"
    role = "CONSUMER"
} | ConvertTo-Json

try {
    $reg = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $regBody -ContentType "application/json" -TimeoutSec 10
    Write-Host "Registration successful" -ForegroundColor Green
} catch {
    Write-Host "Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "Logging in..." -ForegroundColor Yellow
$loginBody = @{
    email = $email
    password = "Test123!"
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json" -TimeoutSec 10
    $token = $login.data.tokens.accessToken
    Write-Host "Login successful. Token: $($token.Substring(0,20))..." -ForegroundColor Green
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "Creating delivery address..." -ForegroundColor Yellow
$headers = @{ "Authorization" = "Bearer $token" }
$addrBody = @{
    fullName = "Quick Test"
    phone = "9876543210"
    email = "quick@test.com"
    addressLine1 = "123 Main Street"
    city = "Mumbai"
    state = "Maharashtra"
    zipCode = "400001"
    addressType = "HOME"
    isDefault = $true
} | ConvertTo-Json

try {
    Write-Host "Sending request..." -ForegroundColor Gray
    $addr = Invoke-RestMethod -Uri "$baseUrl/delivery-addresses" -Method Post -Body $addrBody -ContentType "application/json" -Headers $headers -TimeoutSec 10
    Write-Host "Address created successfully: $($addr.address.id)" -ForegroundColor Green
} catch {
    Write-Host "Address creation failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "Details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    exit 1
}

Write-Host "`nTest completed successfully!" -ForegroundColor Green
