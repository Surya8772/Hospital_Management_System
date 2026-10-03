import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from './asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in cookie first, then Authorization header
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Authentication required: please log in to access this resource');
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'healthheaven_jwt_fallback_secret_key_123'
    );

    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
      throw ApiError.unauthorized('The user belonging to this token no longer exists');
    }

    if (currentUser.accountStatus !== 'active') {
      throw ApiError.forbidden(`Your account is currently ${currentUser.accountStatus}. Please contact support.`);
    }

    req.user = currentUser;
    next();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized('Invalid or expired authentication token');
  }
});

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden(
        `Access denied: role '${req.user?.role || 'anonymous'}' is not authorized to perform this action`
      );
    }
    next();
  };
};

export const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'healthheaven_jwt_fallback_secret_key_123'
      );
      const currentUser = await User.findById(decoded.id);
      if (currentUser && currentUser.accountStatus === 'active') {
        req.user = currentUser;
      }
    } catch {
      // Ignore token failure for optional authentication
    }
  }

  next();
});
