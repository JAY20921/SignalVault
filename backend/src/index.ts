import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { config } from './config/index.js';
import { logger, morganStream } from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import routes from './routes/index.js';

// Create Express app
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser(config.COOKIE_SECRET));

// Request logging
app.use(morgan('combined', { stream: morganStream }));

// Swagger documentation
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SignalVault API',
      version: '1.0.0',
      description: `
        SignalVault - Smart Research & Workspace Portal API

        A trading intelligence platform for creating and managing Signal Cards.

        ## Authentication

        This API uses JWT tokens for authentication. You can authenticate in two ways:
        - **Cookie**: Token is automatically set as an HttpOnly cookie after login
        - **Bearer Token**: Include the token in the Authorization header

        ## Roles

        - **USER**: Can create and manage their own signals
        - **ADMIN**: Can view and manage all signals, access platform statistics
      `,
      contact: {
        name: 'SignalVault Support',
        email: 'support@signalvault.io',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.PORT}/api/v1`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            username: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Signal: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            asset: { type: 'string' },
            signalType: { type: 'string', enum: ['BUY', 'SELL', 'HOLD', 'WATCH'] },
            entryPrice: { type: 'number' },
            targetPrice: { type: 'number' },
            stopLoss: { type: 'number' },
            confidence: { type: 'integer', minimum: 0, maximum: 100 },
            riskLevel: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'EXTREME'] },
            status: { type: 'string', enum: ['ACTIVE', 'ARCHIVED', 'EXPIRED'] },
            reasoning: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            isPublic: { type: 'boolean' },
            viewCount: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateSignalInput: {
          type: 'object',
          required: ['title', 'description', 'asset', 'signalType'],
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 100 },
            description: { type: 'string', minLength: 10, maxLength: 2000 },
            asset: { type: 'string', maxLength: 20 },
            signalType: { type: 'string', enum: ['BUY', 'SELL', 'HOLD', 'WATCH'] },
            entryPrice: { type: 'number' },
            targetPrice: { type: 'number' },
            stopLoss: { type: 'number' },
            confidence: { type: 'integer', minimum: 0, maximum: 100, default: 50 },
            riskLevel: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'EXTREME'], default: 'MEDIUM' },
            reasoning: { type: 'string', maxLength: 5000 },
            tags: { type: 'array', items: { type: 'string' }, maxItems: 10 },
            isPublic: { type: 'boolean', default: false },
            expiresAt: { type: 'string', format: 'date-time' },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
            error: { type: 'string' },
            errors: { type: 'object' },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
            hasMore: { type: 'boolean' },
          },
        },
      },
    },
    tags: [
      { name: 'Authentication', description: 'User authentication endpoints' },
      { name: 'Signal Cards', description: 'Signal CRUD operations' },
      { name: 'Admin', description: 'Admin-only endpoints' },
    ],
  },
  apis: ['./src/controllers/*.ts', './src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'SignalVault API Documentation',
}));

// Swagger JSON
app.get('/api/docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// API routes
app.use('/api/v1', routes);

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Welcome to SignalVault API',
    documentation: '/api/docs',
    version: '1.0.0',
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const PORT = config.PORT;

app.listen(PORT, () => {
  logger.info(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 SignalVault API Server                                ║
║                                                            ║
║   Server:     http://localhost:${PORT}                        ║
║   API:        http://localhost:${PORT}/api/v1                 ║
║   Docs:       http://localhost:${PORT}/api/docs               ║
║   Environment: ${config.NODE_ENV.padEnd(12)}                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
