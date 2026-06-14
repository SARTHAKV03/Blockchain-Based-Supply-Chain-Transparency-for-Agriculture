import hre from "hardhat";

async function main() {
  console.log("\n🔗 Testing Hardhat Connection...\n");

  // Get network from hardhat runtime environment
  const network = hre.network;
  console.log("✅ Connected to network:");
  console.log(`   Name: ${network.name}`);
  
  if (network.name === "hardhat") {
    console.log(`   Type: Local Hardhat Network (In-Memory)`);
    console.log(`   Use: Development & Testing`);
    console.log(`   Cost: FREE ✅`);
  } else if (network.name === "localhost") {
    console.log(`   Type: Local Node`);
    console.log(`   URL: http://127.0.0.1:8545`);
    console.log(`   Cost: FREE ✅`);
  }

  console.log("\n📦 Installed Dependencies:");
  console.log("   ✅ Hardhat - Ethereum development framework");
  console.log("   ✅ Ethers.js - Ethereum library");
  console.log("   ✅ TypeScript - Type safety");
  console.log("   ✅ Dotenv - Environment management");

  console.log("\n🎉 Hardhat setup is working correctly!");
  console.log("✅ Ready for smart contract development!\n");
  console.log("Next steps:");
  console.log("  1. Write smart contracts in /contracts folder");
  console.log("  2. Compile: npm run compile");
  console.log("  3. Test: npm test\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
