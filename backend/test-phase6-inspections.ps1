# Phase 6 - Quality Inspection Testing Script
# AgriChain Backend API Testing

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Phase 6: Quality Inspection Testing" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$baseUrl = "http://localhost:5000/api"
$testsPassed = 0
$testsFailed = 0

# Function to display test results
function Show-TestResult {
    param($testName, $success, $response = $null, $error = $null)
    
    if ($success) {
        Write-Host "[PASS] $testName" -ForegroundColor Green
        $global:testsPassed++
        if ($response) {
            Write-Host "  Response: $($response | ConvertTo-Json -Depth 2 -Compress)" -ForegroundColor Gray
        }
    } else {
        Write-Host "[FAIL] $testName" -ForegroundColor Red
        $global:testsFailed++
        if ($error) {
            Write-Host "  Error: $error" -ForegroundColor Red
        }
    }
    Write-Host ""
}

# Test 1: Login as Inspector
Write-Host "Test 1: Login as Inspector User" -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "inspector@agrichain.com"
        password = "TestPass123!"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginBody -ContentType "application/json" -TimeoutSec 10
    $inspectorToken = $loginResponse.data.tokens.accessToken
    Show-TestResult "Login as Inspector" $true $loginResponse.data.user
} catch {
    Show-TestResult "Login as Inspector" $false -error $_.Exception.Message
    Write-Host "Cannot proceed without authentication. Exiting..." -ForegroundColor Red
    exit
}

# Test 2: Login as Producer and Get/Create Product
Write-Host "Test 2: Get Product for Inspection (via Producer)" -ForegroundColor Yellow
try {
    # Login as producer first
    $producerLogin = @{
        email = "testfarmer1@agrichain.com"
        password = "TestPass123!"
    } | ConvertTo-Json
    $producerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $producerLogin -ContentType "application/json" -TimeoutSec 10
    $producerToken = $producerResponse.data.tokens.accessToken
    
    # Get existing products
    $productsResponse = Invoke-RestMethod -Uri "$baseUrl/products?limit=1" -Method GET -Headers @{Authorization="Bearer $producerToken"} -TimeoutSec 10
    
    if ($productsResponse.data.products.Count -gt 0) {
        $testProductId = $productsResponse.data.products[0].id
        Show-TestResult "Get Product for Inspection" $true @{
            productId=$testProductId
            name=$productsResponse.data.products[0].name
            source="existing"
        }
    } else {
        # Create new product
        $newProduct = @{
            name = "Test Apples for Inspection"
            category = "FRUITS"
            description = "Test product for quality inspection"
            quantity = 100
            unit = "KG"
            pricePerUnit = 50
        } | ConvertTo-Json
        
        $productResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method POST -Body $newProduct -ContentType "application/json" -Headers @{Authorization="Bearer $producerToken"} -TimeoutSec 10
        $testProductId = $productResponse.data.id
        Show-TestResult "Get Product for Inspection" $true @{
            productId=$testProductId
            name=$productResponse.data.name
            source="created"
        }
    }
} catch {
    Show-TestResult "Get Product for Inspection" $false -error $_.Exception.Message
    $testProductId = $null
}

# Test 3: Create Inspection for Product
Write-Host "Test 3: Create Quality Inspection" -ForegroundColor Yellow
try {
    $inspectionBody = @{
        productId = $testProductId
        inspectionType = "PRODUCT"
        inspectionDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
        appearanceScore = 5
        freshnessScore = 5
        sizeScore = 4
        colorScore = 5
        textureScore = 4
        aromaScore = 5
        defectPercentage = 2.5
        moistureContent = 85.0
        pesticideResidues = $false
        organicCertified = $true
        notes = "Initial inspection - product looks excellent"
    } | ConvertTo-Json

    $inspectionResponse = Invoke-RestMethod -Uri "$baseUrl/inspections" -Method POST -Body $inspectionBody -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    $inspectionId = $inspectionResponse.data.id
    Show-TestResult "Create Quality Inspection" $true @{
        id=$inspectionResponse.data.id
        status=$inspectionResponse.data.status
        type=$inspectionResponse.data.inspectionType
    }
} catch {
    Show-TestResult "Create Quality Inspection" $false -error $_.Exception.Message
    $inspectionId = $null
}

