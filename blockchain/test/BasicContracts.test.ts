import { expect } from "chai";
import { ethers } from "hardhat";

describe("AgriChain Smart Contracts - Basic Tests", function () {
  describe("AgriChainProduct", function () {
    it("Should deploy successfully", async function () {
      const AgriChainProduct = await ethers.getContractFactory("AgriChainProduct");
      const product = await AgriChainProduct.deploy();
      await product.waitForDeployment();
      
      expect(await product.getAddress()).to.be.properAddress;
    });

    it("Should register a product", async function () {
      const AgriChainProduct = await ethers.getContractFactory("AgriChainProduct");
      const product = await AgriChainProduct.deploy();
      await product.waitForDeployment();

      const tx = await product.registerProduct(
        "PROD-001",           // productId
        "Organic Tomatoes",   // name
        "Vegetables",         // category
        "BATCH-001",         // batchNumber
        100,                 // quantity
        "kg",                // unit
        50,                  // pricePerUnit
        "Green Valley Farm", // farmName
        "John Doe",          // farmerName
        "California",        // farmLocation
        Math.floor(Date.now() / 1000), // harvestDate
        "ORGANIC",           // farmingMethod
        "PREMIUM"            // qualityGrade
      );

      await tx.wait();
      const isReg = await product.isProductRegistered("PROD-001");
      expect(isReg).to.be.true;
    });
  });

  describe("AgriChainBatch", function () {
    it("Should deploy successfully", async function () {
      const AgriChainBatch = await ethers.getContractFactory("AgriChainBatch");
      const batch = await AgriChainBatch.deploy();
      await batch.waitForDeployment();
      
      expect(await batch.getAddress()).to.be.properAddress;
    });

    it("Should register a batch", async function () {
      const AgriChainBatch = await ethers.getContractFactory("AgriChainBatch");
      const batch = await AgriChainBatch.deploy();
      await batch.waitForDeployment();

      const tx = await batch.registerBatch(
        "BATCH-001",
        "BAT-123",
        ["PROD-001", "PROD-002"],
        "WAREHOUSE",
        "Main Warehouse",
        "REGISTERED",
        Math.floor(Date.now() / 1000)
      );

      await tx.wait();
      const isReg = await batch.isBatchRegistered("BATCH-001");
      expect(isReg).to.be.true;
    });
  });

  describe("AgriChainSupplyChain", function () {
    it("Should deploy successfully", async function () {
      const AgriChainSupplyChain = await ethers.getContractFactory("AgriChainSupplyChain");
      const supplyChain = await AgriChainSupplyChain.deploy();
      await supplyChain.waitForDeployment();
      
      expect(await supplyChain.getAddress()).to.be.properAddress;
    });

    it("Should record an event", async function () {
      const AgriChainSupplyChain = await ethers.getContractFactory("AgriChainSupplyChain");
      const supplyChain = await AgriChainSupplyChain.deploy();
      await supplyChain.waitForDeployment();

      const tx = await supplyChain.recordEvent(
        "EVENT-001",                    // eventId
        "PRODUCT",                      // entityType
        "PROD-001",                     // entityId
        "HARVESTED",                    // eventType
        "Product harvested and ready",  // description
        "Green Valley Farm",            // location
        "37.7749",                      // latitude
        "-122.4194",                    // longitude
        "John Doe",                     // performedBy
        "FARMER",                       // performedByRole
        Math.floor(Date.now() / 1000)  // eventDate
      );

      await tx.wait();
      expect(tx).to.not.be.undefined;
    });
  });
});
