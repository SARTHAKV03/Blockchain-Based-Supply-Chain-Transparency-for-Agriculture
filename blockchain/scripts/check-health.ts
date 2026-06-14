// Script to check blockchain health and statistics
// Usage: npx hardhat run scripts/check-health.ts --network localhost

import { ethers } from 'hardhat';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('🏥 AgriChain Blockchain Health Check');
  console.log('=====================================\n');

  try {
    // Get provider
    const provider = ethers.provider;
    
    // Check 1: Network Connection
    console.log('1️⃣ Checking Network Connection...');
    try {
      const network = await provider.getNetwork();
      const blockNumber = await provider.getBlockNumber();
      console.log(`   ✅ Connected to: ${network.name} (Chain ID: ${network.chainId})`);
      console.log(`   ✅ Current Block: ${blockNumber}\n`);
    } catch (error: any) {
      console.log(`   ❌ Network Connection Failed: ${error.message}\n`);
      return;
    }

    // Check 2: Contract Deployments
    console.log('2️⃣ Checking Contract Deployments...');
    const deploymentsPath = path.join(__dirname, '../deployments/localhost');
    
    if (!fs.existsSync(deploymentsPath)) {
      console.log('   ❌ No deployments found\n');
      return;
    }

    const contracts = ['AgriChainProduct', 'AgriChainBatch', 'AgriChainSupplyChain'];
    let allDeployed = true;

    for (const contractName of contracts) {
      const deploymentFile = path.join(deploymentsPath, `${contractName}.json`);
      if (fs.existsSync(deploymentFile)) {
        const deployment = JSON.parse(fs.readFileSync(deploymentFile, 'utf8'));
        console.log(`   ✅ ${contractName}: ${deployment.address}`);
      } else {
        console.log(`   ❌ ${contractName}: Not deployed`);
        allDeployed = false;
      }
    }
    console.log('');

    if (!allDeployed) {
      console.log('⚠️  Some contracts are not deployed. Run: npm run deploy\n');
      return;
    }

    // Check 3: Contract Functionality
    console.log('3️⃣ Checking Contract Functionality...');
    
    const productDeployment = JSON.parse(
      fs.readFileSync(path.join(deploymentsPath, 'AgriChainProduct.json'), 'utf8')
    );
    
    try {
      const AgriChainProduct = await ethers.getContractAt(
        'AgriChainProduct',
        productDeployment.address
      );
      
      // Try to call a view function
      const testProductId = 'test-health-check';
      const isRegistered = await AgriChainProduct.verifyProduct(testProductId);
      console.log(`   ✅ Contract calls working (test returned: ${isRegistered})\n`);
    } catch (error: any) {
      console.log(`   ❌ Contract call failed: ${error.message}\n`);
      return;
    }

    // Check 4: Gas Price
    console.log('4️⃣ Checking Gas Price...');
    try {
      const feeData = await provider.getFeeData();
      const gasPriceGwei = ethers.formatUnits(feeData.gasPrice || 0, 'gwei');
      console.log(`   ✅ Current Gas Price: ${gasPriceGwei} gwei\n`);
    } catch (error: any) {
      console.log(`   ❌ Failed to get gas price: ${error.message}\n`);
    }

    // Check 5: Account Balance
    console.log('5️⃣ Checking Account Balance...');
    try {
      const [signer] = await ethers.getSigners();
      const balance = await provider.getBalance(signer.address);
      const balanceEth = ethers.formatEther(balance);
      console.log(`   Account: ${signer.address}`);
      console.log(`   Balance: ${balanceEth} ETH`);
      
      if (Number(balanceEth) < 0.1) {
        console.log(`   ⚠️  Low balance warning (< 0.1 ETH)\n`);
      } else {
        console.log(`   ✅ Sufficient balance\n`);
      }
    } catch (error: any) {
      console.log(`   ❌ Failed to check balance: ${error.message}\n`);
    }

    // Summary
    console.log('📊 Health Check Summary');
    console.log('=======================');
    console.log('✅ All systems operational');
    console.log('🚀 Blockchain is ready for transactions\n');

  } catch (error: any) {
    console.error('❌ Health check failed:', error.message);
    process.exitCode = 1;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
