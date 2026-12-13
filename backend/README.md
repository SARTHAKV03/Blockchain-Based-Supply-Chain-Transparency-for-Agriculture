# AgriChain Backend API

Backend API for AgriChain - A comprehensive supply chain management system for agricultural products with real-time synchronization, quality control, and traceability features.

## 🚀 Technology Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js with TypeScript
- **Database:** PostgreSQL 15+ with Prisma ORM
- **Caching & Pub/Sub:** Redis
- **Real-Time:** Socket.IO
- **Authentication:** JWT (JSON Web Tokens)
- **Image Processing:** Sharp, Multer
- **Logging:** Winston
- **Testing:** Jest, Supertest
- **Code Quality:** ESLint, Prettier

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration files
│   ├── controllers/         # Request handlers
│   ├── services/            # Business logic layer
│   ├── routes/              # API route definitions
│   ├── middleware/          # Express middleware
│   ├── validators/          # Request validation schemas
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   ├── sockets/             # Socket.IO event handlers
│   ├── jobs/                # Background job processors
│   └── server.ts            # Application entry point
├── prisma/
│   ├── schema.prisma        # Database schema
│   ├── migrations/          # Database migrations
│   └── seed.ts              # Database seeding script
├── tests/
│   ├── unit/                # Unit tests
│   ├── integration/         # Integration tests
│   └── e2e/                 # End-to-end tests
├── uploads/                 # Temporary file storage
├── logs/                    # Application logs
└── dist/                    # Compiled JavaScript (generated)
```

## 🗄️ Database Schema

The PostgreSQL database consists of **19 normalized tables**:

### Core Tables
- **users** - User accounts (Producer, Consumer, Admin, etc.)
- **organizations** - Farms, processing facilities, retailers
- **certifications** - Organic, quality, safety certifications

### Producer Tables
- **harvests** - Harvest records from farms
- **products** - Products created from harvests
- **product_images** - Product photo gallery
- **product_certifications** - Product certification links
- **nutritional_info** - Nutritional data for Health & Nutrition

### Batch Management
- **product_batches** - Grouped products for shipment
- **batch_products** - Many-to-many batch-product relationship

### Quality Control
- **quality_inspections** - Quality inspection records
- **quality_inspection_images** - Inspection photos

### Consumer Tables
- **orders** - Consumer orders
- **order_items** - Products in each order
- **order_delivery_details** - Delivery address snapshot
- **order_tracking_events** - Real-time order tracking
- **delivery_addresses** - Saved customer addresses
- **favorites** - Consumer favorite products

### Supply Chain
- **supply_chain_events** - Product movement tracking

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 15+
- Redis Server
- Git

### 1. Clone and Install

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Update the following variables:

```env
# Database
DATABASE_URL="postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/agrichain_db"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=<generate-a-random-secret>
JWT_REFRESH_SECRET=<generate-a-different-random-secret>

# Frontend URL
CORS_ORIGIN=http://localhost:3000
```

### 3. Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# Create database and run migrations
npm run prisma:migrate

# Seed initial data (optional)
npm run prisma:seed

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

### 4. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:5000`

### 5. Build for Production

```bash
npm run build
npm start
```

## 📡 API Endpoints

### Authentication (`/api/auth`)
```
POST   /register          - User registration
POST   /login             - Login with JWT
POST   /logout            - Logout
POST   /refresh-token     - Refresh JWT
GET    /me                - Get current user
PUT    /profile           - Update profile
PUT    /change-password   - Change password
POST   /forgot-password   - Request password reset
POST   /reset-password    - Reset password
```

### Producer - Harvests (`/api/harvests`)
```
POST   /                  - Create harvest
GET    /                  - Get all harvests (filters, pagination)
GET    /:id               - Get harvest details
PUT    /:id               - Update harvest
DELETE /:id               - Delete harvest
POST   /:id/convert       - Convert harvest to product
GET    /stats             - Get harvest statistics
```

### Producer - Products (`/api/products`)
```
POST   /                  - Create product
GET    /                  - Get all products (filters, search)
GET    /:id               - Get product details
PUT    /:id               - Update product
DELETE /:id               - Delete product
POST   /:id/images        - Upload product images
GET    /:id/history       - Get product supply chain history
POST   /:id/qr-code       - Generate QR code
```

### Producer - Batches (`/api/batches`)
```
POST   /                  - Create batch
GET    /                  - Get all batches
GET    /:id               - Get batch details
PUT    /:id               - Update batch
POST   /:id/products      - Add products to batch
PUT    /:id/status        - Update batch status
POST   /:id/ship          - Mark as shipped
```

### Producer - Quality Control (`/api/quality`)
```
POST   /inspections              - Create inspection
GET    /inspections              - Get all inspections
GET    /inspections/:id          - Get inspection details
PUT    /inspections/:id          - Update inspection
POST   /inspections/:id/images   - Upload inspection images
POST   /inspections/:id/approve  - Approve inspection
POST   /inspections/:id/reject   - Reject inspection
```

### Consumer - Marketplace (`/api/marketplace`)
```
GET    /products          - Get marketplace products
GET    /products/:id      - Get product details
GET    /featured          - Get featured products
GET    /categories        - Get product categories
GET    /search            - Search products
```

### Consumer - Orders (`/api/orders`)
```
POST   /                  - Create order (checkout)
GET    /                  - Get user's orders
GET    /:id               - Get order details
PUT    /:id/cancel        - Cancel order
GET    /:id/tracking      - Get tracking events
GET    /:id/invoice       - Get invoice
```

