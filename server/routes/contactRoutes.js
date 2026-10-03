import express from 'express';
import {
  submitContactMessage,
  getContactMessages,
  updateContactMessageStatus,
} from '../controllers/contactController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', submitContactMessage);

// Admin-only message triage
router.get('/admin/messages', protect, authorize('admin'), getContactMessages);
router.patch('/admin/messages/:id/status', protect, authorize('admin'), updateContactMessageStatus);

export default router;
