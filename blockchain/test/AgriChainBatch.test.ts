import { expect } from "chai";
import { ethers } from "hardhat";
import { AgriChainBatch } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("AgriChainBatch", function () {
  let agriChainBatch: AgriChainBatch;
  let owner: SignerWithAddress;
  let producer: SignerWithAddress;
  let distributor: SignerWithAddress;

  beforeEach(async function () {
    // Get signers
    [owner, producer, distributor] = await ethers.getSigners();

    // Deploy contract
    const AgriChainBatchFactory = await ethers.getContractFactory("AgriChainBatch");
    agriChainBatch = await AgriChainBatchFactory.deploy();
    await agriChainBatch.waitForDeployment();
  });

  // Helper function to create batch data with proper 7 parameters
  const createBatchData = (id: string) => ({
    batchId: id,
    batchNumber: `BAT-${id}`,
    productIds: ["PROD-001", "PROD-002", "PROD-003"],
    destinationType: "DISTRIBUTOR",
    destination: "Central Distribution Hub",
    status: "PENDING",
    createdAt: Math.floor(Date.now() / 1000)
  });

  describe("Batch Registration", function () {
    it("Should register a new batch successfully", async function () {
      const data = createBatchData("BATCH-001");
      
      const tx = await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      await tx.wait();

      // Verify batch exists by getting it
      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.batchId).to.equal(data.batchId);
      expect(batch.batchNumber).to.equal(data.batchNumber);
    });

    it("Should emit BatchRegistered event", async function () {
      const data = createBatchData("BATCH-002");

      await expect(
        agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        )
      )
        .to.emit(agriChainBatch, "BatchRegistered")
        .withArgs(data.batchId, data.batchNumber, data.productIds.length, owner.address, await ethers.provider.getBlockNumber().then(() => Math.floor(Date.now() / 1000)));
    });

    it("Should store correct batch data", async function () {
      const data = createBatchData("BATCH-003");

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);

      expect(batch.batchId).to.equal(data.batchId);
      expect(batch.batchNumber).to.equal(data.batchNumber);
      expect(batch.productIds).to.deep.equal(data.productIds);
      expect(batch.totalProducts).to.equal(data.productIds.length);
      expect(batch.destinationType).to.equal(data.destinationType);
      expect(batch.destination).to.equal(data.destination);
      expect(batch.status).to.equal(data.status);
      expect(batch.exists).to.be.true;
    });

    it("Should reject duplicate batch registration", async function () {
      const data = createBatchData("BATCH-004");

      // Register batch first time
      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      // Try to register again
      await expect(
        agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        )
      ).to.be.revertedWith("Batch already registered");
    });

    it("Should reject empty batch ID", async function () {
      const data = createBatchData("BATCH-005");

      await expect(
        agriChainBatch.registerBatch(
          "",
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        )
      ).to.be.revertedWith("Batch ID cannot be empty");
    });

    it("Should reject empty batch number", async function () {
      const data = createBatchData("BATCH-006");

      await expect(
        agriChainBatch.registerBatch(
          data.batchId,
          "",
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        )
      ).to.be.revertedWith("Batch number cannot be empty");
    });

    it("Should reject empty product list", async function () {
      const data = createBatchData("BATCH-007");

      await expect(
        agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          [],
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        )
      ).to.be.revertedWith("Batch must contain at least one product");
    });

    it("Should allow registration by any address", async function () {
      const data = createBatchData("BATCH-008");

      const tx = await agriChainBatch.connect(producer).registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      await tx.wait();

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.registeredBy).to.equal(producer.address);
    });
  });

  describe("Batch Verification", function () {
    it("Should verify registered batch", async function () {
      const data = createBatchData("BATCH-009");

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      expect(await agriChainBatch.verifyBatch(data.batchId)).to.be.true;
    });

    it("Should return false for unregistered batch", async function () {
      expect(await agriChainBatch.verifyBatch("NON-EXISTENT")).to.be.false;
    });
  });

  describe("Batch Retrieval", function () {
    it("Should retrieve all batch properties correctly", async function () {
      const data = createBatchData("BATCH-010");

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);

      expect(batch.batchId).to.equal(data.batchId);
      expect(batch.batchNumber).to.equal(data.batchNumber);
      expect(batch.productIds).to.deep.equal(data.productIds);
      expect(batch.totalProducts).to.equal(data.productIds.length);
      expect(batch.destinationType).to.equal(data.destinationType);
      expect(batch.destination).to.equal(data.destination);
      expect(batch.status).to.equal(data.status);
      expect(batch.registeredBy).to.equal(owner.address);
      expect(batch.exists).to.be.true;
    });

    it("Should fail to retrieve unregistered batch", async function () {
      await expect(
        agriChainBatch.getBatch("NON-EXISTENT")
      ).to.be.revertedWith("Batch not found");
    });

    it("Should retrieve batch with multiple products", async function () {
      const data = createBatchData("BATCH-011");
      data.productIds = ["PROD-A", "PROD-B", "PROD-C", "PROD-D", "PROD-E"];

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.productIds.length).to.equal(5);
      expect(batch.totalProducts).to.equal(5);
    });

    it("Should retrieve timestamp correctly", async function () {
      const data = createBatchData("BATCH-012");

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.registeredAt).to.be.greaterThan(0);
      expect(batch.registeredAt).to.be.lessThanOrEqual(Math.floor(Date.now() / 1000));
    });
  });

  describe("Multiple Batch Registration", function () {
    it("Should register multiple batches independently", async function () {
      const batches = [
        createBatchData("BATCH-A"),
        createBatchData("BATCH-B"),
        createBatchData("BATCH-C"),
      ];

      for (const data of batches) {
        await agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        );
      }

      // Verify all batches are registered
      for (const data of batches) {
        expect(await agriChainBatch.verifyBatch(data.batchId)).to.be.true;
        const batch = await agriChainBatch.getBatch(data.batchId);
        expect(batch.batchNumber).to.equal(data.batchNumber);
      }
    });

    it("Should handle batches with different product counts", async function () {
      const batch1 = createBatchData("BATCH-SMALL");
      batch1.productIds = ["PROD-1"];

      const batch2 = createBatchData("BATCH-LARGE");
      batch2.productIds = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"];

      await agriChainBatch.registerBatch(
        batch1.batchId,
        batch1.batchNumber,
        batch1.productIds,
        batch1.destinationType,
        batch1.destination,
        batch1.status,
        batch1.createdAt
      );

      await agriChainBatch.registerBatch(
        batch2.batchId,
        batch2.batchNumber,
        batch2.productIds,
        batch2.destinationType,
        batch2.destination,
        batch2.status,
        batch2.createdAt
      );

      const retrieved1 = await agriChainBatch.getBatch(batch1.batchId);
      const retrieved2 = await agriChainBatch.getBatch(batch2.batchId);

      expect(retrieved1.totalProducts).to.equal(1);
      expect(retrieved2.totalProducts).to.equal(10);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle batch with single product", async function () {
      const data = createBatchData("BATCH-SINGLE");
      data.productIds = ["PROD-ONLY"];

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.productIds.length).to.equal(1);
      expect(batch.totalProducts).to.equal(1);
    });

    it("Should handle different destination types", async function () {
      const types = ["DISTRIBUTOR", "RETAILER", "PROCESSOR", "EXPORT"];

      for (let i = 0; i < types.length; i++) {
        const data = createBatchData(`BATCH-TYPE-${i}`);
        data.destinationType = types[i];

        await agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        );

        const batch = await agriChainBatch.getBatch(data.batchId);
        expect(batch.destinationType).to.equal(types[i]);
      }
    });

    it("Should handle different statuses", async function () {
      const statuses = ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"];

      for (let i = 0; i < statuses.length; i++) {
        const data = createBatchData(`BATCH-STATUS-${i}`);
        data.status = statuses[i];

        await agriChainBatch.registerBatch(
          data.batchId,
          data.batchNumber,
          data.productIds,
          data.destinationType,
          data.destination,
          data.status,
          data.createdAt
        );

        const batch = await agriChainBatch.getBatch(data.batchId);
        expect(batch.status).to.equal(statuses[i]);
      }
    });

    it("Should handle special characters in batch number", async function () {
      const data = createBatchData("BATCH-SPECIAL");
      data.batchNumber = "BAT-2024-01-15-ABC-XYZ-#001";

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.batchNumber).to.equal(data.batchNumber);
    });

    it("Should handle very long batch numbers", async function () {
      const data = createBatchData("BATCH-LONG");
      data.batchNumber = "BAT-" + "X".repeat(100);

      await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const batch = await agriChainBatch.getBatch(data.batchId);
      expect(batch.batchNumber).to.equal(data.batchNumber);
    });
  });

  describe("Gas Optimization", function () {
    it("Should use reasonable gas for batch registration", async function () {
      const data = createBatchData("BATCH-GAS-TEST");

      const tx = await agriChainBatch.registerBatch(
        data.batchId,
        data.batchNumber,
        data.productIds,
        data.destinationType,
        data.destination,
        data.status,
        data.createdAt
      );

      const receipt = await tx.wait();
      const gasUsed = receipt?.gasUsed || 0n;

      // Gas should be less than 500,000 for a single batch registration
      expect(gasUsed).to.be.lessThan(500000n);
      console.log(`      ⛽ Gas used: ${gasUsed.toString()}`);
    });

    it("Should scale reasonably with number of products", async function () {
      const data1 = createBatchData("BATCH-FEW");
      data1.productIds = ["P1"];

      const data2 = createBatchData("BATCH-MANY");
      data2.productIds = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"];

      const tx1 = await agriChainBatch.registerBatch(
        data1.batchId,
        data1.batchNumber,
        data1.productIds,
        data1.destinationType,
        data1.destination,
        data1.status,
        data1.createdAt
      );

      const receipt1 = await tx1.wait();
      const gasFew = receipt1?.gasUsed || 0n;

      const tx2 = await agriChainBatch.registerBatch(
        data2.batchId,
        data2.batchNumber,
        data2.productIds,
        data2.destinationType,
        data2.destination,
        data2.status,
        data2.createdAt
      );

      const receipt2 = await tx2.wait();
      const gasMany = receipt2?.gasUsed || 0n;

      // More products should use more gas, but not excessively
      expect(gasMany).to.be.greaterThan(gasFew);
      console.log(`      ⛽ Gas (1 product): ${gasFew.toString()}`);
      console.log(`      ⛽ Gas (10 products): ${gasMany.toString()}`);
    });
  });
});
