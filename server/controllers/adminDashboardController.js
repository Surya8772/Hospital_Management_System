import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { AmbulanceRequest } from '../models/AmbulanceRequest.js';
import { BloodInventory } from '../models/BloodInventory.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Service } from '../models/Service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

// @desc    Get aggregate KPIs and counts for Admin Dashboard
// @route   GET /api/v1/admin/dashboard/stats
// @access  Private/Admin
export const getDashboardStats = asyncHandler(async (req, res) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [
    totalPatients,
    totalDoctors,
    todayAppointments,
    pendingAppointments,
    completedAppointments,
    cancelledAppointments,
    pendingAmbulanceRequests,
    unreadMessages,
    totalServices,
    bloodInventoryItems,
  ] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    Doctor.countDocuments({ isActive: true }),
    Appointment.countDocuments({ date: todayStr }),
    Appointment.countDocuments({ status: 'pending' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'cancelled' }),
    AmbulanceRequest.countDocuments({ status: { $in: ['requested', 'acknowledged'] } }),
    ContactMessage.countDocuments({ status: 'unread' }),
    Service.countDocuments({ isActive: true }),
    BloodInventory.find().select('bloodGroup availableUnits lowStockThreshold'),
  ]);

  const lowStockBloodAlerts = bloodInventoryItems.filter(
    (item) => item.availableUnits <= item.lowStockThreshold
  ).length;

  const totalBloodUnits = bloodInventoryItems.reduce(
    (sum, item) => sum + item.availableUnits,
    0
  );

  return ApiResponse.success(res, {
    totalPatients,
    totalDoctors,
    todayAppointments,
    pendingAppointments,
    completedAppointments,
    cancelledAppointments,
    pendingAmbulanceRequests,
    unreadMessages,
    totalServices,
    lowStockBloodAlerts,
    totalBloodUnits,
  }, 'Dashboard statistics retrieved');
});

// @desc    Get appointment trends and status distribution charts
// @route   GET /api/v1/admin/dashboard/appointments
// @access  Private/Admin
export const getDashboardAppointments = asyncHandler(async (req, res) => {
  // 1. Status distribution aggregation
  const statusStats = await Appointment.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const formattedStatus = statusStats.map((item) => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    value: item.count,
    status: item._id,
  }));

  // 2. Trend for recent days (past 7 days)
  const pastDays = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    pastDays.push(d.toISOString().split('T')[0]);
  }

  const trendStats = await Appointment.aggregate([
    {
      $match: {
        date: { $in: pastDays },
      },
    },
    {
      $group: {
        _id: '$date',
        total: { $sum: 1 },
        confirmed: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
      },
    },
  ]);

  const trendMap = new Map(trendStats.map((item) => [item._id, item]));

  const trends = pastDays.map((dateStr) => {
    const entry = trendMap.get(dateStr) || { total: 0, confirmed: 0, completed: 0 };
    // Format label like "Oct 03"
    const [, m, d] = dateStr.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const label = `${months[parseInt(m, 10) - 1]} ${d}`;

    return {
      date: dateStr,
      label,
      total: entry.total,
      confirmed: entry.confirmed,
      completed: entry.completed,
    };
  });

  // 3. Recent 5 Appointments
  const recentAppointments = await Appointment.find()
    .populate('doctor', 'name specialization profileImage')
    .populate('patient', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(6);

  return ApiResponse.success(res, {
    statusDistribution: formattedStatus,
    trends,
    recentAppointments,
  }, 'Dashboard appointments data retrieved');
});

// @desc    Get doctor distribution by specialization
// @route   GET /api/v1/admin/dashboard/doctor-distribution
// @access  Private/Admin
export const getDoctorDistribution = asyncHandler(async (req, res) => {
  const distribution = await Doctor.aggregate([
    {
      $match: { isActive: true },
    },
    {
      $group: {
        _id: '$specialization',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  const formatted = distribution.map((item) => ({
    specialization: item._id,
    count: item.count,
  }));

  return ApiResponse.success(res, formatted, 'Doctor distribution retrieved');
});
