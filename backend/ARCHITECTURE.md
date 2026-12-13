# AgriChain Backend Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                        │
│                    http://localhost:3000                        │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/HTTPS
                             │ Socket.IO (future)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Backend API Server                          │
│                   http://localhost:5000                         │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Express.js App                         │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │              Middleware Stack                      │  │  │
│  │  │  • Helmet (Security Headers)                       │  │  │
│  │  │  • CORS                                            │  │  │
│  │  │  • Compression                                     │  │  │
│  │  │  • JSON/URL-encoded Parser                         │  │  │
│  │  │  • Authentication (JWT)                            │  │  │
│  │  │  • Role Authorization                              │  │  │
│  │  │  • Validation                                      │  │  │
│  │  │  • Error Handler                                   │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │                  API Routes                        │  │  │
│  │  │                                                    │  │  │
│  │  │  /api/auth                                         │  │  │
│  │  │  ├─ POST   /register   (Public)                   │  │  │
│  │  │  ├─ POST   /login      (Public)                   │  │  │
│  │  │  ├─ POST   /refresh    (Public)                   │  │  │
│  │  │  ├─ GET    /me         (Protected)                │  │  │
│  │  │  └─ POST   /logout     (Protected)                │  │  │
│  │  │                                                    │  │  │
│  │  │  /api/harvests        (PRODUCER only)             │  │  │
│  │  │  ├─ POST   /           (Create)                   │  │  │
│  │  │  ├─ GET    /           (List with pagination)     │  │  │
│  │  │  ├─ GET    /:id        (Get details)              │  │  │
│  │  │  ├─ PATCH  /:id        (Update)                   │  │  │
│  │  │  └─ DELETE /:id        (Delete)                   │  │  │
│  │  │                                                    │  │  │
│  │  │  [Future: /api/products, /api/batches, etc.]     │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │                 Controllers                        │  │  │
│  │  │  • AuthController                                  │  │  │
│  │  │  • HarvestController                               │  │  │
│  │  └──────────────────┬─────────────────────────────────┘  │  │
│  │                     │                                     │  │
│  │  ┌──────────────────▼─────────────────────────────────┐  │  │
│  │  │                  Services                          │  │  │
│  │  │  • AuthService (Business Logic)                    │  │  │
│  │  │  • HarvestService (Business Logic)                 │  │  │
│  │  └──────────────────┬─────────────────────────────────┘  │  │
│  │                     │                                     │  │
│  │  ┌──────────────────▼─────────────────────────────────┐  │  │
│  │  │              Utilities & Configs                   │  │  │
│  │  │  • JWT (Token generation/verification)             │  │  │
│  │  │  • Encryption (bcrypt)                             │  │  │
│  │  │  • Logger (Winston)                                │  │  │
│  │  │  • Database (Prisma Client)                        │  │  │
│  │  │  • Redis (Session storage)                         │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                    ▼                 ▼
         ┌──────────────────┐  ┌──────────────────┐
         │   PostgreSQL     │  │      Redis       │
         │   Port: 5432     │  │   Port: 6379     │
         │                  │  │                  │
         │  Database:       │  │  • Refresh       │
         │  agrichain_db    │  │    Tokens        │
         │                  │  │  • Sessions      │
         │  19 Tables:      │  │  • Cache         │
         │  • users         │  │    (future)      │
         │  • organizations │  └──────────────────┘
         │  • harvests      │
         │  • products      │
         │  • orders        │
         │  • etc.          │
         └──────────────────┘
```

## Data Flow - User Authentication

```
1. User Registration
   Frontend → POST /api/auth/register
   ↓
   Validator → Check email, password strength
   ↓
   AuthService → Hash password (bcrypt)
   ↓
   Prisma → Save user to PostgreSQL
   ↓
   JWT → Generate access + refresh tokens
   ↓
   Redis → Store refresh token
   ↓
   Response → User object + tokens

2. User Login
   Frontend → POST /api/auth/login
   ↓
   Validator → Validate input
   ↓
   Prisma → Find user by email
   ↓
   bcrypt → Compare password hash
   ↓
   JWT → Generate new tokens
   ↓
   Redis → Store new refresh token
   ↓
   Prisma → Update lastLoginAt
   ↓
   Response → User object + tokens

3. Protected Request
   Frontend → GET /api/harvests (with Bearer token)
   ↓
   Auth Middleware → Verify JWT token
   ↓
   Role Middleware → Check PRODUCER role
   ↓
   HarvestController → Process request
   ↓
   HarvestService → Business logic
   ↓
   Prisma → Query database
   ↓
   Response → Harvest data
```

## Data Flow - Harvest Management

```
1. Create Harvest
   Frontend (Producer) → POST /api/harvests + JWT
   ↓
   Auth Middleware → Verify token + PRODUCER role
   ↓
   Validator → Validate harvest data
   ↓
   HarvestService → Check user role
   ↓
   Prisma → Create harvest record
   ↓
   Response → Created harvest with relations

