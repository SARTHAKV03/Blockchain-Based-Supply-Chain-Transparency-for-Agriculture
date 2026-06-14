import { expect } from "chai";
import { ethers } from "hardhat";
import { AgriChainSupplyChain } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("AgriChainSupplyChain", function () {
  let agriChainSupplyChain: AgriChainSupplyChain;
  let owner: SignerWithAddress;
  let farmer: SignerWithAddress;
  let distributor: SignerWithAddress;

  beforeEach(async function () {
    // Get signers
    [owner, farmer, distributor] = await ethers.getSigners();

    // Deploy contract
    const AgriChainSupplyChainFactory = await ethers.getContractFactory("AgriChainSupplyChain");
    agriChainSupplyChain = await AgriChainSupplyChainFactory.deploy();
    await agriChainSupplyChain.waitForDeployment();
  });

  // Helper function to create event data with proper 11 parameters
  const createEventData = (id: string) => ({
    eventId: id,
    entityType: "PRODUCT",
    entityId: "PROD-001",
    eventType: "HARVESTED",
    description: "Fresh harvest from Green Valley Farm",
    location: "Green Valley Farm, Field A",
    latitude: "40.7128",
    longitude: "-74.0060",
    performedBy: "John Doe",
    performedByRole: "FARMER",
    eventDate: Math.floor(Date.now() / 1000)
  });

  describe("Event Recording", function () {
    it("Should record a new event successfully", async function () {
      const data = createEventData("EVT-001");

      const tx = await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      await tx.wait();

      // Verify event exists by getting it
      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.eventId).to.equal(data.eventId);
      expect(event.entityId).to.equal(data.entityId);
    });

    it("Should emit EventRecorded event", async function () {
      const data = createEventData("EVT-002");

      await expect(
        agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        )
      )
        .to.emit(agriChainSupplyChain, "EventRecorded")
        .withArgs(data.eventId, data.entityId, data.eventType, owner.address, await ethers.provider.getBlockNumber().then(() => Math.floor(Date.now() / 1000)));
    });

    it("Should store correct event data", async function () {
      const data = createEventData("EVT-003");

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);

      expect(event.eventId).to.equal(data.eventId);
      expect(event.entityType).to.equal(data.entityType);
      expect(event.entityId).to.equal(data.entityId);
      expect(event.eventType).to.equal(data.eventType);
      expect(event.description).to.equal(data.description);
      expect(event.location).to.equal(data.location);
      expect(event.latitude).to.equal(data.latitude);
      expect(event.longitude).to.equal(data.longitude);
      expect(event.performedBy).to.equal(data.performedBy);
      expect(event.performedByRole).to.equal(data.performedByRole);
      expect(event.exists).to.be.true;
    });

    it("Should reject duplicate event recording", async function () {
      const data = createEventData("EVT-004");

      // Record event first time
      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      // Try to record again
      await expect(
        agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        )
      ).to.be.revertedWith("Event already recorded");
    });

    it("Should reject empty event ID", async function () {
      const data = createEventData("EVT-005");

      await expect(
        agriChainSupplyChain.recordEvent(
          "",
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        )
      ).to.be.revertedWith("Event ID cannot be empty");
    });

    it("Should reject empty entity ID", async function () {
      const data = createEventData("EVT-006");

      await expect(
        agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          "",
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        )
      ).to.be.revertedWith("Entity ID cannot be empty");
    });

    it("Should reject empty event type", async function () {
      const data = createEventData("EVT-007");

      await expect(
        agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          "",
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        )
      ).to.be.revertedWith("Event type cannot be empty");
    });

    it("Should allow recording by any address", async function () {
      const data = createEventData("EVT-008");

      const tx = await agriChainSupplyChain.connect(farmer).recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      await tx.wait();

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.recordedBy).to.equal(farmer.address);
    });
  });

  describe("Event Verification", function () {
    it("Should verify recorded event", async function () {
      const data = createEventData("EVT-009");

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      expect(await agriChainSupplyChain.verifyEvent(data.eventId)).to.be.true;
    });

    it("Should return false for unrecorded event", async function () {
      expect(await agriChainSupplyChain.verifyEvent("NON-EXISTENT")).to.be.false;
    });
  });

  describe("Event Retrieval", function () {
    it("Should retrieve all event properties correctly", async function () {
      const data = createEventData("EVT-010");

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);

      expect(event.eventId).to.equal(data.eventId);
      expect(event.entityType).to.equal(data.entityType);
      expect(event.entityId).to.equal(data.entityId);
      expect(event.eventType).to.equal(data.eventType);
      expect(event.description).to.equal(data.description);
      expect(event.location).to.equal(data.location);
      expect(event.latitude).to.equal(data.latitude);
      expect(event.longitude).to.equal(data.longitude);
      expect(event.performedBy).to.equal(data.performedBy);
      expect(event.performedByRole).to.equal(data.performedByRole);
      expect(event.recordedBy).to.equal(owner.address);
      expect(event.exists).to.be.true;
    });

    it("Should fail to retrieve unrecorded event", async function () {
      await expect(
        agriChainSupplyChain.getEvent("NON-EXISTENT")
      ).to.be.revertedWith("Event not found");
    });

    it("Should retrieve timestamp correctly", async function () {
      const data = createEventData("EVT-011");

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.recordedAt).to.be.greaterThan(0);
      expect(event.recordedAt).to.be.lessThanOrEqual(Math.floor(Date.now() / 1000));
    });
  });

  describe("Multiple Event Recording", function () {
    it("Should record multiple events independently", async function () {
      const events = [
        createEventData("EVT-A"),
        createEventData("EVT-B"),
        createEventData("EVT-C"),
      ];

      for (const data of events) {
        await agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        );
      }

      // Verify all events are recorded
      for (const data of events) {
        expect(await agriChainSupplyChain.verifyEvent(data.eventId)).to.be.true;
        const event = await agriChainSupplyChain.getEvent(data.eventId);
        expect(event.eventId).to.equal(data.eventId);
      }
    });

    it("Should handle different entity types", async function () {
      const types = ["PRODUCT", "BATCH", "HARVEST"];

      for (let i = 0; i < types.length; i++) {
        const data = createEventData(`EVT-TYPE-${i}`);
        data.entityType = types[i];

        await agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        );

        const event = await agriChainSupplyChain.getEvent(data.eventId);
        expect(event.entityType).to.equal(types[i]);
     }
    });

    it("Should handle different event types", async function () {
      const types = ["HARVESTED", "INSPECTED", "TRANSPORTED", "DELIVERED"];

      for (let i = 0; i < types.length; i++) {
        const data = createEventData(`EVT-ETYPE-${i}`);
        data.eventType = types[i];

        await agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        );

        const event = await agriChainSupplyChain.getEvent(data.eventId);
        expect(event.eventType).to.equal(types[i]);
      }
    });
  });

  describe("Edge Cases", function () {
    it("Should handle events with long descriptions", async function () {
      const data = createEventData("EVT-LONG");
      data.description = "A".repeat(500);

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.description).to.equal(data.description);
    });

    it("Should handle GPS coordinates", async function () {
      const data = createEventData("EVT-GPS");
      data.latitude = "37.7749";
      data.longitude = "-122.4194";

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.latitude).to.equal(data.latitude);
      expect(event.longitude).to.equal(data.longitude);
    });

    it("Should handle different performer roles", async function () {
      const roles = ["FARMER", "INSPECTOR", "DISTRIBUTOR", "RETAILER"];

      for (let i = 0; i < roles.length; i++) {
        const data = createEventData(`EVT-ROLE-${i}`);
        data.performedByRole = roles[i];

        await agriChainSupplyChain.recordEvent(
          data.eventId,
          data.entityType,
          data.entityId,
          data.eventType,
          data.description,
          data.location,
          data.latitude,
          data.longitude,
          data.performedBy,
          data.performedByRole,
          data.eventDate
        );

        const event = await agriChainSupplyChain.getEvent(data.eventId);
        expect(event.performedByRole).to.equal(roles[i]);
      }
    });

    it("Should handle special characters in location", async function () {
      const data = createEventData("EVT-SPECIAL");
      data.location = "O'Brien's Farm & Co., Plot #42-A";

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.location).to.equal(data.location);
    });

    it("Should handle future event dates", async function () {
      const data = createEventData("EVT-FUTURE");
      data.eventDate = Math.floor(Date.now() / 1000) + 86400; // Tomorrow

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.eventDate).to.equal(data.eventDate);
    });

    it("Should handle past event dates", async function () {
      const data = createEventData("EVT-PAST");
      data.eventDate = Math.floor(Date.now() / 1000) - 365 * 24 * 60 * 60; // 1 year ago

      await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const event = await agriChainSupplyChain.getEvent(data.eventId);
      expect(event.eventDate).to.equal(data.eventDate);
    });
  });

  describe("Gas Optimization", function () {
    it("Should use reasonable gas for event recording", async function () {
      const data = createEventData("EVT-GAS-TEST");

      const tx = await agriChainSupplyChain.recordEvent(
        data.eventId,
        data.entityType,
        data.entityId,
        data.eventType,
        data.description,
        data.location,
        data.latitude,
        data.longitude,
        data.performedBy,
        data.performedByRole,
        data.eventDate
      );

      const receipt = await tx.wait();
      const gasUsed = receipt?.gasUsed || 0n;

      // Gas should be less than 500,000 for a single event recording
      expect(gasUsed).to.be.lessThan(500000n);
      console.log(`      ⛽ Gas used: ${gasUsed.toString()}`);
    });

    it("Should have consistent gas usage", async function () {
      const data1 = createEventData("EVT-GAS-1");
      const data2 = createEventData("EVT-GAS-2");

      const tx1 = await agriChainSupplyChain.recordEvent(
        data1.eventId,
        data1.entityType,
        data1.entityId,
        data1.eventType,
        data1.description,
        data1.location,
        data1.latitude,
        data1.longitude,
        data1.performedBy,
        data1.performedByRole,
        data1.eventDate
      );

      const receipt1 = await tx1.wait();
      const gas1 = receipt1?.gasUsed || 0n;

      const tx2 = await agriChainSupplyChain.recordEvent(
        data2.eventId,
        data2.entityType,
        data2.entityId,
        data2.eventType,
        data2.description,
        data2.location,
        data2.latitude,
        data2.longitude,
        data2.performedBy,
        data2.performedByRole,
        data2.eventDate
      );

      const receipt2 = await tx2.wait();
      const gas2 = receipt2?.gasUsed || 0n;

      // Gas usage should be similar for similar events
      const gasDiff = gas1 > gas2 ? gas1 - gas2 : gas2 - gas1;
      expect(gasDiff).to.be.lessThan(50000n);
      console.log(`      ⛽ Gas event 1: ${gas1.toString()}`);
      console.log(`      ⛽ Gas event 2: ${gas2.toString()}`);
    });
  });
});
