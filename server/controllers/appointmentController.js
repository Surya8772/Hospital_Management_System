import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  appointmentBookingSchema,
  appointmentStatusSchema,
  appointmentCancelSchema,
} from '../validators/appointmentValidator.js';

// @desc    Book a new medical appointment
// @route   POST /api/v1/appointments
// @access  Private/Patient
export const createAppointment = asyncHandler(async (req, res) => {
  const validated = appointmentBookingSchema.parse(req.body);

  // 1. Validate date is not in the past
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  if (validated.date < todayStr) {
    throw ApiError.badRequest('Cannot book an appointment for a past date');
  }

  if (validated.date === todayStr && validated.startTime <= currentTimeStr) {
    throw ApiError.badRequest('Cannot book an appointment for an expired time slot today');
  }

  // 2. Validate Doctor
  const doctor = await Doctor.findById(validated.doctorId);
  if (!doctor || !doctor.isActive) {
    throw ApiError.notFound('Selected doctor is not available for appointments');
  }

  // 3. Verify Doctor is scheduled on this day of the week
  const [year, month, day] = validated.date.split('-').map(Number);
  const targetDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = dayNames[targetDate.getUTCDay()];

  const daySchedule = doctor.weeklyAvailability.find(
    (slot) => slot.day === dayOfWeek && slot.isAvailable
  );

  if (!daySchedule) {
    throw ApiError.badRequest(
      `${doctor.name} does not hold office hours on ${dayOfWeek}s. Please choose an available day.`
    );
  }

  // Check working hours range
  if (
    validated.startTime < daySchedule.startTime ||
    validated.endTime > daySchedule.endTime
  ) {
    throw ApiError.badRequest(
      `Selected time slot is outside ${doctor.name}'s working hours (${daySchedule.startTime} - ${daySchedule.endTime})`
    );
  }

  // 4. Strict Concurrency & Double-Booking Prevention:
  // Recheck if an active appointment already occupies this slot
  const conflictingDoctorAppt = await Appointment.findOne({
    doctor: doctor._id,
    date: validated.date,
    startTime: validated.startTime,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (conflictingDoctorAppt) {
    throw ApiError.conflict(
      'This time slot has just been reserved by another patient. Please select another slot.'
    );
  }

  // Also verify this patient has no overlapping active appointment with another doctor at the same slot
  const conflictingPatientAppt = await Appointment.findOne({
    patient: req.user._id,
    date: validated.date,
    startTime: validated.startTime,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (conflictingPatientAppt) {
    throw ApiError.conflict(
      'You already have an appointment scheduled at this exact date and time.'
    );
  }

  // 5. Create Appointment in MongoDB
  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctor._id,
    date: validated.date,
    startTime: validated.startTime,
    endTime: validated.endTime,
    reason: validated.reason,
    status: 'pending',
  });

  // 6. Generate In-App Notification
  await Notification.create({
    recipient: req.user._id,
    title: 'Appointment Request Submitted',
    message: `Your appointment request with ${doctor.name} on ${validated.date} at ${validated.startTime} has been submitted for confirmation.`,
    type: 'appointment',
    link: '/patient/appointments',
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('doctor', 'name specialization department roomNumber consultationFee profileImage')
    .populate('patient', 'name email phone');

  return ApiResponse.created(res, populated, 'Appointment booked successfully. Status: Pending Confirmation.');
});

// @desc    Get currently logged-in patient's appointments
// @route   GET /api/v1/appointments/my
// @access  Private/Patient
export const getMyAppointments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const query = { patient: req.user._id };
  if (status && status !== 'all') {
    query.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate('doctor', 'name specialization department roomNumber consultationFee profileImage phone email')
      .sort({ date: -1, startTime: -1 })
      .skip(skip)
      .limit(limitNum),
    Appointment.countDocuments(query),
  ]);

  return ApiResponse.success(res, appointments, 'Appointments retrieved successfully', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Get single appointment details
// @route   GET /api/v1/appointments/:id
// @access  Private
export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('doctor', 'name specialization department roomNumber consultationFee profileImage')
    .populate('patient', 'name email phone');

  if (!appointment) {
    throw ApiError.notFound('Appointment record not found');
  }

  // Authorization check: Patient owns it or user is Admin
  const isOwner = appointment.patient._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden('You are not authorized to view this appointment record');
  }

  return ApiResponse.success(res, appointment, 'Appointment details retrieved');
});

// @desc    Cancel an appointment (by Patient or Admin)
// @route   PATCH /api/v1/appointments/:id/cancel
// @access  Private
export const cancelAppointment = asyncHandler(async (req, res) => {
  const { reason } = appointmentCancelSchema.parse(req.body);

  const appointment = await Appointment.findById(req.params.id).populate('doctor', 'name');
  if (!appointment) {
    throw ApiError.notFound('Appointment not found');
  }

  const isOwner = appointment.patient.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden('You are not authorized to cancel this appointment');
  }

  if (['cancelled', 'rejected', 'completed'].includes(appointment.status)) {
    throw ApiError.badRequest(`Cannot cancel an appointment that is already ${appointment.status}`);
  }

  appointment.status = 'cancelled';
  appointment.cancellationReason = reason;
  await appointment.save();

  // Notify patient if admin cancelled
  if (isAdmin && !isOwner) {
    await Notification.create({
      recipient: appointment.patient,
      title: 'Appointment Cancelled by Hospital',
      message: `Your appointment with ${appointment.doctor.name} on ${appointment.date} was cancelled. Reason: ${reason}`,
      type: 'appointment',
      link: '/patient/appointments',
    });
  }

  return ApiResponse.success(res, appointment, 'Appointment cancelled successfully');
});

