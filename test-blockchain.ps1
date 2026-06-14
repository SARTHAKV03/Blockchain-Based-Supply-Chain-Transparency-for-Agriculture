# AgriChain Blockchain Testing Script (PowerShell)
# This script guides you through testing the blockchain integration

Write-Host "================================" -ForegroundColor Cyan
Write-Host "AgriChain Blockchain Test Suite" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Compile Contracts
Write-Host "[1/6] Compiling Smart Contracts..." -ForegroundColor Yellow
Set-Location "blockchain"
$compileResult = npx hardhat compile
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Contracts compiled successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Contract compilation failed!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Run Smart Contract Tests
Write-Host "[2/6] Running Smart Contract Unit Tests (88 tests)..." -ForegroundColor Yellow
$testResult = npx hardhat test
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ All smart contract tests passed!" -ForegroundColor Green
} else {
    Write-Host "✗ Some tests failed!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 3: Instructions for Hardhat Node
Write-Host "[3/6] Local Blockchain Setup" -ForegroundColor Yellow
Write-Host "Open a NEW terminal and run:" -ForegroundColor Cyan
Write-Host "  cd blockchain" -ForegroundColor White
Write-Host "  npx hardhat node" -ForegroundColor White
Write-Host ""
Write-Host "Press Enter when Hardhat node is running..." -ForegroundColor Yellow
Read-Host

# Test 4: Deploy Contracts
Write-Host "[4/6] Deploying Contracts to Local Network..." -ForegroundColor Yellow
$deployResult = npx hardhat run scripts/deploy.ts --network localhost
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Contracts deployed successfully!" -ForegroundColor Green
} else {
    Write-Host "✗ Deployment failed!" -ForegroundColor Red
    Write-Host "Make sure Hardhat node is running in another terminal" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Test 5: Backend Setup
Write-Host "[5/6] Backend Integration Test Setup" -ForegroundColor Yellow
Write-Host "Open a NEW terminal and run:" -ForegroundColor Cyan
Write-Host "  cd backend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Press Enter when backend is running..." -ForegroundColor Yellow
Read-Host

# Test 6: Run Integration Tests
Write-Host "[6/6] Running Backend Integration Tests..." -ForegroundColor Yellow
Set-Location "..\backend"
$backendTestResult = npm test
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ All integration tests passed!" -ForegroundColor Green
} else {
    Write-Host "✗ Some tests failed!" -ForegroundColor Red
}
Write-Host ""

# Summary
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Test Suite Complete!" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✓ Smart contract tests passed" -ForegroundColor Green
Write-Host "✓ Contracts deployed to local network" -ForegroundColor Green
Write-Host "✓ Backend integration tests completed" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Test API endpoints with Postman/cURL" -ForegroundColor White
Write-Host "2. Check monitoring dashboard: http://localhost:5000/api/blockchain/monitoring/dashboard" -ForegroundColor White
Write-Host "3. View transaction logs in Hardhat node terminal" -ForegroundColor White
Write-Host "4. Try QR code verification" -ForegroundColor White
Write-Host ""
Write-Host "For detailed testing guide, see: blockchain/QUICK-TEST-GUIDE.md" -ForegroundColor Cyan
