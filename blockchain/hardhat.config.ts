import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,  // Fix "Stack too deep" error
    },
  },
  
  defaultNetwork: "hardhat",
  
  networks: {
    // Localhost network (when running `npx hardhat node`)
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    
    // Polygon Mumbai Testnet (FREE - uses test MATIC)
    // Uncomment when you have PRIVATE_KEY in .env
    // mumbai: {
    //   url: process.env.MUMBAI_RPC_URL || "https://rpc-mumbai.maticvigil.com/",
    //   accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    // },
  },
};

export default config;
