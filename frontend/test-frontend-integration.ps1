param(
    [string]$BaseUrl = "http://localhost:5000/api",
    [string]$FrontendUrl = "http://localhost:3000",
    [string]$TestEmail = $env:AGRCHAIN_TEST_EMAIL,
    [string]$TestPassword = $env:AGRCHAIN_TEST_PASSWORD
)

$ErrorActionPreference = "Stop"
$baseUrl = $BaseUrl.TrimEnd("/")
$testResults = [System.Collections.Generic.List[object]]::new()

function Add-TestResult {
    param(
        [string]$Name,
        [ValidateSet("Passed", "Failed", "Skipped")]
        [string]$Status,
        [string]$Message
    )

    $script:testResults.Add([PSCustomObject]@{
        Name = $Name
        Status = $Status
        Message = $Message
    })
}

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  FRONTEND INTEGRATION QUICK TEST" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# =================================================================
# TEST 1: Frontend Server Status
# =================================================================
Write-Host "TEST 1: Checking Frontend Server..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri $FrontendUrl -Method GET -TimeoutSec 5 -UseBasicParsing
    if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 400) {
        throw "Unexpected HTTP status $($response.StatusCode)."
    }

    Add-TestResult "Frontend server" "Passed" "HTTP $($response.StatusCode)"
    Write-Host "  Frontend is reachable" -ForegroundColor Green
    Write-Host "  Status Code: $($response.StatusCode)" -ForegroundColor Gray
} catch {
    Add-TestResult "Frontend server" "Failed" $_.Exception.Message
    Write-Host "  Frontend not accessible at $FrontendUrl" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
}

# =================================================================
# TEST 2: Backend API Connectivity
# =================================================================
Write-Host "`nTEST 2: Checking Backend API..." -ForegroundColor Yellow

$token = $null
$products = @()
$totalProducts = 0
$events = @()
$totalEvents = 0
$blockchainEvents = 0
$qrResponse = $null
$verifyResponse = $null

