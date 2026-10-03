import express from 'express';
import {
  getBloodInventory,
  getBloodByGroup,
  createBloodTransaction,
  getBloodTransactions,
  submitBloodEnquiry,
} from '../controllers/bloodBankController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getBloodInventory);
router.get('/:group', getBloodByGroup);
router.post('/enquiries', submitBloodEnquiry);

// Admin-only transaction management
router.post('/transactions', protect, authorize('admin'), createBloodTransaction);
router.get('/transactions/history', protect, authorize('admin'), getBloodTransactions);

export default router;
