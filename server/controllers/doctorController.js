import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { doctorSchema } from '../validators/doctorValidator.js';

// Helper to calculate time slots between start and end
const generateTimeSlots = (startTimeStr, endTimeStr, durationMinutes) => {
  const slots = [];
  const [startHour, startMin] = startTimeStr.split(':').map(Number);
  const [endHour, endMin] = endTimeStr.split(':').map(Number);

  let currentMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  while (currentMinutes + durationMinutes <= endMinutes) {
    const slotStartH = Math.floor(currentMinutes / 60);
    const slotStartM = currentMinutes % 60;
    const nextMinutes = currentMinutes + durationMinutes;
    const slotEndH = Math.floor(nextMinutes / 60);
    const slotEndM = nextMinutes % 60;

    const pad = (n) => String(n).padStart(2, '0');
    const start = `${pad(slotStartH)}:${pad(slotStartM)}`;
    const end = `${pad(slotEndH)}:${pad(slotEndM)}`;

    slots.push({ startTime: start, endTime: end });
    currentMinutes = nextMinutes;
  }

  return slots;
};

// @desc    Get all doctors with filtering and pagination
// @route   GET /api/v1/doctors
// @access  Public
export const getDoctors = asyncHandler(async (req, res) => {
  const { search, specialization, department, activeOnly = 'true', page = 1, limit = 12 } = req.query;

  const query = {};

  if (activeOnly === 'true') {
    query.isActive = true;
  }

  if (specialization && specialization !== 'All') {
    query.specialization = { $regex: new RegExp(`^${specialization}$`, 'i') };
  }

  if (department && department !== 'All') {
    query.department = { $regex: new RegExp(department, 'i') };
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [doctors, total] = await Promise.all([
    Doctor.find(query).sort({ isFeatured: -1, name: 1 }).skip(skip).limit(limitNum),
    Doctor.countDocuments(query),
  ]);

  return ApiResponse.success(res, doctors, 'Doctors retrieved successfully', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Get doctor by ID
// @route   GET /api/v1/doctors/:id
// @access  Public
export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw ApiError.notFound('Doctor profile not found');
  }

  return ApiResponse.success(res, doctor, 'Doctor profile retrieved successfully');
});

// @desc    Get doctor availability slots for a specific date
// @route   GET /api/v1/doctors/:id/availability?date=YYYY-MM-DD
// @access  Public
export const getDoctorAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw ApiError.badRequest('A valid date in YYYY-MM-DD format is required');
  }

  const doctor = await Doctor.findById(id);
  if (!doctor || !doctor.isActive) {
    throw ApiError.notFound('Doctor not found or currently unavailable');
  }

  // Parse date and determine Day of Week
  // Parse in UTC/Local safely
  const [year, month, day] = date.split('-').map(Number);
  const targetDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = dayNames[targetDate.getUTCDay()];

  // Find day schedule in doctor's weeklyAvailability
  const daySchedule = doctor.weeklyAvailability.find(
    (slot) => slot.day === dayOfWeek && slot.isAvailable
  );

  if (!daySchedule) {
    return ApiResponse.success(res, {
      date,
      dayOfWeek,
      isAvailable: false,
      slots: [],
      message: `Doctor does not hold office hours on ${dayOfWeek}s.`,
    });
  }

  // Generate standard slots for this day
  const rawSlots = generateTimeSlots(
    daySchedule.startTime,
    daySchedule.endTime,
    daySchedule.slotDurationMinutes || 30
  );

  // Fetch all active appointments booked for this doctor on this date
  const bookedAppointments = await Appointment.find({
    doctor: id,
    date,
    status: { $in: ['pending', 'confirmed'] },
  }).select('startTime endTime');

  const bookedStartTimes = new Set(bookedAppointments.map((a) => a.startTime));

  // Determine current time in case the target date is today
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const isToday = date === todayStr;
  const currentHoursMins = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const processedSlots = rawSlots.map((slot) => {
    const isBooked = bookedStartTimes.has(slot.startTime);
    const isPast = isToday && slot.startTime <= currentHoursMins;
    return {
      startTime: slot.startTime,
      endTime: slot.endTime,
      isAvailable: !isBooked && !isPast,
      isBooked,
      isPast,
    };
  });

  return ApiResponse.success(res, {
    date,
    dayOfWeek,
    isAvailable: true,
    consultationFee: doctor.consultationFee,
    slots: processedSlots,
  });
});

// @desc    Create a new doctor profile
// @route   POST /api/v1/doctors
// @access  Private/Admin
export const createDoctor = asyncHandler(async (req, res) => {
  const validated = doctorSchema.parse(req.body);

  const existing = await Doctor.findOne({ email: validated.email });
  if (existing) {
    throw ApiError.conflict('A doctor with this email address already exists');
  }

  const doctor = await Doctor.create(validated);
  return ApiResponse.created(res, doctor, 'Doctor profile successfully created');
});

// @desc    Update a doctor profile
// @route   PATCH /api/v1/doctors/:id
// @access  Private/Admin
export const updateDoctor = asyncHandler(async (req, res) => {
  const validated = doctorSchema.partial().parse(req.body);

  const doctor = await Doctor.findByIdAndUpdate(req.params.id, validated, {
    new: true,
    runValidators: true,
  });

  if (!doctor) {
    throw ApiError.notFound('Doctor profile not found');
  }

  return ApiResponse.success(res, doctor, 'Doctor profile updated successfully');
});

// @desc    Deactivate / Delete doctor profile
// @route   DELETE /api/v1/doctors/:id
// @access  Private/Admin
export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw ApiError.notFound('Doctor profile not found');
  }

  // Soft delete by deactivating
  doctor.isActive = false;
  await doctor.save();

  return ApiResponse.success(res, null, 'Doctor profile deactivated successfully');
});
