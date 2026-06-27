# Hono Auth - Production-Grade Authentication & Authorization

A production-grade authentication and authorization backend built with **Hono**, **Cloudflare Workers**, **Neon PostgreSQL**, and **Drizzle ORM**.

## Tech Stack

- **Runtime:** Cloudflare Workers (Edge)
- **Framework:** Hono
- **Database:** Neon Serverless PostgreSQL
- **ORM:** Drizzle ORM
- **Validation:** Zod
- **JWT:** jose (Edge-compatible)
- **Password Hashing:** Web Crypto API (PBKDF2 + SHA-256)
- **Language:** TypeScript (strict mode)

## Architecture

```
src/
├── app.ts                    # App entry, middleware registration, route mounting
├── index.ts                  # Cloudflare Worker entry point
├── config/
│   ├── env.ts                # Environment variable types
│   └── database.ts           # Database connection factory
├── db/
│   └── schema/
│       ├── index.ts          # Schema re-exports
│       ├── users.ts          # Users table schema
│       └── refreshTokens.ts  # Refresh tokens table schema
├── lib/
│   ├── jwt.ts                # JWT signing & verification
│   ├── password.ts           # Password hashing & verification
│   └── crypto.ts             # Secure token generation
├── utils/
│   ├── errors.ts             # Custom error classes
│   ├── response.ts           # Standardized API response helpers
│   ├── asyncHandler.ts       # Async error wrapper
│   └── constants.ts          # Application constants
├── middleware/
│   ├── auth.middleware.ts     # JWT authentication & role authorization
│   ├── error.middleware.ts    # Global error handler
│   ├── validation.middleware.ts # Zod request validation
│   ├── logger.middleware.ts   # Request logging
│   └── rateLimit.middleware.ts # Rate limiting
└── modules/
    ├── auth/
    │   ├── auth.routes.ts     # Auth route definitions
    │   ├── auth.controller.ts # Request/response handling
    │   ├── auth.service.ts    # Business logic
    │   ├── auth.repository.ts # Database operations
    │   ├── auth.schema.ts     # Zod validation schemas
    │   └── auth.types.ts      # TypeScript interfaces
    └── user/
        ├── user.routes.ts     # User route definitions
        ├── user.controller.ts # Request/response handling
        ├── user.service.ts    # Business logic
        ├── user.repository.ts # Database operations
        └── user.schema.ts     # Zod validation schemas
```

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint            | Description              | Auth Required |
|--------|---------------------|--------------------------|---------------|
| POST   | `/api/auth/register`       | Register new user        | No            |
| POST   | `/api/auth/login`          | Login                    | No            |
| POST   | `/api/auth/refresh`        | Refresh access token     | No            |
| POST   | `/api/auth/logout`         | Logout                   | No            |
| POST   | `/api/auth/forgot-password`| Request password reset   | No            |
| POST   | `/api/auth/reset-password` | Reset password           | No            |
| POST   | `/api/auth/verify-email`   | Verify email address     | No            |

### Users (`/api/users`)

| Method | Endpoint            | Description                  | Auth Required |
|--------|---------------------|------------------------------|---------------|
| GET    | `/api/users/me`            | Get current user profile     | Yes           |
| PUT    | `/api/users/me`            | Update current user profile  | Yes           |
| GET    | `/api/users`               | List all users               | Admin         |
| GET    | `/api/users/:id`           | Get user by ID               | Admin         |
| DELETE | `/api/users/:id`           | Delete user                  | Admin         |

### Health

| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| GET    | `/api/health`              | Health check        |

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

- `DATABASE_URL` - Your Neon PostgreSQL connection string
- `JWT_SECRET` - Secret key for access token signing
- `JWT_REFRESH_SECRET` - Secret key for refresh token signing
- `ENVIRONMENT` - `development` or `production`

### 3. Generate Database Schema

```bash
npm run db:generate
```

### 4. Push Schema to Database

```bash
npm run db:push
```

### 5. Run Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:8787`.

### 6. Deploy to Cloudflare Workers

```bash
npm run deploy
```

## API Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["field: error message"]
}
```

## Security Features

- Password hashing with PBKDF2 + SHA-256 (100,000 iterations)
- Short-lived access tokens (15 minutes)
- Long-lived refresh tokens (7 days) with rotation
- Rate limiting on auth endpoints (10 requests per 15 minutes)
- Generic error messages (prevents user enumeration)
- CORS protection
- Input validation with Zod
- SQL injection protection via Drizzle ORM
- Secure token generation with Web Crypto API
- Timing attack resistant password comparison

## Testing

The architecture supports both unit and integration testing:

- **Unit Tests:** Test services and repositories in isolation
- **Integration Tests:** Test full API endpoints

```bash
# Run tests (when implemented)
npm test
```
