import { ContactMessage } from '../models/ContactMessage.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { contactMessageSchema, contactStatusSchema } from '../validators/contactValidator.js';

// @desc    Submit public contact enquiry
// @route   POST /api/v1/contact
// @access  Public
export const submitContactMessage = asyncHandler(async (req, res) => {
  const validated = contactMessageSchema.parse(req.body);

  const contact = await ContactMessage.create(validated);

  return ApiResponse.created(
    res,
    { id: contact._id, createdAt: contact.createdAt },
    'Your message has been submitted. Our hospital care representative will get back to you shortly.'
  );
});

// @desc    Get all contact messages (Admin)
// @route   GET /api/v1/admin/contact-messages
// @access  Private/Admin
export const getContactMessages = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [messages, total] = await Promise.all([
    ContactMessage.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    ContactMessage.countDocuments(query),
  ]);

  return ApiResponse.success(res, messages, 'Contact messages retrieved', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Update contact message status / response (Admin)
// @route   PATCH /api/v1/admin/contact-messages/:id/status
// @access  Private/Admin
export const updateContactMessageStatus = asyncHandler(async (req, res) => {
  const { status, adminResponse } = contactStatusSchema.parse(req.body);

  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw ApiError.notFound('Contact message not found');
  }

  message.status = status;
  if (adminResponse !== undefined) {
    message.adminResponse = adminResponse;
  }
  await message.save();

  return ApiResponse.success(res, message, `Message status marked as ${status}`);
});
