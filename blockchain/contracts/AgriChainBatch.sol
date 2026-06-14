// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AgriChainBatch
 * @dev Store batch information and link multiple products together
 * @notice This contract handles batch registration and product grouping
 */
contract AgriChainBatch {
    
    // Batch structure
    struct Batch {
        string batchId;             // UUID from database
        string batchNumber;         // Batch number (BAT-xxx)
        string[] productIds;        // Array of product UUIDs
        uint256 totalProducts;      // Number of products in batch
        string destinationType;     // WAREHOUSE, RETAILER, CONSUMER, EXPORT
        string destination;         // Destination name/address
        string status;              // DRAFT, REGISTERED, SHIPPED, DELIVERED
        uint256 createdAt;          // Batch creation timestamp
        uint256 registeredAt;       // Blockchain registration timestamp
        address registeredBy;       // Ethereum address of registrar
        bool exists;                // Check if batch exists
    }
    
    // Mapping: batchId => Batch data
    mapping(string => Batch) private batches;
    
    // Mapping: batchId => registration status
    mapping(string => bool) private isRegistered;
    
    // Mapping: productId => batchId (to track which batch a product belongs to)
    mapping(string => string) private productToBatch;
    
    // Array to track all registered batch IDs
    string[] private batchIds;
    
    // Events
    event BatchRegistered(
        string indexed batchId,
        string batchNumber,
        uint256 totalProducts,
        address indexed registeredBy,
        uint256 timestamp
    );
    
    event ProductAddedToBatch(
        string indexed batchId,
        string indexed productId,
        uint256 timestamp
    );
    
    event BatchStatusUpdated(
        string indexed batchId,
        string oldStatus,
        string newStatus,
        uint256 timestamp
    );
    
    event BatchVerified(
        string indexed batchId,
        bool isValid,
        uint256 timestamp
    );
    
    /**
     * @dev Register a new batch on blockchain
     * @param _batchId UUID from database
     * @param _batchNumber Batch number
     * @param _productIds Array of product UUIDs
     * @param _destinationType Destination type
     * @param _destination Destination name
     * @param _status Batch status
     * @param _createdAt Creation timestamp
     */
    function registerBatch(
        string memory _batchId,
        string memory _batchNumber,
        string[] memory _productIds,
        string memory _destinationType,
        string memory _destination,
        string memory _status,
        uint256 _createdAt
    ) public returns (bool) {
        // Validation
        require(!isRegistered[_batchId], "Batch already registered");
        require(bytes(_batchId).length > 0, "Batch ID cannot be empty");
        require(bytes(_batchNumber).length > 0, "Batch number cannot be empty");
        require(_productIds.length > 0, "Batch must contain at least one product");
        
        // Create batch struct
        Batch memory newBatch = Batch({
            batchId: _batchId,
            batchNumber: _batchNumber,
            productIds: _productIds,
            totalProducts: _productIds.length,
            destinationType: _destinationType,
            destination: _destination,
            status: _status,
            createdAt: _createdAt,
            registeredAt: block.timestamp,
            registeredBy: msg.sender,
            exists: true
        });
        
        // Store batch
        batches[_batchId] = newBatch;
        isRegistered[_batchId] = true;
        batchIds.push(_batchId);
        
        // Map products to batch
        for (uint256 i = 0; i < _productIds.length; i++) {
            productToBatch[_productIds[i]] = _batchId;
        }
        
        // Emit event
        emit BatchRegistered(
            _batchId,
            _batchNumber,
            _productIds.length,
            msg.sender,
            block.timestamp
        );
        
        return true;
    }
    
    /**
     * @dev Add a product to an existing batch
     * @param _batchId Batch UUID
     * @param _productId Product UUID
     */
    function addProductToBatch(
        string memory _batchId,
        string memory _productId
    ) public returns (bool) {
        require(isRegistered[_batchId], "Batch not found");
        require(bytes(_productId).length > 0, "Product ID cannot be empty");
        
        // Check if product is already in another batch
        require(
            bytes(productToBatch[_productId]).length == 0,
            "Product already in another batch"
        );
        
        // Add product to batch
        batches[_batchId].productIds.push(_productId);
        batches[_batchId].totalProducts++;
        productToBatch[_productId] = _batchId;
        
        // Emit event
        emit ProductAddedToBatch(_batchId, _productId, block.timestamp);
        
        return true;
    }
    
    /**
     * @dev Update batch status
     * @param _batchId Batch UUID
     * @param _newStatus New status
     */
    function updateBatchStatus(
        string memory _batchId,
        string memory _newStatus
    ) public returns (bool) {
        require(isRegistered[_batchId], "Batch not found");
        require(bytes(_newStatus).length > 0, "Status cannot be empty");
        
        string memory oldStatus = batches[_batchId].status;
        batches[_batchId].status = _newStatus;
        
        // Emit event
        emit BatchStatusUpdated(_batchId, oldStatus, _newStatus, block.timestamp);
        
        return true;
    }
    
    /**
     * @dev Get batch data from blockchain
     * @param _batchId Batch UUID
     * @return Batch struct
     */
    function getBatch(string memory _batchId) public view returns (Batch memory) {
        require(isRegistered[_batchId], "Batch not found");
        return batches[_batchId];
    }
    
    /**
     * @dev Get products in a batch
     * @param _batchId Batch UUID
     * @return string[] Array of product IDs
     */
    function getBatchProducts(string memory _batchId) public view returns (string[] memory) {
        require(isRegistered[_batchId], "Batch not found");
        return batches[_batchId].productIds;
    }
    
    /**
     * @dev Get batch ID for a product
     * @param _productId Product UUID
     * @return string Batch ID
     */
    function getProductBatch(string memory _productId) public view returns (string memory) {
        return productToBatch[_productId];
    }
    
    /**
     * @dev Verify if batch exists on blockchain
     * @param _batchId Batch UUID
     * @return bool True if batch exists
     */
    function verifyBatch(string memory _batchId) public returns (bool) {
        bool exists = isRegistered[_batchId];
        
        emit BatchVerified(_batchId, exists, block.timestamp);
        
        return exists;
    }
    
    /**
     * @dev Check if batch is registered
     * @param _batchId Batch UUID
     * @return bool Registration status
     */
    function isBatchRegistered(string memory _batchId) public view returns (bool) {
        return isRegistered[_batchId];
    }
    
    /**
     * @dev Get total number of registered batches
     * @return uint256 Total count
     */
    function getTotalBatches() public view returns (uint256) {
        return batchIds.length;
    }
    
    /**
     * @dev Get batch ID by index
     * @param _index Array index
     * @return string Batch ID
     */
    function getBatchIdByIndex(uint256 _index) public view returns (string memory) {
        require(_index < batchIds.length, "Index out of bounds");
        return batchIds[_index];
    }
    
    /**
     * @dev Get batch basic info (lightweight query)
     * @param _batchId Batch UUID
     * @return batchNumber Batch number
     * @return totalProducts Total products
     * @return status Current status
     * @return registeredAt Registration timestamp
     */
    function getBatchBasicInfo(string memory _batchId)
        public
        view
        returns (
            string memory batchNumber,
            uint256 totalProducts,
            string memory status,
            uint256 registeredAt
        )
    {
        require(isRegistered[_batchId], "Batch not found");
        Batch memory batch = batches[_batchId];
        return (
            batch.batchNumber,
            batch.totalProducts,
            batch.status,
            batch.registeredAt
        );
    }
}
