import { AmbulanceRequest } from '../models/AmbulanceRequest.js';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  ambulanceRequestSchema,
  ambulanceStatusUpdateSchema,
} from '../validators/ambulanceValidator.js';

// @desc    Submit an emergency ambulance request
// @route   POST /api/v1/ambulance-requests
// @access  Public / Optional Auth
export const createAmbulanceRequest = asyncHandler(async (req, res) => {
  const validated = ambulanceRequestSchema.parse(req.body);

  const request = await AmbulanceRequest.create({
    patient: req.user ? req.user._id : null,
    requesterName: validated.requesterName,
    contactNumber: validated.contactNumber,
    pickupAddress: validated.pickupAddress,
    landmark: validated.landmark || '',
    emergencyDescription: validated.emergencyDescription,
    status: 'requested',
  });

  if (req.user) {
    await Notification.create({
      recipient: req.user._id,
      title: 'Ambulance Request Received',
      message: `Your ambulance request for "${validated.pickupAddress}" has been logged with our dispatch center.`,
      type: 'ambulance',
      link: '/patient/ambulance',
    });
  }

  return ApiResponse.created(
    res,
    {
      request,
      notice:
        'DISPATCH NOTICE: Emergency team alerted. For life-threatening emergencies requiring immediate intervention, also dial local emergency dispatch (e.g. 911 / 112) without delay.',
    },
    'Ambulance request submitted successfully'
  );
});

// @desc    Get current patient's ambulance request history
// @route   GET /api/v1/ambulance-requests/my
// @access  Private/Patient
export const getMyAmbulanceRequests = asyncHandler(async (req, res) => {
  const requests = await AmbulanceRequest.find({ patient: req.user._id }).sort({ createdAt: -1 });
  return ApiResponse.success(res, requests, 'Ambulance requests retrieved');
});

// @desc    Get all ambulance requests (Admin management)
// @route   GET /api/v1/admin/ambulance-requests
// @access  Private/Admin
export const getAdminAmbulanceRequests = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [requests, total] = await Promise.all([
    AmbulanceRequest.find(query)
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    AmbulanceRequest.countDocuments(query),
  ]);

  return ApiResponse.success(res, requests, 'Ambulance dispatch queue retrieved', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Update ambulance request status and dispatch details
// @route   PATCH /api/v1/admin/ambulance-requests/:id/status
// @access  Private/Admin
export const updateAmbulanceStatus = asyncHandler(async (req, res) => {
  const { status, assignedVehicle, assignedDriver, adminNotes } =
    ambulanceStatusUpdateSchema.parse(req.body);

  const request = await AmbulanceRequest.findById(req.params.id);
  if (!request) {
    throw ApiError.notFound('Ambulance request record not found');
  }

  request.status = status;
  if (assignedVehicle !== undefined) request.assignedVehicle = assignedVehicle;
  if (assignedDriver !== undefined) request.assignedDriver = assignedDriver;
  if (adminNotes !== undefined) request.adminNotes = adminNotes;

  await request.save();

  // Notify linked patient
  if (request.patient) {
    const statusMessages = {
      acknowledged: 'Your ambulance request has been acknowledged by dispatch.',
      dispatched: `Ambulance unit ${request.assignedVehicle || 'Assigned'} with driver ${request.assignedDriver || 'Staff'} has been dispatched.`,
      completed: 'Your emergency transit request has been completed.',
      cancelled: 'Your ambulance request was cancelled.',
    };

    await Notification.create({
      recipient: request.patient,
      title: `Ambulance Status: ${status.toUpperCase()}`,
      message: statusMessages[status] || `Ambulance status updated to ${status}.`,
      type: 'ambulance',
      link: '/patient/ambulance',
    });
  }

  return ApiResponse.success(res, request, `Ambulance status updated to ${status}`);
});
