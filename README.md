# SignalVault - Smart Trading Intelligence Platform

A full-stack web application for creating, managing, and sharing trading signals with comprehensive authentication, role-based access control, and a modern React frontend.

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT with HTTP-only cookies
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, Rate Limiting, bcrypt

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **State Management**: React Context + Zustand
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## Features

### Authentication & Authorization
- User registration with email, username, and password
- Secure login with JWT tokens (stored in HTTP-only cookies)
- Role-based access control (USER, ADMIN)
- Session management with audit logging

### Signal Management (CRUD)
- Create trading signals with detailed analysis
- Support for BUY, SELL, HOLD, WATCH signal types
- Price targets (entry, target, stop loss)
- Risk levels (LOW, MEDIUM, HIGH, EXTREME)
- Confidence scoring (0-100%)
- Public/Private visibility settings
- Tags and categorization
- View counts and statistics

### Admin Features
- Platform-wide statistics
- User management
- All signals overview

### Security
- Password hashing with bcrypt (12 rounds)
- JWT token authentication
- HTTP-only secure cookies
- Rate limiting (100 requests per 15 minutes)
- Helmet security headers
- Input validation and sanitization
- CORS configuration

## Project Structure

```
signalvault/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── src/
│   │   ├── config/            # Configuration
│   │   ├── controllers/       # Route handlers
│   │   ├── middlewares/       # Auth, validation, error handling
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Utilities
│   │   └── validators/        # Zod schemas
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/               # Next.js pages
    │   ├── components/        # React components
    │   ├── contexts/          # React contexts
    │   ├── services/          # API services
    │   └── types/             # TypeScript types
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- SQLite (included with Node.js)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd signalvault/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL="file:./dev.db"
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRES_IN=7d
   COOKIE_SECRET=your-cookie-secret-change-in-production
   FRONTEND_URL=http://localhost:3000
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=1000
   ```

4. Set up the database:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

5. (Optional) Seed the database:
   ```bash
   npm run db:seed
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd signalvault/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## API Documentation

Once the backend is running, access the Swagger documentation at:
- **Swagger UI**: `http://localhost:5000/api/docs`
- **OpenAPI JSON**: `http://localhost:5000/api/docs.json`

### Key Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/me` - Get current user profile
- `GET /api/v1/auth/check` - Check authentication status

#### Signals
- `GET /api/v1/signals` - List signals (with filters)
- `POST /api/v1/signals` - Create new signal
- `GET /api/v1/signals/:id` - Get signal by ID
- `PUT /api/v1/signals/:id` - Update signal
- `DELETE /api/v1/signals/:id` - Delete signal
- `GET /api/v1/signals/my` - Get user's signals
- `GET /api/v1/signals/stats` - Get user statistics

## Scalability Notes

This application is designed with scalability in mind:

### Current Architecture Benefits
1. **Stateless API**: JWT-based authentication allows horizontal scaling
2. **Database Indexing**: Prisma schema includes indexes on frequently queried fields
3. **Modular Structure**: Clean separation of concerns for easy feature additions
4. **Rate Limiting**: Built-in protection against abuse

### Recommended Enhancements for Production

1. **Caching Layer (Redis)**
   - Cache frequently accessed signals
   - Store user sessions for faster auth validation
   - Rate limiting distributed across instances

2. **Database Optimization**
   - Read replicas for scaling read operations
   - Connection pooling with PgBouncer
   - Query optimization with EXPLAIN ANALYZE

3. **Load Balancing**
   - Deploy behind Nginx or AWS ALB
   - Session affinity not required (stateless design)
   - Health check endpoints available

4. **Microservices Evolution**
   - Auth service can be extracted
   - Signal service can scale independently
   - Notification service for alerts

5. **Message Queues**
   - Use Bull/BullMQ with Redis for async tasks
   - Email notifications
   - Audit log processing

6. **Container Deployment**
   - Docker containers for consistent deployments
   - Kubernetes for orchestration
   - Auto-scaling based on metrics

### Example Docker Deployment

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=file:./dev.db
    volumes:
      - sqlite_data:/app/prisma

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"

  redis:
    image: redis:alpine
    volumes:
      - redis_data:/data

volumes:
  sqlite_data:
  redis_data:
```

## Environment Variables

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | development |
| PORT | Server port | 5000 |
| DATABASE_URL | SQLite database path | file:./dev.db |
| JWT_SECRET | Secret for signing JWTs | - |
| JWT_EXPIRES_IN | Token expiration | 7d |
| COOKIE_SECRET | Secret for signing cookies | - |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## License

MIT License

## Author

**JAY20921**
- GitHub: [@JAY20921](https://github.com/JAY20921)
- Repository: [SignalVault](https://github.com/JAY20921/SignalVault)

Built with modern web technologies for trading intelligence.
