# Frontend Development Setup

## Overview
The frontend is built using React.js and provides a user-friendly interface for all supply chain stakeholders.

## Directory Structure
```
frontend/
├── src/                 # Main source code
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── utils/          # Utility functions
│   └── App.js          # Main application component
├── public/             # Static files
├── styles/             # CSS and styling files
└── package.json        # Dependencies and scripts
```

## Key Components

### Pages
- **Dashboard**: Main overview for each user type
- **Product Registration**: Add new products to the supply chain
- **Product Tracking**: Track products through the supply chain
- **QR Scanner**: Consumer interface for product verification
- **Profile**: User account management

### Components
- **ProductCard**: Display product information
- **TrackingTimeline**: Visual supply chain progress
- **QRCodeGenerator**: Generate QR codes for products
- **NavigationBar**: Main navigation component
- **SupplyChainMap**: Visual representation of product journey

## Technology Stack
- React.js 18+
- React Router for navigation
- Axios for API calls
- Web3.js for blockchain interaction
- Bootstrap for styling
- QR Code libraries for scanning/generation

## Getting Started
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Start development server: `npm start`
4. Access application at `http://localhost:3000`

## User Types
1. **Producer**: Farmers and agricultural producers
2. **Processor**: Food processing companies
3. **Distributor**: Logistics and distribution companies
4. **Retailer**: Retail stores and markets
5. **Consumer**: End consumers with product scanning capability