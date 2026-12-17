import { loginUser, registerUser } from '../services/auth.service.js';

/**
 * POST /api/auth/register
 */
export async function register(req, res) {
  const { user, token } = await registerUser(req.body);

  res.status(201).json({
    status: 'success',
    data: { user, token },
  });
}

/**
 * POST /api/auth/login
 */
export async function login(req, res) {
  const { user, token } = await loginUser(req.body);

  res.status(200).json({
    status: 'success',
    data: { user, token },
  });
}

/**
 * GET /api/auth/me
 */
export async function me(req, res) {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
}
