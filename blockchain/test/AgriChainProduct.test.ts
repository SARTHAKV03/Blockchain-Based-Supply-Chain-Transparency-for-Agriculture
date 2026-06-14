import { expect } from "chai";
import { ethers } from "hardhat";
import { AgriChainProduct } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("AgriChainProduct", function () {
  let agriChainProduct: AgriChainProduct;
  let owner: SignerWithAddress;
  let farmer: SignerWithAddress;
  let inspector: SignerWithAddress;

  // Test data matching the 13-parameter signature
  const createProductData = (id: string) => ({
    productId: id,
    name: `Organic Tomatoes ${id}`,
    category: "VEGETABLES",
    batchNumber: `BATCH-${id}`,
    quantity: 1000,
    unit: "kg",
    pricePerUnit: 5,
    farmName: "Green Valley Farm",
    farmerName: "John Doe",
    farmLocation: "California, USA",
    harvestDate: Math.floor(Date.now() / 1000),
    farmingMethod: "ORGANIC",
    qualityGrade: "A"
  });

  beforeEach(async function () {
    // Get signers
    [owner, farmer, inspector] = await ethers.getSigners();

    // Deploy contract
    const AgriChainProductFactory = await ethers.getContractFactory("AgriChainProduct");
    agriChainProduct = await AgriChainProductFactory.deploy();
    await agriChainProduct.waitForDeployment();
  });

  describe("Product Registration", function () {
    it("Should register a new product successfully", async function () {
      const data = createProductData("PROD-001");
      
      const tx = await agriChainProduct.registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );

      await tx.wait();

      // Verify product exists by getting it
      const product = await agriChainProduct.getProduct(data.productId);
      expect(product.productId).to.equal(data.productId);
      expect(product.name).to.equal(data.name);
      expect(product.category).to.equal(data.category);
      expect(product.farmName).to.equal(data.farmName);
    });

    it("Should emit ProductRegistered event", async function () {
      const data = createProductData("PROD-002");
      
      await expect(
        agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        )
      )
        .to.emit(agriChainProduct, "ProductRegistered")
        .withArgs(data.productId, data.name, data.batchNumber, owner.address, await ethers.provider.getBlock('latest').then(b => b?.timestamp || 0));
    });

    it("Should store correct product data", async function () {
      const data = createProductData("PROD-003");
      
      await agriChainProduct.registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );

      const product = await agriChainProduct.getProduct(data.productId);

      expect(product.productId).to.equal(data.productId);
      expect(product.name).to.equal(data.name);
      expect(product.category).to.equal(data.category);
      expect(product.batchNumber).to.equal(data.batchNumber);
      expect(product.quantity).to.equal(data.quantity);
      expect(product.unit).to.equal(data.unit);
      expect(product.pricePerUnit).to.equal(data.pricePerUnit);
      expect(product.farmName).to.equal(data.farmName);
      expect(product.farmerName).to.equal(data.farmerName);
      expect(product.farmLocation).to.equal(data.farmLocation);
      expect(product.harvestDate).to.equal(data.harvestDate);
      expect(product.farmingMethod).to.equal(data.farmingMethod);
      expect(product.qualityGrade).to.equal(data.qualityGrade);
      expect(product.exists).to.be.true;
    });

    it("Should reject duplicate product registration", async function () {
      const data = createProductData("PROD-004");
      
      // Register product first time
      await agriChainProduct.registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );

      // Try to register again
      await expect(
        agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        )
      ).to.be.revertedWith("Product already registered");
    });

    it("Should reject empty product ID", async function () {
      const data = createProductData("PROD-005");
      data.productId = "";
      
      await expect(
        agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        )
      ).to.be.revertedWith("Product ID cannot be empty");
    });

    it("Should reject empty product name", async function () {
      const data = createProductData("PROD-006");
      data.name = "";
      
      await expect(
        agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        )
      ).to.be.revertedWith("Product name cannot be empty");
    });

    it("Should reject zero quantity", async function () {
      const data = createProductData("PROD-007");
      data.quantity = 0;
      
      await expect(
        agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        )
      ).to.be.revertedWith("Quantity must be greater than 0");
    });

    it("Should allow registration by any address", async function () {
      const data = createProductData("PROD-008");
      
      const tx = await agriChainProduct.connect(farmer).registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );

      await tx.wait();

      const product = await agriChainProduct.getProduct(data.productId);
      expect(product.registeredBy).to.equal(farmer.address);
    });
  });

  describe("Product Verification", function () {
    const data = createProductData("PROD-009");

    beforeEach(async function () {
      await agriChainProduct.registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );
    });

    it("Should return true for registered product", async function () {
      expect(await agriChainProduct.verifyProduct(data.productId)).to.be.true;
    });

    it("Should return false for unregistered product", async function () {
      expect(await agriChainProduct.verifyProduct("NON-EXISTENT")).to.be.false;
    });
  });

  describe("Product Retrieval", function () {
    const data = createProductData("PROD-010");

    beforeEach(async function () {
      await agriChainProduct.registerProduct(
        data.productId,
        data.name,
        data.category,
        data.batchNumber,
        data.quantity,
        data.unit,
        data.pricePerUnit,
        data.farmName,
        data.farmerName,
        data.farmLocation,
        data.harvestDate,
        data.farmingMethod,
        data.qualityGrade
      );
    });

    it("Should retrieve all product properties correctly", async function () {
      const product = await agriChainProduct.getProduct(data.productId);

      expect(product.productId).to.equal(data.productId);
      expect(product.name).to.equal(data.name);
      expect(product.category).to.equal(data.category);
      expect(product.batchNumber).to.equal(data.batchNumber);
      expect(product.quantity).to.equal(data.quantity);
      expect(product.unit).to.equal(data.unit);
      expect(product.farmName).to.equal(data.farmName);
      expect(product.farmerName).to.equal(data.farmerName);
      expect(product.farmLocation).to.equal(data.farmLocation);
      expect(product.qualityGrade).to.equal(data.qualityGrade);
      expect(product.registeredBy).to.equal(owner.address);
      expect(product.exists).to.be.true;
    });

    it("Should fail to retrieve unregistered product", async function () {
      await expect(
        agriChainProduct.getProduct("NON-EXISTENT")
      ).to.be.revertedWith("Product not found");
    });

    it("Should retrieve timestamp correctly", async function () {
      const product = await agriChainProduct.getProduct(data.productId);
      expect(product.registeredAt).to.be.greaterThan(0);
      expect(product.registeredAt).to.be.lessThanOrEqual(Math.floor(Date.now() / 1000) + 60); // Allow 60s margin
    });
  });

  describe("Multiple Product Registration", function () {
    it("Should register multiple products independently", async function () {
      const products = ["PROD-100", "PROD-101", "PROD-102"].map(id => createProductData(id));

      for (const data of products) {
        await agriChainProduct.registerProduct(
          data.productId,
          data.name,
          data.category,
          data.batchNumber,
          data.quantity,
          data.unit,
          data.pricePerUnit,
          data.farmName,
          data.farmerName,
          data.farmLocation,
          data.harvestDate,
          data.farmingMethod,
          data.qualityGrade
        );
      }

      // Verify all products are registered
      for (const data of products) {
        const product = await agriChainProduct.getProduct(data.productId);
        expect(product.exists).to.be.true;
        expect(product.name).to.equal(data.name);
      }
    });

    it("Should handle products with same farm but different IDs", async function () {
      const data1 = createProductData("PROD-200");
      const data2 = createProductData("PROD-201");
      data2.farmerName = "Jane Smith";

      await agriChainProduct.registerProduct(
        data1.productId, data1.name, data1.category, data1.batchNumber,
        data1.quantity, data1.unit, data1.pricePerUnit, data1.farmName,
        data1.farmerName, data1.farmLocation, data1.harvestDate,
        data1.farmingMethod, data1.qualityGrade
      );

      await agriChainProduct.registerProduct(
        data2.productId, data2.name, data2.category, data2.batchNumber,
        data2.quantity, data2.unit, data2.pricePerUnit, data2.farmName,
        data2.farmerName, data2.farmLocation, data2.harvestDate,
        data2.farmingMethod, data2.qualityGrade
      );

      const product1 = await agriChainProduct.getProduct(data1.productId);
      const product2 = await agriChainProduct.getProduct(data2.productId);

      expect(product1.farmName).to.equal(product2.farmName);
      expect(product1.farmerName).to.not.equal(product2.farmerName);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle special characters in names", async function () {
      const data = createProductData("PROD-300");
      data.farmName = "O'Brien's Farm & Co.";
      data.farmerName = "José García-Martínez";

      await agriChainProduct.registerProduct(
        data.productId, data.name, data.category, data.batchNumber,
        data.quantity, data.unit, data.pricePerUnit, data.farmName,
        data.farmerName, data.farmLocation, data.harvestDate,
        data.farmingMethod, data.qualityGrade
      );

      const product = await agriChainProduct.getProduct(data.productId);
      expect(product.farmName).to.equal(data.farmName);
      expect(product.farmerName).to.equal(data.farmerName);
    });

    it("Should handle large quantities", async function () {
      const data = createProductData("PROD-400");
      data.quantity = 1000000; // 1 million kg

      await agriChainProduct.registerProduct(
        data.productId, data.name, data.category, data.batchNumber,
        data.quantity, data.unit, data.pricePerUnit, data.farmName,
        data.farmerName, data.farmLocation, data.harvestDate,
        data.farmingMethod, data.qualityGrade
      );

      const product = await agriChainProduct.getProduct(data.productId);
      expect(product.quantity).to.equal(data.quantity);
    });
  });

  describe("Gas Optimization", function () {
    it("Should use reasonable gas for product registration", async function () {
      const data = createProductData("PROD-500");
      
      const tx = await agriChainProduct.registerProduct(
        data.productId, data.name, data.category, data.batchNumber,
        data.quantity, data.unit, data.pricePerUnit, data.farmName,
        data.farmerName, data.farmLocation, data.harvestDate,
        data.farmingMethod, data.qualityGrade
      );

      const receipt = await tx.wait();
      const gasUsed = receipt?.gasUsed || 0n;

      // Gas should be less than 500,000 for a single product registration
      expect(gasUsed).to.be.lessThan(500000n);
      console.log(`      ⛽ Gas used: ${gasUsed.toString()}`);
    });
  });
});
