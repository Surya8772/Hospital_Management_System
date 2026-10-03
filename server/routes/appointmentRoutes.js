import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  getAdminAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient routes
router.post('/', protect, authorize('patient'), createAppointment);
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.get('/:id', protect, getAppointmentById);
router.patch('/:id/cancel', protect, cancelAppointment);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAdminAppointments);
router.patch('/admin/:id/status', protect, authorize('admin'), updateAppointmentStatus);

export default router;
