import { User } from '../models/User.js';
import { PatientProfile } from '../models/PatientProfile.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { updatePatientProfileSchema } from '../validators/patientValidator.js';

// @desc    Get currently logged in patient profile
// @route   GET /api/v1/patients/me
// @access  Private/Patient
export const getPatientProfileMe = asyncHandler(async (req, res) => {
  const profile = await PatientProfile.findOne({ user: req.user._id }).populate(
    'user',
    'name email phone role accountStatus createdAt'
  );

  if (!profile) {
    throw ApiError.notFound('Patient profile not found');
  }

  return ApiResponse.success(res, profile, 'Patient profile retrieved');
});

// @desc    Update patient profile
// @route   PATCH /api/v1/patients/me
// @access  Private/Patient
export const updatePatientProfileMe = asyncHandler(async (req, res) => {
  const validated = updatePatientProfileSchema.parse(req.body);

  // Update User fields if provided (name, phone)
  if (validated.name || validated.phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(validated.name && { name: validated.name }),
      ...(validated.phone !== undefined && { phone: validated.phone }),
    });
  }

  // Update PatientProfile
  const profileUpdates = { ...validated };
  delete profileUpdates.name;
  delete profileUpdates.phone;

  if (profileUpdates.dateOfBirth) {
    profileUpdates.dateOfBirth = new Date(profileUpdates.dateOfBirth);
  }

  const updatedProfile = await PatientProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: profileUpdates },
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name email phone role accountStatus');

  return ApiResponse.success(res, updatedProfile, 'Profile updated successfully');
});

// @desc    Get all patients (Admin management)
// @route   GET /api/v1/patients
// @access  Private/Admin
export const getAllPatients = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 15 } = req.query;

  const userQuery = { role: 'patient' };

  if (search) {
    userQuery.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [patients, total] = await Promise.all([
    User.find(userQuery).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(userQuery),
  ]);

  // Fetch profiles for these patients
  const patientIds = patients.map((p) => p._id);
  const profiles = await PatientProfile.find({ user: { $in: patientIds } });
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const combined = patients.map((p) => {
    const obj = p.toObject();
    obj.profile = profileMap.get(p._id.toString()) || null;
    return obj;
  });

  return ApiResponse.success(res, combined, 'Patients retrieved successfully', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Get single patient by ID (Admin)
// @route   GET /api/v1/patients/:id
// @access  Private/Admin
export const getPatientById = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'patient' }).select('-password');
  if (!user) {
    throw ApiError.notFound('Patient record not found');
  }

  const profile = await PatientProfile.findOne({ user: user._id });
  const result = user.toObject();
  result.profile = profile;

  return ApiResponse.success(res, result, 'Patient record retrieved');
});

// @desc    Toggle patient account status (active/suspended)
// @route   PATCH /api/v1/patients/:id/status
// @access  Private/Admin
export const togglePatientStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive', 'suspended'].includes(status)) {
    throw ApiError.badRequest('Invalid status value');
  }

  const user = await User.findOne({ _id: req.params.id, role: 'patient' });
  if (!user) {
    throw ApiError.notFound('Patient not found');
  }

  user.accountStatus = status;
  await user.save();

  return ApiResponse.success(res, { id: user._id, status: user.accountStatus }, `Patient status set to ${status}`);
});
