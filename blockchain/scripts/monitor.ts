// Script to monitor blockchain transactions in real-time
// Usage: npx hardhat run scripts/monitor.ts --network localhost

import { ethers } from 'hardhat';

async function main() {
  console.log('🔍 AgriChain Blockchain Monitor');
  console.log('================================\n');

  // Get network provider
  const provider = ethers.provider;
  
  // Get network information
  const network = await provider.getNetwork();
  console.log(`📡 Network: ${network.name} (Chain ID: ${network.chainId})`);
  
  // Get current block number
  const blockNumber = await provider.getBlockNumber();
  console.log(`📦 Current Block: ${blockNumber}`);
  
  // Get gas price
  const feeData = await provider.getFeeData();
  console.log(`⛽ Gas Price: ${ethers.formatUnits(feeData.gasPrice || 0, 'gwei')} gwei\n`);

  // Load deployed contract addresses
  const fs = require('fs');
  const path = require('path');
  const deploymentsPath = path.join(__dirname, '../deployments/localhost');
  
  if (!fs.existsSync(deploymentsPath)) {
    console.error('❌ No deployments found. Please run deploy script first.');
    return;
  }

  console.log('📋 Deployed Contracts:');
  console.log('=======================');
  
  // Read contract addresses
  const productAddress = JSON.parse(
    fs.readFileSync(path.join(deploymentsPath, 'AgriChainProduct.json'), 'utf8')
  ).address;
  console.log(`AgriChainProduct:     ${productAddress}`);
  
  const batchAddress = JSON.parse(
    fs.readFileSync(path.join(deploymentsPath, 'AgriChainBatch.json'), 'utf8')
  ).address;
  console.log(`AgriChainBatch:       ${batchAddress}`);
  
  const supplyChainAddress = JSON.parse(
    fs.readFileSync(path.join(deploymentsPath, 'AgriChainSupplyChain.json'), 'utf8')
  ).address;
  console.log(`AgriChainSupplyChain: ${supplyChainAddress}\n`);

  // Load contract ABIs
  const AgriChainProduct = await ethers.getContractAt('AgriChainProduct', productAddress);
  const AgriChainBatch = await ethers.getContractAt('AgriChainBatch', batchAddress);
  const AgriChainSupplyChain = await ethers.getContractAt('AgriChainSupplyChain', supplyChainAddress);

  console.log('👂 Listening for events...');
  console.log('===========================\n');

  // Listen to Product Registration events
  AgriChainProduct.on(AgriChainProduct.filters.ProductRegistered(), (productId, name, batchNumber, registeredBy, timestamp, eventLog) => {
    console.log('🌾 New Product Registered:');
    console.log(`   Product ID: ${productId}`);
    console.log(`   Name: ${name}`);
    console.log(`   Batch Number: ${batchNumber}`);
    console.log(`   Registered By: ${registeredBy}`);
    console.log(`   Timestamp: ${new Date(Number(timestamp) * 1000).toISOString()}`);
    console.log(`   TX Hash: ${eventLog.transactionHash}`);
    console.log(`   Block: ${eventLog.blockNumber}\n`);
  });

  // Listen to Batch Registration events
  AgriChainBatch.on(AgriChainBatch.filters.BatchRegistered(), (batchId, batchNumber, totalProducts, registeredBy, timestamp, eventLog) => {
    console.log('📦 New Batch Registered:');
    console.log(`   Batch ID: ${batchId}`);
    console.log(`   Batch Number: ${batchNumber}`);
    console.log(`   Total Products: ${totalProducts}`);
    console.log(`   Registered By: ${registeredBy}`);
    console.log(`   Timestamp: ${new Date(Number(timestamp) * 1000).toISOString()}`);
    console.log(`   TX Hash: ${eventLog.transactionHash}`);
    console.log(`   Block: ${eventLog.blockNumber}\n`);
  });

  // Listen to Supply Chain events
  AgriChainSupplyChain.on(AgriChainSupplyChain.filters.EventRecorded(), (eventId, entityId, eventType, recordedBy, timestamp, eventLog) => {
    console.log('🚚 Supply Chain Event:');
    console.log(`   Event ID: ${eventId}`);
    console.log(`   Entity ID: ${entityId}`);
    console.log(`   Event Type: ${eventType}`);
    console.log(`   Recorded By: ${recordedBy}`);
    console.log(`   Timestamp: ${new Date(Number(timestamp) * 1000).toISOString()}`);
    console.log(`   TX Hash: ${eventLog.transactionHash}`);
    console.log(`   Block: ${eventLog.blockNumber}\n`);
  });

  // Keep script running
  console.log('💡 Monitoring active. Press Ctrl+C to stop.\n');
  
  // Display statistics every 30 seconds
  setInterval(async () => {
    const currentBlock = await provider.getBlockNumber();
    const currentFeeData = await provider.getFeeData();
    
    console.log('📊 Current Status:');
    console.log(`   Block: ${currentBlock}`);
    console.log(`   Gas Price: ${ethers.formatUnits(currentFeeData.gasPrice || 0, 'gwei')} gwei`);
    console.log(`   Time: ${new Date().toISOString()}\n`);
  }, 30000);
}

main()
  .then(() => {
    // Keep process alive
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
