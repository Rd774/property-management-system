import swaggerJsdoc from 'swagger-jsdoc';

const port = Number(process.env.PORT) || 5000;

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'Property Management System API',
    version: '1.0.0',
    description:
      'REST API for the Property Management System supporting user authentication (JWT) and role-based property management.',
  },
  servers: [
    {
      url: `http://localhost:${port}`,
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service health check' },
    { name: 'Auth', description: 'User registration, login, and profile' },
    { name: 'Properties', description: 'Public property listings and admin-only management' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Provide the JWT returned from /api/auth/register or /api/auth/login.',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
          name: { type: 'string', example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          role: { type: 'string', enum: ['USER', 'ADMIN'], example: 'USER' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      PropertyCreator: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
          name: { type: 'string', example: 'System Admin' },
        },
      },
      Property: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' },
          title: { type: 'string', example: 'Modern Downtown Apartment' },
          description: {
            type: 'string',
            example: 'Spacious 2-bedroom apartment with balcony and underground parking.',
          },
          price: { type: 'number', example: 275000 },
          location: { type: 'string', example: '123 Main St, Casablanca' },
          images: {
            type: 'array',
            items: { type: 'string', format: 'uri' },
            example: ['https://example.com/images/apt-1.jpg'],
          },
          createdById: { type: 'string', format: 'uuid' },
          createdBy: { $ref: '#/components/schemas/PropertyCreator' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100, example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', minLength: 8, maxLength: 128, example: 'StrongPass123!' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', minLength: 1, example: 'StrongPass123!' },
        },
      },
      CreatePropertyRequest: {
        type: 'object',
        required: ['title', 'description', 'price', 'location'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150, example: 'Modern Downtown Apartment' },
          description: {
            type: 'string',
            minLength: 10,
            maxLength: 5000,
            example: 'Spacious 2-bedroom apartment with balcony and underground parking.',
          },
          price: { type: 'number', exclusiveMinimum: 0, example: 275000 },
          location: { type: 'string', minLength: 2, maxLength: 255, example: '123 Main St, Casablanca' },
          images: {
            type: 'array',
            items: { type: 'string', format: 'uri' },
            default: [],
            example: ['https://example.com/images/apt-1.jpg'],
          },
        },
      },
      UpdatePropertyRequest: {
        type: 'object',
        description: 'At least one field must be provided.',
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150, example: 'Updated Apartment Title' },
          description: {
            type: 'string',
            minLength: 10,
            maxLength: 5000,
            example: 'Updated description with at least ten characters.',
          },
          price: { type: 'number', exclusiveMinimum: 0, example: 290000 },
          location: { type: 'string', minLength: 2, maxLength: 255, example: '456 Ocean Ave, Rabat' },
          images: {
            type: 'array',
            items: { type: 'string', format: 'uri' },
            example: ['https://example.com/images/apt-2.jpg'],
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Authentication required' },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'email' },
                message: { type: 'string', example: 'Please provide a valid email address' },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check (Public)',
        description: 'Public endpoint to verify that the API service is running.',
        responses: {
          200: {
            description: 'API is running',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    message: { type: 'string', example: 'Property Management System API is running' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user (Public)',
        description: 'Public endpoint. Creates a new account with the default USER role and returns a JWT.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    user: {
                      id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      name: 'Jane Doe',
                      email: 'jane@example.com',
                      role: 'USER',
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:00:00.000Z',
                    },
                    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation failed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          409: {
            description: 'Email already registered',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: {
                  status: 'error',
                  message: 'An account with this email already exists',
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login user (Public)',
        description: 'Public endpoint. Verifies email and password and returns user details with a JWT.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    user: {
                      id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      name: 'Jane Doe',
                      email: 'jane@example.com',
                      role: 'USER',
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:00:00.000Z',
                    },
                    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation failed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { status: 'error', message: 'Invalid email or password' },
              },
            },
          },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile (Protected)',
        description: 'Requires a valid Bearer JWT. Returns the currently authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Authenticated user profile',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    user: {
                      id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      name: 'Jane Doe',
                      email: 'jane@example.com',
                      role: 'USER',
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:00:00.000Z',
                    },
                  },
                },
              },
            },
          },
          401: {
            description: 'Missing, invalid, or expired token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/properties': {
      get: {
        tags: ['Properties'],
        summary: 'List all properties (Public)',
        description: 'Public endpoint. Returns all properties ordered by most recently created.',
        responses: {
          200: {
            description: 'List of properties',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  results: 1,
                  data: {
                    properties: [
                      {
                        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
                        title: 'Modern Downtown Apartment',
                        description: 'Spacious 2-bedroom apartment with balcony and underground parking.',
                        price: 275000,
                        location: '123 Main St, Casablanca',
                        images: ['https://example.com/images/apt-1.jpg'],
                        createdById: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                        createdBy: { id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', name: 'System Admin' },
                        createdAt: '2026-12-17T12:00:00.000Z',
                        updatedAt: '2026-12-17T12:00:00.000Z',
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Properties'],
        summary: 'Create a property (Admin only)',
        description: 'Protected endpoint restricted to users with the ADMIN role.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreatePropertyRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'Property created successfully',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    property: {
                      id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
                      title: 'Modern Downtown Apartment',
                      description: 'Spacious 2-bedroom apartment with balcony and underground parking.',
                      price: 275000,
                      location: '123 Main St, Casablanca',
                      images: ['https://example.com/images/apt-1.jpg'],
                      createdById: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      createdBy: { id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', name: 'System Admin' },
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:00:00.000Z',
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation failed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          403: {
            description: 'Forbidden: ADMIN role required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: {
                  status: 'error',
                  message: 'You do not have permission to perform this action',
                },
              },
            },
          },
        },
      },
    },
    '/api/properties/{id}': {
      get: {
        tags: ['Properties'],
        summary: 'Get a property by ID (Public)',
        description: 'Public endpoint. Returns a single property by its UUID.',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Property UUID',
          },
        ],
        responses: {
          200: {
            description: 'Property details',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    property: {
                      id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
                      title: 'Modern Downtown Apartment',
                      description: 'Spacious 2-bedroom apartment with balcony and underground parking.',
                      price: 275000,
                      location: '123 Main St, Casablanca',
                      images: ['https://example.com/images/apt-1.jpg'],
                      createdById: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      createdBy: { id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', name: 'System Admin' },
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:00:00.000Z',
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Invalid property ID format',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          404: {
            description: 'Property not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { status: 'error', message: 'Property not found' },
              },
            },
          },
        },
      },
      put: {
        tags: ['Properties'],
        summary: 'Update a property (Admin only)',
        description: 'Protected endpoint restricted to users with the ADMIN role.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Property UUID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdatePropertyRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Property updated successfully',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  data: {
                    property: {
                      id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
                      title: 'Updated Apartment Title',
                      description: 'Updated description with at least ten characters.',
                      price: 290000,
                      location: '456 Ocean Ave, Rabat',
                      images: ['https://example.com/images/apt-2.jpg'],
                      createdById: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                      createdBy: { id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', name: 'System Admin' },
                      createdAt: '2026-12-17T12:00:00.000Z',
                      updatedAt: '2026-12-17T12:05:00.000Z',
                    },
                  },
                },
              },
            },
          },
          400: {
            description: 'Validation failed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          403: {
            description: 'Forbidden: ADMIN role required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          404: {
            description: 'Property not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { status: 'error', message: 'Property not found' },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Properties'],
        summary: 'Delete a property (Admin only)',
        description: 'Protected endpoint restricted to users with the ADMIN role.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'Property UUID',
          },
        ],
        responses: {
          200: {
            description: 'Property deleted successfully',
            content: {
              'application/json': {
                example: {
                  status: 'success',
                  message: 'Property deleted successfully',
                },
              },
            },
          },
          400: {
            description: 'Invalid property ID format',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              },
            },
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          403: {
            description: 'Forbidden: ADMIN role required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          404: {
            description: 'Property not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { status: 'error', message: 'Property not found' },
              },
            },
          },
        },
      },
    },
  },
};

const swaggerSpec = swaggerJsdoc({
  definition: swaggerDefinition,
  apis: [],
});

export default swaggerSpec;
