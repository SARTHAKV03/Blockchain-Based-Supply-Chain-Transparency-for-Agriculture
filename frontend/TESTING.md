// Mock Login Instructions for Testing

You can use these email addresses to test different user roles in the AgriChain application:

## Test Accounts

### Producer (Farmer)
- **Email**: farmer@test.com
- **Password**: any password (mock system)
- **Role**: Producer
- **Features**: Product management, shipment tracking, quality reports, QR generation

### Distributor  
- **Email**: distributor@test.com
- **Password**: any password (mock system)
- **Role**: Distributor
- **Features**: Inventory management, shipment creation, supplier relationships, analytics

### Retailer
- **Email**: retailer@test.com
- **Password**: any password (mock system) 
- **Role**: Retailer
- **Features**: Store management, product browsing, customer orders, sales reports

### Consumer
- **Email**: consumer@test.com
- **Password**: any password (mock system)
- **Role**: Consumer
- **Features**: QR scanning, product tracking, purchase history

## How to Test

1. Go to the login page at http://localhost:3001/login
2. Use any of the email addresses above
3. Enter any password (the mock system will accept anything)
4. You'll be redirected to the dashboard with role-specific content

## Dashboard Features by Role

Each role sees different:
- Statistics cards with relevant metrics
- Recent activity tailored to their workflow  
- Quick action buttons for their common tasks
- Role-specific welcome message

## Registration Testing

You can also test registration with:
- Any email address
- Any password
- Select a role from the dropdown
- The system will create a mock user account

Note: This is a mock authentication system for frontend development. In production, this will be replaced with real API calls to a secure backend server.