// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AgriChainProduct
 * @dev Store immutable product data on blockchain for traceability
 * @notice This contract handles product registration and verification
 */
contract AgriChainProduct {
    
    // Product structure
    struct Product {
        string productId;           // UUID from database
        string name;                // Product name
        string category;            // VEGETABLES, FRUITS, GRAINS, etc.
        string batchNumber;         // Product batch number
        uint256 quantity;           // Quantity in kg/units
        string unit;                // KG, LITRE, etc.
        uint256 pricePerUnit;       // Price in smallest currency unit
        string farmName;            // Farm name
        string farmerName;          // Farmer name
        string farmLocation;        // Farm location
        uint256 harvestDate;        // Harvest date (Unix timestamp)
        string farmingMethod;       // ORGANIC, CONVENTIONAL, etc.
        string qualityGrade;        // A, B, C
        uint256 registeredAt;       // Blockchain registration timestamp
        address registeredBy;       // Ethereum address of registrar
        bool exists;                // Check if product exists
    }
    
    // Mapping: productId => Product data
    mapping(string => Product) private products;
    
    // Mapping: productId => registration status
    mapping(string => bool) private isRegistered;
    
    // Array to track all registered product IDs
    string[] private productIds;
    
    // Events
    event ProductRegistered(
        string indexed productId,
        string name,
        string batchNumber,
        address indexed registeredBy,
        uint256 timestamp
    );
    
    event ProductVerified(
        string indexed productId,
        bool isValid,
        uint256 timestamp
    );
    
    /**
     * @dev Register a new product on blockchain
     * @param _productId UUID from database
     * @param _name Product name
     * @param _category Product category
     * @param _batchNumber Batch number
     * @param _quantity Quantity
     * @param _unit Unit of measurement
     * @param _pricePerUnit Price per unit
     * @param _farmName Farm name
     * @param _farmerName Farmer name
     * @param _farmLocation Farm location
     * @param _harvestDate Harvest date (Unix timestamp)
     * @param _farmingMethod Farming method
     * @param _qualityGrade Quality grade
     */
    function registerProduct(
        string memory _productId,
        string memory _name,
        string memory _category,
        string memory _batchNumber,
        uint256 _quantity,
        string memory _unit,
        uint256 _pricePerUnit,
        string memory _farmName,
        string memory _farmerName,
        string memory _farmLocation,
        uint256 _harvestDate,
        string memory _farmingMethod,
        string memory _qualityGrade
    ) public returns (bool) {
        // Check if product already exists
        require(!isRegistered[_productId], "Product already registered");
        require(bytes(_productId).length > 0, "Product ID cannot be empty");
        require(bytes(_name).length > 0, "Product name cannot be empty");
        require(_quantity > 0, "Quantity must be greater than 0");
        
        // Create product struct
        Product memory newProduct = Product({
            productId: _productId,
            name: _name,
            category: _category,
            batchNumber: _batchNumber,
            quantity: _quantity,
            unit: _unit,
            pricePerUnit: _pricePerUnit,
            farmName: _farmName,
            farmerName: _farmerName,
            farmLocation: _farmLocation,
            harvestDate: _harvestDate,
            farmingMethod: _farmingMethod,
            qualityGrade: _qualityGrade,
            registeredAt: block.timestamp,
            registeredBy: msg.sender,
            exists: true
        });
        
        // Store product
        products[_productId] = newProduct;
        isRegistered[_productId] = true;
        productIds.push(_productId);
        
        // Emit event
        emit ProductRegistered(
            _productId,
            _name,
            _batchNumber,
            msg.sender,
            block.timestamp
        );
        
        return true;
    }
    
    /**
     * @dev Get product data from blockchain
     * @param _productId Product UUID
     * @return Product struct
     */
    function getProduct(string memory _productId) public view returns (Product memory) {
        require(isRegistered[_productId], "Product not found");
        return products[_productId];
    }
    
    /**
     * @dev Verify if product exists on blockchain
     * @param _productId Product UUID
     * @return bool True if product exists
     */
    function verifyProduct(string memory _productId) public returns (bool) {
        bool exists = isRegistered[_productId];
        
        emit ProductVerified(_productId, exists, block.timestamp);
        
        return exists;
    }
    
    /**
     * @dev Check if product is registered
     * @param _productId Product UUID
     * @return bool Registration status
     */
    function isProductRegistered(string memory _productId) public view returns (bool) {
        return isRegistered[_productId];
    }
    
    /**
     * @dev Get total number of registered products
     * @return uint256 Total count
     */
    function getTotalProducts() public view returns (uint256) {
        return productIds.length;
    }
    
    /**
     * @dev Get product ID by index
     * @param _index Array index
     * @return string Product ID
     */
    function getProductIdByIndex(uint256 _index) public view returns (string memory) {
        require(_index < productIds.length, "Index out of bounds");
        return productIds[_index];
    }
    
    /**
     * @dev Get product basic info (lightweight query)
     * @param _productId Product UUID
     * @return name Product name
     * @return batchNumber Batch number
     * @return registeredAt Registration timestamp
     */
    function getProductBasicInfo(string memory _productId) 
        public 
        view 
        returns (
            string memory name,
            string memory batchNumber,
            uint256 registeredAt
        ) 
    {
        require(isRegistered[_productId], "Product not found");
        Product memory product = products[_productId];
        return (product.name, product.batchNumber, product.registeredAt);
    }
    
    /**
     * @dev Get product traceability info
     * @param _productId Product UUID
     * @return farmName Farm name
     * @return farmerName Farmer name
     * @return farmLocation Farm location
     * @return harvestDate Harvest date
     * @return farmingMethod Farming method
     */
    function getProductTraceability(string memory _productId)
        public
        view
        returns (
            string memory farmName,
            string memory farmerName,
            string memory farmLocation,
            uint256 harvestDate,
            string memory farmingMethod
        )
    {
        require(isRegistered[_productId], "Product not found");
        Product memory product = products[_productId];
        return (
            product.farmName,
            product.farmerName,
            product.farmLocation,
            product.harvestDate,
            product.farmingMethod
        );
    }
}