### Consumer - Favorites (`/api/favorites`)
```
GET    /                  - Get user favorites
POST   /                  - Add to favorites
DELETE /:productId        - Remove from favorites
```

### Consumer - Addresses (`/api/addresses`)
```
GET    /                  - Get delivery addresses
POST   /                  - Add new address
GET    /:id               - Get specific address
PUT    /:id               - Update address
DELETE /:id               - Delete address
```

### Analytics (`/api/analytics`)
```
GET    /dashboard         - Dashboard statistics
GET    /products          - Product analytics
GET    /harvests          - Harvest analytics
GET    /orders            - Order analytics
GET    /quality           - Quality metrics
```

## 🔌 Real-Time Events (Socket.IO)

### Event Types

**Harvest Events:**
- `harvest:created`
- `harvest:updated`
- `harvest:deleted`

**Product Events:**
- `product:created`
- `product:updated`
- `product:deleted`
- `marketplace:new-product`
- `marketplace:availability-changed`

**Batch Events:**
- `batch:status-changed`
- `batch:ready-for-shipment`

**Order Events:**
- `order:placed`
- `order:status-updated`
- `order:tracking-updated`

**Quality Events:**
- `quality:inspection-completed`

**Favorite Events:**
- `favorites:price-changed`

### Connection

```javascript
// Client connection
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Listen to events
socket.on('order:status-updated', (data) => {
  console.log('Order status updated:', data);
});
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **RBAC** - Role-based access control
- **Rate Limiting** - 100 requests per 15 minutes
- **Helmet.js** - Security headers
- **CORS** - Configurable origin whitelist
- **Input Validation** - express-validator on all inputs
- **Password Hashing** - bcrypt with 12 rounds
- **SQL Injection Protection** - Prisma parameterized queries
- **XSS Protection** - Input sanitization

## 📊 Logging

Logs are stored in `logs/` directory:
- `error.log` - Error logs only
- `combined.log` - All logs
- `access.log` - HTTP access logs

View logs in real-time:
```bash
tail -f logs/combined.log
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Watch mode
npm run test:watch

# Coverage report
npm test -- --coverage
```

## 🔧 Development Commands

```bash
# Development server with hot reload
npm run dev

# Build TypeScript
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format

# Database commands
npm run prisma:generate   # Generate Prisma Client
npm run prisma:migrate    # Run migrations
npm run prisma:studio     # Open Prisma Studio
npm run db:push           # Push schema to database
npm run db:reset          # Reset database
```

## 📦 Database Migrations

### Create a new migration

```bash
npm run prisma:migrate -- --name add_new_feature
```

### Apply migrations

```bash
npm run prisma:migrate
```

### Reset database (development only)

```bash
npm run db:reset
```

## 🚀 Deployment

### Production Environment Variables

Ensure all production variables are set:
```env
NODE_ENV=production
DATABASE_URL=<production-database-url>
JWT_SECRET=<strong-production-secret>
REDIS_HOST=<production-redis-host>
```

### Build and Deploy

```bash
# Build
npm run build

# Start production server
npm run start:prod
```

### Using PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start dist/server.js --name agrichain-backend

# Monitor
pm2 monit

# View logs
pm2 logs agrichain-backend

# Restart
pm2 restart agrichain-backend
```

## 📈 Performance Optimization

- **Database Indexing** - All foreign keys and frequently queried columns
- **Redis Caching** - Marketplace products, dashboard stats
- **Connection Pooling** - Prisma connection pool configuration
- **Image Optimization** - Sharp for image resizing and WebP conversion
- **Pagination** - Limit results to 20-50 per page
- **Query Optimization** - Avoid N+1 queries with Prisma includes

## 🔍 Monitoring

### Health Check Endpoint

```bash
GET http://localhost:5000/api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-07T10:30:00Z",
  "uptime": 3600,
  "database": "connected",
  "redis": "connected"
}
```

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
sudo service postgresql status

# Verify connection string in .env
echo $DATABASE_URL

# Test connection
npm run prisma:studio
```

### Redis Connection Issues

```bash
# Check Redis is running
redis-cli ping

# Should return: PONG
```

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

## 📚 API Documentation

Once the server is running, access Swagger documentation at:

```
http://localhost:5000/api/docs
```

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Write tests
4. Run linting and tests
5. Submit pull request

## 📄 License

MIT License - See LICENSE file for details

## 👥 Team

AgriChain Development Team

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

**Ready for Phase 1 Implementation** ✅
- ✅ Project structure created
- ✅ Package.json with all dependencies
- ✅ TypeScript configuration
- ✅ Database schema designed (19 tables)
- ✅ Environment variables template
- ✅ Testing configuration
- ✅ Linting and formatting setup

**Next Steps:**
1. Run `npm install` in backend directory
2. Set up PostgreSQL database
3. Configure `.env` file
4. Run database migrations
5. Begin Phase 2: Authentication implementation


## Database Schema

### User Model
- id, email, password, role, organization, created_at

### Product Model
- id, name, type, batch_number, origin, current_owner, status, blockchain_hash

### Event Model
- id, product_id, event_type, timestamp, location, owner, transaction_hash

### Organization Model
- id, name, type, address, certification, blockchain_address

## Getting Started
1. Navigate to backend directory
2. Install dependencies: `npm install`
3. Set up environment variables
4. Start development server: `npm run dev`
5. API will be available at `http://localhost:5000`

## Environment Variables
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/agrichain
JWT_SECRET=your_jwt_secret_key
BLOCKCHAIN_NETWORK_URL=your_blockchain_rpc_url
```