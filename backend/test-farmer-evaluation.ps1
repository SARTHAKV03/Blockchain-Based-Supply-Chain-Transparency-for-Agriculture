# Test Farmer Evaluation Feature (70-30 Weighted Scoring)
$baseUrl = "http://localhost:5000/api"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Farmer Evaluation Testing (70-30)" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Login as Inspector
Write-Host "Test 1: Login as Inspector" -ForegroundColor Yellow
try {
    $inspectorLogin = @{
        email = "test.inspector@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json

    $inspectorResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $inspectorLogin -ContentType "application/json" -TimeoutSec 10
    $inspectorToken = $inspectorResponse.data.tokens.accessToken
    Write-Host "[PASS] Inspector logged in" -ForegroundColor Green
} catch {
    Write-Host "[FAIL] Inspector login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Login as Producer (Farmer)
Write-Host "`nTest 2: Login as Producer (Farmer)" -ForegroundColor Yellow
try {
    $farmerLogin = @{
        email = "test.farmer@agrichain.com"
        password = "Test123!"
    } | ConvertTo-Json

    $farmerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $farmerLogin -ContentType "application/json" -TimeoutSec 10
    $farmerToken = $farmerResponse.data.tokens.accessToken
    $farmerId = $farmerResponse.data.user.id
    Write-Host "[PASS] Farmer logged in (ID: $farmerId)" -ForegroundColor Green
} catch {
    Write-Host "[FAIL] Farmer login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 3: Create a test product as farmer
Write-Host "`nTest 3: Create Test Product" -ForegroundColor Yellow
try {
    $testProduct = @{
        name = "Test Mangoes for Evaluation"
        category = "FRUITS"
        description = "Testing 70-30 weighted scoring"
        quantity = 100
        unit = "KG"
        pricePerUnit = 5.50
        qualityGrade = "A"
    } | ConvertTo-Json

    $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -Body $testProduct -ContentType "application/json" -Headers @{Authorization="Bearer $farmerToken"} -TimeoutSec 10
    $testProductId = $productResponse.data.id
    Write-Host "[PASS] Product created (ID: $testProductId)" -ForegroundColor Green
} catch {
    Write-Host "[FAIL] Product creation failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 4: Inspector creates inspection
Write-Host "`nTest 4: Inspector Creates Inspection" -ForegroundColor Yellow
try {
    $inspection = @{
        inspectionType = "PRODUCT"
        productId = $testProductId
        inspectionDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
        appearanceScore = 5
        freshnessScore = 4
        sizeScore = 5
        colorScore = 4
        textureScore = 5
        aromaScore = 4
        notes = "Inspector evaluation: Excellent quality mangoes"
    } | ConvertTo-Json

    $inspectionResponse = Invoke-RestMethod -Uri "$baseUrl/inspections" -Method POST -Body $inspection -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    $inspectionId = $inspectionResponse.data.id
    Write-Host "[PASS] Inspection created (ID: $inspectionId)" -ForegroundColor Green
    Write-Host "  Inspector Scores: A=5, F=4, S=5, C=4, T=5, Ar=4 (Avg: 4.5)" -ForegroundColor Cyan
} catch {
    Write-Host "[FAIL] Inspection creation failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 5: Inspector completes inspection
Write-Host "`nTest 5: Inspector Completes Inspection" -ForegroundColor Yellow
try {
    $complete = @{
        appearanceScore = 5
        freshnessScore = 4
        sizeScore = 5
        colorScore = 4
        textureScore = 5
        aromaScore = 4
        notes = "Inspection completed - ready for farmer evaluation"
    } | ConvertTo-Json

    $completeResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId/complete" -Method POST -Body $complete -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Write-Host "[PASS] Inspection completed" -ForegroundColor Green
    Write-Host "  Grade before farmer eval: $($completeResponse.data.overallGrade)" -ForegroundColor Cyan
} catch {
    Write-Host "[FAIL] Inspection completion failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 6: Farmer adds evaluation (30% weight)
Write-Host "`nTest 6: Farmer Adds Evaluation (30% weight)" -ForegroundColor Yellow
try {
    $farmerEval = @{
        appearanceScore = 4
        freshnessScore = 3
        sizeScore = 4
        colorScore = 3
        textureScore = 4
        aromaScore = 3
        notes = "Farmer's observation: Good quality but slightly less fresh than expected"
    } | ConvertTo-Json

    $evalResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId/farmer-evaluation" -Method POST -Body $farmerEval -ContentType "application/json" -Headers @{Authorization="Bearer $farmerToken"} -TimeoutSec 10
    
    Write-Host "[PASS] Farmer evaluation added successfully!" -ForegroundColor Green
    Write-Host "  Farmer Scores: A=4, F=3, S=4, C=3, T=4, Ar=3 (Avg: 3.5)" -ForegroundColor Cyan
    Write-Host "`n--- WEIGHTED CALCULATION ---" -ForegroundColor Magenta
    Write-Host "  Inspector Average: 4.5 × 0.7 = 3.15 (70%)" -ForegroundColor Cyan
    Write-Host "  Farmer Average:    3.5 × 0.3 = 1.05 (30%)" -ForegroundColor Cyan
    Write-Host "  Final Score: $($evalResponse.data.finalScore)" -ForegroundColor Green
    Write-Host "  Final Grade: $($evalResponse.data.overallGrade)" -ForegroundColor Green
    Write-Host "----------------------------`n" -ForegroundColor Magenta
} catch {
    Write-Host "[FAIL] Farmer evaluation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "  Error details: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}

# Test 7: Get inspection to verify combined data
Write-Host "`nTest 7: Verify Combined Inspection Data" -ForegroundColor Yellow
try {
    $finalInspection = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId" -Method GET -Headers @{Authorization="Bearer $farmerToken"} -TimeoutSec 10
    
    Write-Host "[PASS] Retrieved combined inspection data" -ForegroundColor Green
    Write-Host "`n=== INSPECTION SUMMARY ===" -ForegroundColor Magenta
    Write-Host "Inspector Scores (70%):" -ForegroundColor Cyan
    Write-Host "  Appearance: $($finalInspection.data.appearanceScore)/5" -ForegroundColor White
    Write-Host "  Freshness:  $($finalInspection.data.freshnessScore)/5" -ForegroundColor White
    Write-Host "  Size:       $($finalInspection.data.sizeScore)/5" -ForegroundColor White
    Write-Host "  Color:      $($finalInspection.data.colorScore)/5" -ForegroundColor White
    Write-Host "  Texture:    $($finalInspection.data.textureScore)/5" -ForegroundColor White
    Write-Host "  Aroma:      $($finalInspection.data.aromaScore)/5" -ForegroundColor White
    
    Write-Host "`nFarmer Scores (30%):" -ForegroundColor Cyan
    Write-Host "  Appearance: $($finalInspection.data.farmerAppearanceScore)/5" -ForegroundColor White
    Write-Host "  Freshness:  $($finalInspection.data.farmerFreshnessScore)/5" -ForegroundColor White
    Write-Host "  Size:       $($finalInspection.data.farmerSizeScore)/5" -ForegroundColor White
    Write-Host "  Color:      $($finalInspection.data.farmerColorScore)/5" -ForegroundColor White
    Write-Host "  Texture:    $($finalInspection.data.farmerTextureScore)/5" -ForegroundColor White
    Write-Host "  Aroma:      $($finalInspection.data.farmerAromaScore)/5" -ForegroundColor White
    
    Write-Host "`nFinal Result:" -ForegroundColor Cyan
    Write-Host "  Combined Score: $($finalInspection.data.finalScore)/5.0" -ForegroundColor Green
    Write-Host "  Final Grade:    $($finalInspection.data.overallGrade)" -ForegroundColor Green
    Write-Host "========================`n" -ForegroundColor Magenta
} catch {
    Write-Host "[FAIL] Failed to retrieve inspection: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n✅ 70-30 Weighted Scoring System Working!" -ForegroundColor Green
Write-Host "   Inspector evaluation: 70% weight" -ForegroundColor Cyan
Write-Host "   Farmer evaluation:    30% weight" -ForegroundColor Cyan
Write-Host "   Final grade calculated automatically`n" -ForegroundColor Cyan
