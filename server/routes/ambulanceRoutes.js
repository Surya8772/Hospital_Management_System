import express from 'express';
import {
  createAmbulanceRequest,
  getMyAmbulanceRequests,
  getAdminAmbulanceRequests,
  updateAmbulanceStatus,
} from '../controllers/ambulanceController.js';
import { protect, authorize, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', optionalAuth, createAmbulanceRequest);
router.get('/my', protect, authorize('patient'), getMyAmbulanceRequests);

// Admin-only dispatch queue
router.get('/admin/queue', protect, authorize('admin'), getAdminAmbulanceRequests);
router.patch('/admin/:id/status', protect, authorize('admin'), updateAmbulanceStatus);

export default router;
