# Smart Contracts Development

## Overview
Smart contracts handle the blockchain logic for supply chain transparency, ensuring immutable and trustless operations.

## Directory Structure
```
blockchain/
├── contracts/          # Solidity smart contracts
├── migrations/         # Deployment scripts
├── test/              # Contract test files
├── scripts/           # Utility scripts
└── truffle-config.js  # Truffle configuration
```

## Smart Contracts

### SupplyChain.sol
Main contract managing the supply chain operations
- Product registration
- Ownership transfers
- Event logging
- Access control

### ProductRegistry.sol
Contract for managing product information
- Product creation and updates
- Batch tracking
- Quality certifications

### UserRegistry.sol
Contract for managing users and organizations
- User registration and roles
- Organization verification
- Permission management

### Events.sol
Contract for logging supply chain events
- Event creation and retrieval
- Timestamp verification
- Location tracking

## Key Functions

### Product Management
```solidity
function registerProduct(string memory _name, string memory _batchNumber) public
function transferOwnership(uint _productId, address _newOwner) public
function updateProductStatus(uint _productId, string memory _status) public
```

### Event Logging
```solidity
function addEvent(uint _productId, string memory _eventType, string memory _location) public
function getProductHistory(uint _productId) public view returns (Event[] memory)
```

### User Management
```solidity
function registerUser(address _user, string memory _role, string memory _organization) public
function verifyOrganization(address _organization) public
```

## Technology Stack
- Solidity ^0.8.0
- Truffle Suite for development
- Ganache for local blockchain
- Web3.js for frontend integration
- OpenZeppelin for security patterns

## Contract Features
- **Access Control**: Role-based permissions
- **Event Emission**: Real-time blockchain events
- **Data Integrity**: Immutable record keeping
- **Gas Optimization**: Efficient contract design
- **Security**: Protection against common vulnerabilities

## Getting Started
1. Navigate to blockchain directory
2. Install Truffle: `npm install -g truffle`
3. Install dependencies: `npm install`
4. Compile contracts: `truffle compile`
5. Deploy to local network: `truffle migrate`
6. Run tests: `truffle test`

## Network Configuration
```javascript
// Development network (Ganache)
development: {
  host: "127.0.0.1",
  port: 8545,
  network_id: "*"
}

// Testnet configuration
ropsten: {
  provider: () => new HDWalletProvider(mnemonic, rpc_url),
  network_id: 3,
  gas: 5500000
}
```

## Testing
- Unit tests for all contract functions
- Integration tests for complete workflows
- Gas usage optimization tests
- Security vulnerability tests