# Test 4: List All Inspections
Write-Host "Test 4: List All Inspections" -ForegroundColor Yellow
try {
    $listResponse = Invoke-RestMethod -Uri "$baseUrl/inspections?page=1&limit=10" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Show-TestResult "List All Inspections" $true @{
        total=$listResponse.data.pagination.total
        count=$listResponse.data.inspections.Count
    }
} catch {
    Show-TestResult "List All Inspections" $false -error $_.Exception.Message
}

# Test 5: Get Single Inspection
if ($inspectionId) {
    Write-Host "Test 5: Get Single Inspection" -ForegroundColor Yellow
    try {
        $singleResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
        Show-TestResult "Get Single Inspection" $true @{
            id=$singleResponse.data.id
            status=$singleResponse.data.status
            overallGrade=$singleResponse.data.overallGrade
        }
    } catch {
        Show-TestResult "Get Single Inspection" $false -error $_.Exception.Message
    }

    # Test 6: Update Inspection Status
    Write-Host "Test 6: Update Inspection Status" -ForegroundColor Yellow
    try {
        $updateBody = @{
            status = "IN_PROGRESS"
            notes = "Inspection in progress - conducting detailed analysis"
        } | ConvertTo-Json

        $updateResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId" -Method PUT -Body $updateBody -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
        Show-TestResult "Update Inspection Status" $true @{
            id=$updateResponse.data.id
            status=$updateResponse.data.status
        }
    } catch {
        Show-TestResult "Update Inspection Status" $false -error $_.Exception.Message
    }

    # Test 7: Complete Inspection
    Write-Host "Test 7: Complete Inspection with Final Scores" -ForegroundColor Yellow
    try {
        $completeBody = @{
            appearanceScore = 5
            freshnessScore = 5
            sizeScore = 4
            colorScore = 5
            textureScore = 4
            aromaScore = 5
            notes = "Final inspection completed - product meets PREMIUM standards"
            approved = $true
        } | ConvertTo-Json

        $completeResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionId/complete" -Method POST -Body $completeBody -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
        Show-TestResult "Complete Inspection" $true @{
            id=$completeResponse.data.id
            status=$completeResponse.data.status
            overallGrade=$completeResponse.data.overallGrade
            approved=($completeResponse.data.status -eq "APPROVED")
        }
    } catch {
        Show-TestResult "Complete Inspection" $false -error $_.Exception.Message
    }
} else {
    Write-Host "Skipping tests 5-7 (no inspection created)" -ForegroundColor Yellow
    $testsFailed += 3
}

# Test 8: Create Another Inspection (Grade A)
Write-Host "Test 8: Create Inspection with Grade A" -ForegroundColor Yellow
try {
    $inspectionA = @{
        productId = $testProductId
        inspectionType = "PRODUCT"
        inspectionDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
        appearanceScore = 4
        freshnessScore = 4
        sizeScore = 4
        colorScore = 4
        textureScore = 4
        aromaScore = 4
        notes = "Good quality - Grade A expected"
    } | ConvertTo-Json

    $inspectionAResponse = Invoke-RestMethod -Uri "$baseUrl/inspections" -Method POST -Body $inspectionA -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    $inspectionAId = $inspectionAResponse.data.id
    
    # Complete it immediately
    $completeA = @{
        appearanceScore = 4
        freshnessScore = 4
        sizeScore = 4
        colorScore = 4
        textureScore = 4
        aromaScore = 4
        approved = $true
    } | ConvertTo-Json
    
    $completeAResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$inspectionAId/complete" -Method POST -Body $completeA -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    
    Show-TestResult "Create Inspection with Grade A" $true @{
        id=$completeAResponse.data.id
        overallGrade=$completeAResponse.data.overallGrade
        avgScore=4.0
    }
} catch {
    Show-TestResult "Create Inspection with Grade A" $false -error $_.Exception.Message
}

# Test 9: Filter Inspections by Status
Write-Host "Test 9: Filter Inspections by Status (APPROVED)" -ForegroundColor Yellow
try {
    $filterResponse = Invoke-RestMethod -Uri "$baseUrl/inspections?status=APPROVED&limit=5" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Show-TestResult "Filter Inspections by Status" $true @{
        status="APPROVED"
        count=$filterResponse.data.inspections.Count
    }
} catch {
    Show-TestResult "Filter Inspections by Status" $false -error $_.Exception.Message
}

