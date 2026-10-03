import crypto from 'crypto';
import { User } from '../models/User.js';
import { PatientProfile } from '../models/PatientProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { sendTokenResponse, clearTokenResponse } from '../utils/jwt.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updatePasswordSchema,
} from '../validators/authValidator.js';

// @desc    Register a new patient
// @route   POST /api/v1/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const validated = registerSchema.parse(req.body);

  const existingUser = await User.findOne({ email: validated.email });
  if (existingUser) {
    throw ApiError.conflict('An account with this email address already exists');
  }

  // Create patient user - strictly enforce patient role
  const user = await User.create({
    name: validated.name,
    email: validated.email,
    password: validated.password,
    phone: validated.phone || '',
    role: 'patient',
    accountStatus: 'active',
  });

  // Create linked patient profile
  const profile = await PatientProfile.create({
    user: user._id,
    gender: validated.gender || 'prefer-not-to-say',
    dateOfBirth: validated.dateOfBirth ? new Date(validated.dateOfBirth) : undefined,
    bloodGroup: validated.bloodGroup || 'Unknown',
    address: validated.address || {},
    emergencyContactName: validated.emergencyContactName || '',
    emergencyContactPhone: validated.emergencyContactPhone || '',
  });

  const responseUser = user.toObject();
  responseUser.profile = profile;

  return sendTokenResponse(responseUser, 201, res, 'Registration successful. Welcome to HealthHeaven!');
});

// @desc    Login user (Patient or Admin)
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.accountStatus !== 'active') {
    throw ApiError.forbidden(`Your account is ${user.accountStatus}. Please contact hospital support.`);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  let userObj = user.toObject();
  if (user.role === 'patient') {
    const profile = await PatientProfile.findOne({ user: user._id });
    userObj.profile = profile;
  }

  return sendTokenResponse(userObj, 200, res, `Welcome back, ${user.name}`);
});

// @desc    Logout current user
// @route   POST /api/v1/auth/logout
// @access  Public
export const logout = asyncHandler(async (req, res) => {
  return clearTokenResponse(res, 'Successfully logged out');
});

// @desc    Get currently authenticated user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  let user = await User.findById(req.user._id);
  if (!user) {
    throw ApiError.notFound('User record not found');
  }

  let userObj = user.toObject();
  if (user.role === 'patient') {
    const profile = await PatientProfile.findOne({ user: user._id });
    userObj.profile = profile;
  }

  return res.status(200).json({
    success: true,
    data: {
      user: userObj,
    },
  });
});

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body);

  const user = await User.findOne({ email });
  if (!user) {
    // Return friendly generic message to prevent email enumeration
    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been generated.',
    });
  }

  // Generate random reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes

  await user.save({ validateBeforeSave: false });

  // For demonstration / development without SMTP, return token in dev mode
  return res.status(200).json({
    success: true,
    message: 'Password reset token generated. In production, this link is emailed.',
    ...(process.env.NODE_ENV === 'development' && {
      demoResetToken: resetToken,
      resetUrl: `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/reset-password?token=${resetToken}`,
    }),
  });
});

// @desc    Reset password using token
// @route   POST /api/v1/auth/reset-password
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = resetPasswordSchema.parse(req.body);

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw ApiError.badRequest('Invalid or expired password reset token');
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return sendTokenResponse(user, 200, res, 'Password has been successfully reset');
});

// @desc    Update password for authenticated user
// @route   PATCH /api/v1/auth/update-password
// @access  Private
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = updatePasswordSchema.parse(req.body);

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.badRequest('Current password does not match');
  }

  user.password = newPassword;
  await user.save();

  return sendTokenResponse(user, 200, res, 'Password successfully updated');
});
