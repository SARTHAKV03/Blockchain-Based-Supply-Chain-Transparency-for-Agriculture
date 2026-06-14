@echo off
REM AgriChain Blockchain Testing Script
REM This script runs all blockchain tests in sequence

echo ================================
echo AgriChain Blockchain Test Suite
echo ================================
echo.

echo [1/5] Compiling Smart Contracts...
cd blockchain
call npx hardhat compile
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Contract compilation failed!
    exit /b 1
)
echo ✓ Contracts compiled successfully
echo.

echo [2/5] Running Smart Contract Tests...
call npx hardhat test
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Smart contract tests failed!
    exit /b 1
)
echo ✓ Smart contract tests passed
echo.

echo [3/5] Starting Local Blockchain...
echo Please run in separate terminal: npx hardhat node
echo Press any key when Hardhat node is running...
pause > nul

echo [4/5] Deploying Contracts to Local Network...
call npx hardhat run scripts/deploy.ts --network localhost
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Contract deployment failed!
    exit /b 1
)
echo ✓ Contracts deployed successfully
echo.

echo [5/5] Starting Backend Server...
echo Please run backend tests in separate terminal: npm test
echo.

echo ================================
echo All blockchain tests completed!
echo ================================
echo.
echo Next steps:
echo 1. Check Hardhat node terminal for transaction logs
echo 2. Run backend integration tests: cd backend ^&^& npm test
echo 3. Test API endpoints with Postman
echo 4. Check monitoring dashboard
echo.
pause