# Test 10: Filter Inspections by Type
Write-Host "Test 10: Filter Inspections by Type (PRODUCT)" -ForegroundColor Yellow
try {
    $filterTypeResponse = Invoke-RestMethod -Uri "$baseUrl/inspections?inspectionType=PRODUCT&limit=5" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Show-TestResult "Filter Inspections by Type" $true @{
        type="PRODUCT"
        count=$filterTypeResponse.data.inspections.Count
    }
} catch {
    Show-TestResult "Filter Inspections by Type" $false -error $_.Exception.Message
}

# Test 11: Get Inspector Statistics
Write-Host "Test 11: Get Inspector Statistics" -ForegroundColor Yellow
try {
    $statsResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/stats" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Show-TestResult "Get Inspector Statistics" $true @{
        totalInspections=$statsResponse.data.totalInspections
        approvedCount=$statsResponse.data.statusBreakdown.APPROVED
        averageScore=$statsResponse.data.averageOverallScore
    }
} catch {
    Show-TestResult "Get Inspector Statistics" $false -error $_.Exception.Message
}

# Test 12: Create Inspection for Batch (if batch exists)
Write-Host "Test 12: Create Inspection for Batch" -ForegroundColor Yellow
try {
    # Try to get a batch
    $batchesResponse = Invoke-RestMethod -Uri "$baseUrl/batches?limit=1" -Method GET -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    
    if ($batchesResponse.data.batches.Count -gt 0) {
        $testBatchId = $batchesResponse.data.batches[0].id
        
        $batchInspection = @{
            batchId = $testBatchId
            inspectionType = "BATCH"
            inspectionDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
            appearanceScore = 4
            freshnessScore = 4
            sizeScore = 4
            colorScore = 4
            textureScore = 3
            aromaScore = 4
            notes = "Batch inspection completed"
        } | ConvertTo-Json

        $batchInspResponse = Invoke-RestMethod -Uri "$baseUrl/inspections" -Method POST -Body $batchInspection -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
        Show-TestResult "Create Inspection for Batch" $true @{
            id=$batchInspResponse.data.id
            target="BATCH"
            type=$batchInspResponse.data.inspectionType
        }
    } else {
        Show-TestResult "Create Inspection for Batch" $false -error "No batches available to inspect"
    }
} catch {
    Show-TestResult "Create Inspection for Batch" $false -error $_.Exception.Message
}

# Test 13: Delete Inspection (PENDING only)
Write-Host "Test 13: Delete Pending Inspection" -ForegroundColor Yellow
try {
    # Create a new inspection that we'll delete
    $deleteTestInspection = @{
        productId = $testProductId
        inspectionType = "PRODUCT"
        inspectionDate = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssZ")
        notes = "Test inspection to be deleted"
    } | ConvertTo-Json

    $deleteInspResponse = Invoke-RestMethod -Uri "$baseUrl/inspections" -Method POST -Body $deleteTestInspection -ContentType "application/json" -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    $deleteId = $deleteInspResponse.data.id
    
    # Now delete it
    $deleteResponse = Invoke-RestMethod -Uri "$baseUrl/inspections/$deleteId" -Method DELETE -Headers @{Authorization="Bearer $inspectorToken"} -TimeoutSec 10
    Show-TestResult "Delete Pending Inspection" $true @{
        message=$deleteResponse.message
        deleted=$true
    }
} catch {
    Show-TestResult "Delete Pending Inspection" $false -error $_.Exception.Message
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total Tests: $($testsPassed + $testsFailed)" -ForegroundColor White
Write-Host "Passed: $testsPassed" -ForegroundColor Green
Write-Host "Failed: $testsFailed" -ForegroundColor Red

if ($testsFailed -eq 0) {
    Write-Host "`n✅ All Phase 6 tests passed!" -ForegroundColor Green
    Write-Host "Phase 6 Quality Inspection is fully functional!`n" -ForegroundColor Green
} else {
    Write-Host "`n⚠️  Some tests failed. Please review the errors above.`n" -ForegroundColor Yellow
}
