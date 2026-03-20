/**
 * SignalVault - Swagger/OpenAPI Configuration
 */

import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SignalVault API',
      version: '1.0.0',
      description: `
# SignalVault API Documentation

SignalVault is a smart research and workspace portal for trading intelligence.
This API provides endpoints for managing users, authentication, and signal cards.

## Authentication

Most endpoints require authentication via JWT token. The token can be provided in two ways:
1. **HttpOnly Cookie** (recommended for web clients)
2. **Authorization Header**: \`Bearer <token>\`

## Rate Limiting

API requests are rate limited to prevent abuse:
- 100 requests per 15 minutes per IP

## Error Responses

All error responses follow this format:
\`\`\`json
{
  "success": false,
  "error": "Error message",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
\`\`\`
      `,
      contact: {
        name: 'SignalVault Support',
        email: 'support@signalvault.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'Development server',
      },
      {
        url: 'https://api.signalvault.com/api/v1',
        description: 'Production server',
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints',
      },
      {
        name: 'Users',
        description: 'User management endpoints',
      },
      {
        name: 'Signal Cards',
        description: 'Trading signal card operations',
      },
      {
        name: 'Admin',
        description: 'Administrative operations (Admin only)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
          description: 'HttpOnly cookie containing JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'cuid' },
            email: { type: 'string', format: 'email' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] },
            avatar: { type: 'string', nullable: true },
            isActive: { type: 'boolean' },
            lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SignalCard: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'cuid' },
            title: { type: 'string' },
            description: { type: 'string' },
            asset: { type: 'string' },
            assetCategory: {
              type: 'string',
              enum: ['CRYPTO', 'STOCKS', 'FOREX', 'COMMODITIES', 'INDICES', 'DEFI', 'NFT'],
            },
            signalType: {
              type: 'string',
              enum: ['BUY', 'SELL', 'HOLD', 'STRONG_BUY', 'STRONG_SELL'],
            },
            riskLevel: {
              type: 'string',
              enum: ['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH'],
            },
            confidenceScore: { type: 'integer', minimum: 0, maximum: 100 },
            entryPrice: { type: 'number', nullable: true },
            targetPrice: { type: 'number', nullable: true },
            stopLoss: { type: 'number', nullable: true },
            timeframe: { type: 'string', nullable: true },
            analysis: { type: 'string', nullable: true },
            status: {
              type: 'string',
              enum: ['DRAFT', 'ACTIVE', 'ARCHIVED', 'EXPIRED'],
            },
            isPinned: { type: 'boolean' },
            viewCount: { type: 'integer' },
            tags: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                },
              },
            },
            user: { $ref: '#/components/schemas/User' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateSignalInput: {
          type: 'object',
          required: ['title', 'description', 'asset', 'signalType', 'riskLevel'],
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 100 },
            description: { type: 'string', minLength: 10, maxLength: 500 },
            asset: { type: 'string', maxLength: 20 },
            assetCategory: {
              type: 'string',
              enum: ['CRYPTO', 'STOCKS', 'FOREX', 'COMMODITIES', 'INDICES', 'DEFI', 'NFT'],
              default: 'CRYPTO',
            },
            signalType: {
              type: 'string',
              enum: ['BUY', 'SELL', 'HOLD', 'STRONG_BUY', 'STRONG_SELL'],
            },
            riskLevel: {
              type: 'string',
              enum: ['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH'],
            },
            confidenceScore: { type: 'integer', minimum: 0, maximum: 100, default: 50 },
            entryPrice: { type: 'number' },
            targetPrice: { type: 'number' },
            stopLoss: { type: 'number' },
            timeframe: { type: 'string', maxLength: 10 },
            analysis: { type: 'string', maxLength: 5000 },
            tags: {
              type: 'array',
              items: { type: 'string' },
              maxItems: 10,
            },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        PaginatedResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'array', items: {} },
            meta: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
                hasNext: { type: 'boolean' },
                hasPrev: { type: 'boolean' },
              },
            },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                success: false,
                error: 'Authentication required',
              },
            },
          },
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                success: false,
                error: 'Admin access required',
              },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                success: false,
                error: 'Resource not found',
              },
            },
          },
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                success: false,
                error: 'Validation failed',
                errors: [
                  { field: 'email', message: 'Invalid email format' },
                ],
              },
            },
          },
        },
      },
    },
    security: [
      { bearerAuth: [] },
      { cookieAuth: [] },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
