import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";

// Use process.cwd() to get the current working directory
const projectRoot = process.cwd();
const __dirname = path.join(projectRoot, "scripts");

/**
 * Deployment script for AgriChain smart contracts
 * Deploys all three contracts: Product, Batch, and SupplyChain
 */
async function main() {
  console.log("\n🚀 Starting AgriChain Smart Contracts Deployment...\n");

  // Connect to local Hardhat network
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  // Get network info
  const network = await provider.getNetwork();
  console.log(`📡 Deploying to network: ${network.name} (Chain ID: ${network.chainId})`);

  // Get deployer account (first Hardhat account)
  const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const wallet = new ethers.Wallet(privateKey, provider);
  
  // Wrap wallet with NonceManager to properly track nonces
  const deployer = new ethers.NonceManager(wallet);
  console.log(`👤 Deploying contracts with account: ${wallet.address}`);

  // Get deployer balance
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Account balance: ${ethers.formatEther(balance)} ETH\n`);

  // Prepare deployment data
  const deploymentData: any = {
    network: network.name,
    chainId: network.chainId.toString(),
    deployer: wallet.address,
    deployedAt: new Date().toISOString(),
    contracts: {},
  };

  try {
    // ========================================
    // 1. Deploy AgriChainProduct Contract
    // ========================================
    console.log("📦 Deploying AgriChainProduct contract...");
    
    // Load compiled contract
    const productArtifact = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../artifacts/contracts/AgriChainProduct.sol/AgriChainProduct.json"), "utf-8")
    );
    
    const AgriChainProduct = new ethers.ContractFactory(
      productArtifact.abi,
      productArtifact.bytecode,
      deployer
    );
    const productContract = await AgriChainProduct.deploy();
    await productContract.waitForDeployment();
    
    // Explicitly wait for transaction receipt
    const productTx = productContract.deploymentTransaction();
    if (productTx) {
      await productTx.wait(1); // Wait for 1 confirmation
    }
    
    const productAddress = await productContract.getAddress();
    console.log(`✅ AgriChainProduct deployed to: ${productAddress}`);
    
    deploymentData.contracts.AgriChainProduct = {
      address: productAddress,
      name: "AgriChainProduct",
      deploymentTx: productContract.deploymentTransaction()?.hash,
    };

    // ========================================
    // 2. Deploy AgriChainBatch Contract
    // ========================================
    console.log("\n📦 Deploying AgriChainBatch contract...");
    
    // Load compiled contract
    const batchArtifact = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../artifacts/contracts/AgriChainBatch.sol/AgriChainBatch.json"), "utf-8")
    );
    
    const AgriChainBatch = new ethers.ContractFactory(
      batchArtifact.abi,
      batchArtifact.bytecode,
      deployer
    );
    const batchContract = await AgriChainBatch.deploy();
    await batchContract.waitForDeployment();
    
    // Explicitly wait for transaction receipt
    const batchTx = batchContract.deploymentTransaction();
    if (batchTx) {
      await batchTx.wait(1); // Wait for 1 confirmation
    }
    
    const batchAddress = await batchContract.getAddress();
    console.log(`✅ AgriChainBatch deployed to: ${batchAddress}`);
    
    deploymentData.contracts.AgriChainBatch = {
      address: batchAddress,
      name: "AgriChainBatch",
      deploymentTx: batchContract.deploymentTransaction()?.hash,
    };

    // ========================================
    // 3. Deploy AgriChainSupplyChain Contract
    // ========================================
    console.log("\n📦 Deploying AgriChainSupplyChain contract...");
    
    // Load compiled contract
    const supplyChainArtifact = JSON.parse(
      fs.readFileSync(path.join(__dirname, "../artifacts/contracts/AgriChainSupplyChain.sol/AgriChainSupplyChain.json"), "utf-8")
    );
    
    const AgriChainSupplyChain = new ethers.ContractFactory(
      supplyChainArtifact.abi,
      supplyChainArtifact.bytecode,
      deployer
    );
    const supplyChainContract = await AgriChainSupplyChain.deploy();
    await supplyChainContract.waitForDeployment();
    
    // Explicitly wait for transaction receipt
    const supplyChainTx = supplyChainContract.deploymentTransaction();
    if (supplyChainTx) {
      await supplyChainTx.wait(1); // Wait for 1 confirmation
    }
    
    const supplyChainAddress = await supplyChainContract.getAddress();
    console.log(`✅ AgriChainSupplyChain deployed to: ${supplyChainAddress}`);
    
    deploymentData.contracts.AgriChainSupplyChain = {
      address: supplyChainAddress,
      name: "AgriChainSupplyChain",
      deploymentTx: supplyChainContract.deploymentTransaction()?.hash,
    };

    // ========================================
    // Save deployment data to file
    // ========================================
    console.log("\n💾 Saving deployment data...");
    
    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const fileName = `deployment-${network.name}-${Date.now()}.json`;
    const filePath = path.join(deploymentsDir, fileName);
    fs.writeFileSync(filePath, JSON.stringify(deploymentData, null, 2));
    
    console.log(`📄 Deployment data saved to: ${filePath}`);

    // Also save as latest deployment
    const latestFilePath = path.join(deploymentsDir, `deployment-${network.name}-latest.json`);
    fs.writeFileSync(latestFilePath, JSON.stringify(deploymentData, null, 2));
    console.log(`📄 Latest deployment saved to: ${latestFilePath}`);

    // ========================================
    // Display Summary
    // ========================================
    console.log("\n" + "=".repeat(60));
    console.log("🎉 DEPLOYMENT COMPLETE!");
    console.log("=".repeat(60));
    console.log("\n📋 Deployed Contracts:");
    console.log(`   • AgriChainProduct:     ${productAddress}`);
    console.log(`   • AgriChainBatch:       ${batchAddress}`);
    console.log(`   • AgriChainSupplyChain: ${supplyChainAddress}`);
    console.log("\n📝 Next Steps:");
    console.log("   1. Update backend .env with contract addresses");
    console.log("   2. Copy ABI files from artifacts/ to backend/");
    console.log("   3. Test contract interactions");
    console.log("   4. (Optional) Verify contracts on block explorer");
    console.log("\n" + "=".repeat(60) + "\n");

    // ========================================
    // Generate .env template
    // ========================================
    const envTemplate = `
# AgriChain Smart Contract Addresses (${network.name})
# Deployed on: ${new Date().toISOString()}

BLOCKCHAIN_NETWORK=${network.name}
BLOCKCHAIN_CHAIN_ID=${network.chainId}

# Contract Addresses
CONTRACT_PRODUCT_ADDRESS=${productAddress}
CONTRACT_BATCH_ADDRESS=${batchAddress}
CONTRACT_SUPPLY_CHAIN_ADDRESS=${supplyChainAddress}

# Deployer Account
DEPLOYER_ADDRESS=${wallet.address}
`;

    const envFilePath = path.join(deploymentsDir, `env-${network.name}.txt`);
    fs.writeFileSync(envFilePath, envTemplate.trim());
    console.log(`📄 Environment variables template saved to: ${envFilePath}`);
    console.log("   Copy these to your backend .env file\n");

  } catch (error: any) {
    console.error("\n❌ Deployment failed!");
    console.error(error);
    process.exit(1);
  }
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
