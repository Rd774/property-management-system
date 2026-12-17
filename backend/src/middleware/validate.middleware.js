import AppError from '../utils/appError.js';

/**
 * Validates `req.body` against a Zod schema and replaces it with parsed data.
 * @param {import('zod').ZodTypeAny} schema
 */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));

    return next(new AppError('Validation failed', 400, errors));
  }

  req.body = result.data;
  return next();
};

/**
 * Validates `req.params` against a Zod schema.
 * @param {import('zod').ZodTypeAny} schema
 */
export const validateParams = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.params ?? {});

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'params',
      message: issue.message,
    }));

    return next(new AppError('Validation failed', 400, errors));
  }

  req.params = result.data;
  return next();
};
