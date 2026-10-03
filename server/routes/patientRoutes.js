import express from 'express';
import {
  getPatientProfileMe,
  updatePatientProfileMe,
  getAllPatients,
  getPatientById,
  togglePatientStatus,
} from '../controllers/patientController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient self-management routes
router.get('/me', protect, authorize('patient'), getPatientProfileMe);
router.patch('/me', protect, authorize('patient'), updatePatientProfileMe);

// Admin-only management routes
router.get('/', protect, authorize('admin'), getAllPatients);
router.get('/:id', protect, authorize('admin'), getPatientById);
router.patch('/:id/status', protect, authorize('admin'), togglePatientStatus);

export default router;
