// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AgriChainSupplyChain
 * @dev Record immutable supply chain events for products and batches
 * @notice This contract handles event recording and timeline tracking
 */
contract AgriChainSupplyChain {
    
    // Supply Chain Event structure
    struct SupplyChainEvent {
        string eventId;             // UUID from database
        string entityType;          // PRODUCT, BATCH, HARVEST
        string entityId;            // UUID of product/batch/harvest
        string eventType;           // HARVESTED, PACKAGED, SHIPPED, DELIVERED, etc.
        string description;         // Event description
        string location;            // Location of event
        string latitude;            // Latitude coordinates
        string longitude;           // Longitude coordinates
        string performedBy;         // Actor who performed the event
        string performedByRole;     // Role of actor (PRODUCER, DISTRIBUTOR, etc.)
        uint256 eventDate;          // Event occurrence timestamp
        uint256 recordedAt;         // Blockchain recording timestamp
        address recordedBy;         // Ethereum address of recorder
        bool exists;                // Check if event exists
    }
    
    // Mapping: eventId => Event data
    mapping(string => SupplyChainEvent) private events;
    
    // Mapping: eventId => registration status
    mapping(string => bool) private isRegistered;
    
    // Mapping: entityId => array of event IDs (product/batch timeline)
    mapping(string => string[]) private entityTimeline;
    
    // Mapping: eventType => array of event IDs (events by type)
    mapping(string => string[]) private eventsByType;
    
    // Array to track all registered event IDs
    string[] private eventIds;
    
    // Events (Solidity events for blockchain logging)
    event EventRecorded(
        string indexed eventId,
        string indexed entityId,
        string eventType,
        address indexed recordedBy,
        uint256 timestamp
    );
    
    event EventVerified(
        string indexed eventId,
        bool isValid,
        uint256 timestamp
    );
    
    /**
     * @dev Record a new supply chain event
     * @param _eventId UUID from database
     * @param _entityType Type of entity (PRODUCT, BATCH, HARVEST)
     * @param _entityId UUID of the entity
     * @param _eventType Type of event
     * @param _description Event description
     * @param _location Location of event
     * @param _latitude Latitude
     * @param _longitude Longitude
     * @param _performedBy Actor name
     * @param _performedByRole Actor role
     * @param _eventDate Event timestamp
     */
    function recordEvent(
        string memory _eventId,
        string memory _entityType,
        string memory _entityId,
        string memory _eventType,
        string memory _description,
        string memory _location,
        string memory _latitude,
        string memory _longitude,
        string memory _performedBy,
        string memory _performedByRole,
        uint256 _eventDate
    ) public returns (bool) {
        // Validation
        require(!isRegistered[_eventId], "Event already recorded");
        require(bytes(_eventId).length > 0, "Event ID cannot be empty");
        require(bytes(_entityId).length > 0, "Entity ID cannot be empty");
        require(bytes(_eventType).length > 0, "Event type cannot be empty");
        
        // Create event struct
        SupplyChainEvent memory newEvent = SupplyChainEvent({
            eventId: _eventId,
            entityType: _entityType,
            entityId: _entityId,
            eventType: _eventType,
            description: _description,
            location: _location,
            latitude: _latitude,
            longitude: _longitude,
            performedBy: _performedBy,
            performedByRole: _performedByRole,
            eventDate: _eventDate,
            recordedAt: block.timestamp,
            recordedBy: msg.sender,
            exists: true
        });
        
        // Store event
        events[_eventId] = newEvent;
        isRegistered[_eventId] = true;
        eventIds.push(_eventId);
        
        // Add to entity timeline
        entityTimeline[_entityId].push(_eventId);
        
        // Add to events by type
        eventsByType[_eventType].push(_eventId);
        
        // Emit event
        emit EventRecorded(
            _eventId,
            _entityId,
            _eventType,
            msg.sender,
            block.timestamp
        );
        
        return true;
    }
    
    /**
     * @dev Get event data from blockchain
     * @param _eventId Event UUID
     * @return SupplyChainEvent struct
     */
    function getEvent(string memory _eventId) public view returns (SupplyChainEvent memory) {
        require(isRegistered[_eventId], "Event not found");
        return events[_eventId];
    }
    
    /**
     * @dev Get complete timeline for a product/batch
     * @param _entityId Product or Batch UUID
     * @return string[] Array of event IDs
     */
    function getEntityTimeline(string memory _entityId) public view returns (string[] memory) {
        return entityTimeline[_entityId];
    }
    
    /**
     * @dev Get all events of a specific type
     * @param _eventType Event type (HARVESTED, SHIPPED, etc.)
     * @return string[] Array of event IDs
     */
    function getEventsByType(string memory _eventType) public view returns (string[] memory) {
        return eventsByType[_eventType];
    }
    
    /**
     * @dev Get number of events for an entity
     * @param _entityId Product or Batch UUID
     * @return uint256 Event count
     */
    function getEntityEventCount(string memory _entityId) public view returns (uint256) {
        return entityTimeline[_entityId].length;
    }
    
    /**
     * @dev Verify if event exists on blockchain
     * @param _eventId Event UUID
     * @return bool True if event exists
     */
    function verifyEvent(string memory _eventId) public returns (bool) {
        bool exists = isRegistered[_eventId];
        
        emit EventVerified(_eventId, exists, block.timestamp);
        
        return exists;
    }
    
    /**
     * @dev Check if event is registered
     * @param _eventId Event UUID
     * @return bool Registration status
     */
    function isEventRegistered(string memory _eventId) public view returns (bool) {
        return isRegistered[_eventId];
    }
    
    /**
     * @dev Get total number of recorded events
     * @return uint256 Total count
     */
    function getTotalEvents() public view returns (uint256) {
        return eventIds.length;
    }
    
    /**
     * @dev Get event ID by index
     * @param _index Array index
     * @return string Event ID
     */
    function getEventIdByIndex(uint256 _index) public view returns (string memory) {
        require(_index < eventIds.length, "Index out of bounds");
        return eventIds[_index];
    }
    
    /**
     * @dev Get event basic info (lightweight query)
     * @param _eventId Event UUID
     * @return eventType Event type
     * @return location Event location
     * @return eventDate Event date
     * @return recordedAt Recording timestamp
     */
    function getEventBasicInfo(string memory _eventId)
        public
        view
        returns (
            string memory eventType,
            string memory location,
            uint256 eventDate,
            uint256 recordedAt
        )
    {
        require(isRegistered[_eventId], "Event not found");
        SupplyChainEvent memory ev = events[_eventId];
        return (ev.eventType, ev.location, ev.eventDate, ev.recordedAt);
    }
    
    /**
     * @dev Get event location details
     * @param _eventId Event UUID
     * @return location Location name
     * @return latitude Latitude
     * @return longitude Longitude
     */
    function getEventLocation(string memory _eventId)
        public
        view
        returns (
            string memory location,
            string memory latitude,
            string memory longitude
        )
    {
        require(isRegistered[_eventId], "Event not found");
        SupplyChainEvent memory ev = events[_eventId];
        return (ev.location, ev.latitude, ev.longitude);
    }
    
    /**
     * @dev Get event actor details
     * @param _eventId Event UUID
     * @return performedBy Actor name
     * @return performedByRole Actor role
     * @return recordedBy Blockchain address
     */
    function getEventActor(string memory _eventId)
        public
        view
        returns (
            string memory performedBy,
            string memory performedByRole,
            address recordedBy
        )
    {
        require(isRegistered[_eventId], "Event not found");
        SupplyChainEvent memory ev = events[_eventId];
        return (ev.performedBy, ev.performedByRole, ev.recordedBy);
    }
    
    /**
     * @dev Get latest event for an entity
     * @param _entityId Product or Batch UUID
     * @return SupplyChainEvent Latest event struct
     */
    function getLatestEvent(string memory _entityId) public view returns (SupplyChainEvent memory) {
        require(entityTimeline[_entityId].length > 0, "No events found for entity");
        
        string memory latestEventId = entityTimeline[_entityId][entityTimeline[_entityId].length - 1];
        return events[latestEventId];
    }
}