if ([string]::IsNullOrWhiteSpace($TestEmail) -or [string]::IsNullOrWhiteSpace($TestPassword)) {
    Add-TestResult "Backend login" "Failed" "Set AGRCHAIN_TEST_EMAIL and AGRCHAIN_TEST_PASSWORD for a disposable local test account."
    Write-Host "  Set AGRCHAIN_TEST_EMAIL and AGRCHAIN_TEST_PASSWORD for a disposable local test account." -ForegroundColor Red
} else {
    try {
        $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST `
            -ContentType "application/json" `
            -Body (@{
                email = $TestEmail
                password = $TestPassword
            } | ConvertTo-Json)

        $token = $loginResponse.data.tokens.accessToken
        if ([string]::IsNullOrWhiteSpace($token)) {
            throw "Login response did not contain an access token."
        }

        Add-TestResult "Backend login" "Passed" "Authenticated."
        Write-Host "  Backend login succeeded" -ForegroundColor Green
    } catch {
        Add-TestResult "Backend login" "Failed" $_.Exception.Message
        Write-Host "  Backend login failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
}

# =================================================================
# TEST 3: Product Data with Blockchain Fields
# =================================================================
Write-Host "`nTEST 3: Checking Product Data Structure..." -ForegroundColor Yellow

if ($token) {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }

    try {
        $productsResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method GET -Headers $headers
        if ($null -eq $productsResponse -or $productsResponse.success -ne $true -or $null -eq $productsResponse.PSObject.Properties["data"]) {
            throw "Products response was unsuccessful or did not contain a data field."
        }

        $products = @($productsResponse.data)
        $totalProducts = $products.Count
        Add-TestResult "Products API" "Passed" "$totalProducts product(s) returned."
        Write-Host "  Products API returned $totalProducts product(s)" -ForegroundColor Green

        if ($totalProducts -gt 0) {
            $sampleProduct = $products[0]
            Write-Host "`n  Sample Product Fields:" -ForegroundColor Cyan
            Write-Host "    Blockchain Hash Present: $([bool]$sampleProduct.blockchainHash)" -ForegroundColor Gray
            Write-Host "    Blockchain Verified: $([bool]$sampleProduct.isBlockchainVerified)" -ForegroundColor Gray
            Write-Host "    QR Code Present: $([bool]$sampleProduct.qrCode)" -ForegroundColor Gray
        }
    } catch {
        Add-TestResult "Products API" "Failed" $_.Exception.Message
        Write-Host "  Products API failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
} else {
    Add-TestResult "Products API" "Skipped" "Login did not provide an access token."
}

# =================================================================
# TEST 4: QR Code Backend Endpoint
# =================================================================
Write-Host "`nTEST 4: Testing QR Code Backend API..." -ForegroundColor Yellow

if ($token -and $totalProducts -gt 0) {
    $testProductId = $products[0].id
    
    try {
        # Correct endpoint is /blockchain/qr/product/:id (GET, not POST)
        $qrResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/qr/product/$testProductId" -Method GET `
            -Headers $headers
        
        if ($qrResponse.success -and -not [string]::IsNullOrWhiteSpace($qrResponse.data.qrCode)) {
            $qrCode = $qrResponse.data.qrCode
            $qrLength = $qrCode.Length
            Add-TestResult "QR code API" "Passed" "QR code returned."
            Write-Host "  QR Code API working" -ForegroundColor Green
            Write-Host "  QR Code generated: $qrLength characters" -ForegroundColor Gray
        } else {
            throw "QR code response was unsuccessful or did not contain a QR code."
        }
    } catch {
        Add-TestResult "QR code API" "Failed" $_.Exception.Message
        Write-Host "  QR Code API failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
} else {
    Add-TestResult "QR code API" "Skipped" "Login failed or no products are available."
    Write-Host "  QR code check skipped: login failed or no products are available." -ForegroundColor Yellow
}

# =================================================================
# TEST 5: Blockchain Verification Endpoint
# =================================================================
Write-Host "`nTEST 5: Testing Blockchain Verification API..." -ForegroundColor Yellow

if ($token -and $totalProducts -gt 0) {
    $testProductId = $products[0].id
    
    try {
        $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/blockchain/verify/product/$testProductId" -Method GET `
            -Headers $headers
        
        if ($null -eq $verifyResponse -or $verifyResponse.success -ne $true) {
            throw "Verification response was unsuccessful."
        }

        Add-TestResult "Blockchain verification API" "Passed" "Verification response returned."
        Write-Host "  Blockchain Verification API working" -ForegroundColor Green
    } catch {
        Add-TestResult "Blockchain verification API" "Failed" $_.Exception.Message
        Write-Host "  Blockchain Verification API failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
} else {
    Add-TestResult "Blockchain verification API" "Skipped" "Login failed or no products are available."
    Write-Host "  Blockchain verification check skipped: login failed or no products are available." -ForegroundColor Yellow
}

# =================================================================
# TEST 6: Events with Blockchain Data
# =================================================================
Write-Host "`nTEST 6: Checking Events with Blockchain Data..." -ForegroundColor Yellow

if ($token) {
    try {
        $eventsResponse = Invoke-RestMethod -Uri "$baseUrl/events" -Method GET -Headers $headers
        if ($null -eq $eventsResponse -or $eventsResponse.success -ne $true -or $null -eq $eventsResponse.PSObject.Properties["data"]) {
            throw "Events response was unsuccessful or did not contain a data field."
        }

        if ($null -eq $eventsResponse.data -or $null -eq $eventsResponse.data.PSObject.Properties["events"]) {
            throw "Events response data did not contain an events field."
        }

        $events = @($eventsResponse.data.events)
        $totalEvents = $events.Count
        $blockchainEvents = @($events | Where-Object { $_.isBlockchainVerified }).Count

        Add-TestResult "Events API" "Passed" "$totalEvents event(s) returned."
        Write-Host "  Events API returned $totalEvents event(s)" -ForegroundColor Green
        Write-Host "  Blockchain-verified events: $blockchainEvents" -ForegroundColor Gray
    } catch {
        Add-TestResult "Events API" "Failed" $_.Exception.Message
        Write-Host "  Events API failed" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
} else {
    Add-TestResult "Events API" "Skipped" "Login did not provide an access token."
    Write-Host "  Events API check skipped: login did not provide an access token." -ForegroundColor Yellow
}

# =================================================================
# SUMMARY
# =================================================================
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  INTEGRATION TEST SUMMARY" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

foreach ($result in $testResults) {
    $color = switch ($result.Status) {
        "Passed" { "Green" }
        "Failed" { "Red" }
        default { "Yellow" }
    }
    Write-Host ("  {0}: {1} - {2}" -f $result.Status.ToUpperInvariant(), $result.Name, $result.Message) -ForegroundColor $color
}

$failedTests = @($testResults | Where-Object { $_.Status -eq "Failed" }).Count
Write-Host "`nProducts in DB: $totalProducts" -ForegroundColor Cyan
Write-Host "Events in DB: $totalEvents" -ForegroundColor Cyan
Write-Host "Blockchain-verified events: $blockchainEvents" -ForegroundColor Cyan

if ($failedTests -gt 0) {
    Write-Host "`nIntegration test failed: $failedTests check(s) failed." -ForegroundColor Red
    exit 1
}

Write-Host "`nIntegration test completed without failures." -ForegroundColor Green
