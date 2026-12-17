import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
import authRoutes from './routes/auth.routes.js';
import propertyRoutes from './routes/property.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

const app = express();

// Parse incoming JSON request payloads.
app.use(express.json());

/**
 * Health-check endpoint to verify the API service is up and responsive.
 */
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Property Management System API is running',
    timestamp: new Date().toISOString(),
  });
});

// API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Authentication routes
app.use('/api/auth', authRoutes);

// Property routes
app.use('/api/properties', propertyRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