2. List Harvests
   Frontend → GET /api/harvests?page=1&limit=20
   ↓
   Auth Middleware → Verify token
   ↓
   Validator → Validate query params
   ↓
   HarvestService → Build filter + pagination
   ↓
   Prisma → Query user's harvests
   ↓
   Response → Paginated harvest list

3. Update Harvest
   Frontend → PATCH /api/harvests/:id
   ↓
   Auth Middleware → Verify token
   ↓
   Validator → Validate update data
   ↓
   HarvestService → Check ownership
   ↓
   Prisma → Update harvest
   ↓
   Response → Updated harvest

4. Delete Harvest
   Frontend → DELETE /api/harvests/:id
   ↓
   Auth Middleware → Verify token
   ↓
   HarvestService → Check ownership + no products
   ↓
   Prisma → Delete harvest
   ↓
   Response → Success message
```

## Technology Stack

```
┌─────────────────────────────────────────────────┐
│              Application Layer                  │
│  • TypeScript 5.3.3                            │
│  • Node.js 18+                                 │
│  • Express.js 4.x                              │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│              Database Layer                     │
│  • PostgreSQL 16.11                            │
│  • Prisma ORM 5.22.0                           │
│  • 19 Tables (Users, Harvests, Products, etc.) │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│              Caching/Session Layer              │
│  • Redis 7.x                                   │
│  • ioredis 5.3.2                               │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│              Security Layer                     │
│  • JWT (jsonwebtoken 9.0.2)                    │
│  • bcrypt 5.1.1                                │
│  • helmet 7.1.0                                │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│              Validation Layer                   │
│  • express-validator 7.0.1                     │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│              Logging Layer                      │
│  • Winston 3.11.0                              │
│  • winston-daily-rotate-file 4.7.1             │
└─────────────────────────────────────────────────┘
```

## File Organization

```
backend/
├── src/
│   ├── config/          Configuration files
│   │   ├── database.ts  Prisma singleton
│   │   └── redis.ts     Redis connection
│   │
│   ├── utils/           Utility functions
│   │   ├── jwt.ts       Token management
│   │   ├── encryption.ts Password hashing
│   │   └── logger.ts    Winston logger
│   │
│   ├── types/           TypeScript types
│   │   └── express.d.ts Extended Request
│   │
│   ├── middleware/      Express middleware
│   │   ├── auth.middleware.ts      JWT verification
│   │   ├── error.middleware.ts     Error handling
│   │   └── validate.middleware.ts  Input validation
│   │
│   ├── validators/      Validation schemas
│   │   ├── auth.validator.ts
│   │   └── harvest.validator.ts
│   │
│   ├── services/        Business logic
│   │   ├── auth.service.ts
│   │   └── harvest.service.ts
│   │
│   ├── controllers/     Route handlers
│   │   ├── auth.controller.ts
│   │   └── harvest.controller.ts
│   │
│   ├── routes/          Route definitions
│   │   ├── auth.routes.ts
│   │   └── harvest.routes.ts
│   │
│   └── server.ts        Express app entry point
│
├── prisma/
│   ├── schema.prisma    Database schema
│   └── migrations/      Migration history
│
├── logs/                Log files (auto-generated)
├── uploads/             File uploads (future)
│
├── .env                 Environment variables
├── package.json         Dependencies
├── tsconfig.json        TypeScript config
└── nodemon.json         Dev server config
```

## Security Architecture

```
┌─────────────────────────────────────────────────┐
│           Client Request                        │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│  1. Helmet.js - Security Headers                │
│     • XSS Protection                            │
│     • Content Security Policy                   │
│     • HSTS                                      │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  2. CORS - Origin Validation                    │
│     • Allow: http://localhost:3000              │
│     • Credentials: true                         │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  3. JWT Authentication                          │
│     • Verify Bearer token                       │
│     • Check expiration                          │
│     • Extract user payload                      │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  4. Role Authorization                          │
│     • Check user role                           │
│     • PRODUCER, CONSUMER, etc.                  │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  5. Input Validation                            │
│     • express-validator                         │
│     • Sanitize inputs                           │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  6. Business Logic                              │
│     • Ownership verification                    │
│     • Data access control                       │
└──────────────────┬──────────────────────────────┘
                   ▼
┌─────────────────────────────────────────────────┐
│  7. Response                                    │
└─────────────────────────────────────────────────┘
```

---

## Quick Reference

### Environment Variables
```env
PORT=5000
DATABASE_URL=postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/agrichain_db
REDIS_HOST=localhost
JWT_SECRET=<generate-a-random-secret>
JWT_REFRESH_SECRET=<generate-a-different-random-secret>
CORS_ORIGIN=http://localhost:3000
```

### Start Commands
```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Database
npm run prisma:migrate
npm run prisma:studio
npm run prisma:generate
```

### Test Endpoints
```bash
# Health check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test1234","firstName":"Test","lastName":"User","role":"PRODUCER"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test1234"}'
```
