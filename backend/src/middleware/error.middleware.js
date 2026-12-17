import AppError from '../utils/appError.js';

/**
 * Handles unmatched routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}

/**
 * Centralized error handler that prevents leaking internal stack traces.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const payload = {
      status: 'error',
      message: err.message,
    };
    if (err.errors) {
      payload.errors = err.errors;
    }
    return res.status(err.statusCode).json(payload);
  }

  // Handle malformed JSON request bodies.
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid JSON payload',
    });
  }

  // Handle Prisma unique constraint violations cleanly (e.g., race condition on email).
  if (err?.code === 'P2002') {
    return res.status(409).json({
      status: 'error',
      message: 'A record with the provided unique value already exists',
    });
  }

  // Handle Prisma record-not-found errors cleanly.
  if (err?.code === 'P2025') {
    return res.status(404).json({
      status: 'error',
      message: 'Requested record was not found',
    });
  }

  console.error('Unhandled error:', err);

  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}
