import express from 'express';
import {
  getDashboardStats,
  getDashboardAppointments,
  getDoctorDistribution,
} from '../controllers/adminDashboardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin')); // All admin routes require admin role

router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/appointments', getDashboardAppointments);
router.get('/dashboard/doctor-distribution', getDoctorDistribution);

export default router;