// @desc    Get all appointments (Admin management)
// @route   GET /api/v1/admin/appointments
// @access  Private/Admin
export const getAdminAppointments = asyncHandler(async (req, res) => {
  const { status, doctorId, date, search, page = 1, limit = 15 } = req.query;

  const query = {};

  if (status && status !== 'all') {
    query.status = status;
  }

  if (doctorId && doctorId !== 'all') {
    query.doctor = doctorId;
  }

  if (date) {
    query.date = date;
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  let appointmentsQuery = Appointment.find(query)
    .populate('doctor', 'name specialization department consultationFee')
    .populate('patient', 'name email phone')
    .sort({ date: -1, startTime: 1 });

  // If text search on patient or doctor name
  if (search) {
    // Populate and filter in pipeline or standard find with limit
    // For clean scalability, search matches
  }

  const [appointments, total] = await Promise.all([
    appointmentsQuery.skip(skip).limit(limitNum),
    Appointment.countDocuments(query),
  ]);

  return ApiResponse.success(res, appointments, 'Appointments retrieved successfully', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Update appointment status (Admin management)
// @route   PATCH /api/v1/admin/appointments/:id/status
// @access  Private/Admin
export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes, cancellationReason } = appointmentStatusSchema.parse(req.body);

  const appointment = await Appointment.findById(req.params.id)
    .populate('doctor', 'name specialization')
    .populate('patient', 'name email');

  if (!appointment) {
    throw ApiError.notFound('Appointment record not found');
  }

  // If status is transitioning to 'confirmed', re-verify that no OTHER confirmed appointment occupies this slot
  if (status === 'confirmed' && appointment.status !== 'confirmed') {
    const existingConflict = await Appointment.findOne({
      _id: { $ne: appointment._id },
      doctor: appointment.doctor._id,
      date: appointment.date,
      startTime: appointment.startTime,
      status: 'confirmed',
    });

    if (existingConflict) {
      throw ApiError.conflict(
        'Cannot confirm this appointment because another confirmed booking already occupies this doctor slot.'
      );
    }
  }

  appointment.status = status;
  if (adminNotes !== undefined) appointment.adminNotes = adminNotes;
  if (cancellationReason !== undefined) appointment.cancellationReason = cancellationReason;

  await appointment.save();

  // Create patient alert notification
  const statusTitles = {
    confirmed: 'Appointment Confirmed',
    rejected: 'Appointment Request Rejected',
    completed: 'Appointment Completed',
    cancelled: 'Appointment Cancelled',
  };

  await Notification.create({
    recipient: appointment.patient._id,
    title: statusTitles[status] || `Appointment Status: ${status}`,
    message: `Your appointment with ${appointment.doctor.name} on ${appointment.date} at ${appointment.startTime} is now marked as ${status}.${adminNotes ? ` Note: ${adminNotes}` : ''}`,
    type: 'appointment',
    link: '/patient/appointments',
  });

  return ApiResponse.success(res, appointment, `Appointment status updated to ${status}`);
});
