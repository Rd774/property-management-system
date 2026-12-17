import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { getJwtSecret, USER_PUBLIC_SELECT } from '../services/auth.service.js';
import AppError from '../utils/appError.js';

/**
 * Verifies the Bearer JWT and attaches the authenticated user to `req.user`.
 */
export async function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return next(new AppError('Authentication required', 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError('Invalid or expired token', 401));
  }

  if (!decoded || typeof decoded.sub !== 'string') {
    return next(new AppError('Invalid or expired token', 401));
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: USER_PUBLIC_SELECT,
  });

  if (!user) {
    return next(new AppError('Invalid or expired token', 401));
  }

  req.user = user;
  return next();
}
