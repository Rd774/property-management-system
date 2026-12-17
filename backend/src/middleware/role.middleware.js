import AppError from '../utils/appError.js';

const VALID_ROLES = new Set(['USER', 'ADMIN']);

/**
 * Restricts route access to users whose role is in `allowedRoles`.
 * @param {...('USER' | 'ADMIN')} allowedRoles
 */
export function authorizeRoles(...allowedRoles) {
  for (const role of allowedRoles) {
    if (!VALID_ROLES.has(role)) {
      throw new Error(`Unsupported role configuration: ${role}`);
    }
  }

  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };
}
