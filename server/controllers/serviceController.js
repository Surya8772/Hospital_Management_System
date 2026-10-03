import { Service } from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { serviceSchema } from '../validators/serviceValidator.js';

// Helper slug generator
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

// @desc    Get all hospital services
// @route   GET /api/v1/services
// @access  Public
export const getServices = asyncHandler(async (req, res) => {
  const { category, activeOnly = 'true' } = req.query;

  const query = {};
  if (activeOnly === 'true') {
    query.isActive = true;
  }
  if (category && category !== 'All') {
    query.category = category;
  }

  const services = await Service.find(query).sort({ category: 1, name: 1 });
  return ApiResponse.success(res, services, 'Services retrieved successfully');
});

// @desc    Get single service by ID or slug
// @route   GET /api/v1/services/:id
// @access  Public
export const getServiceById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

  const service = isObjectId
    ? await Service.findById(id)
    : await Service.findOne({ slug: id });

  if (!service) {
    throw ApiError.notFound('Hospital service not found');
  }

  return ApiResponse.success(res, service, 'Service details retrieved');
});

// @desc    Create new service (Admin)
// @route   POST /api/v1/services
// @access  Private/Admin
export const createService = asyncHandler(async (req, res) => {
  const validated = serviceSchema.parse(req.body);
  const slug = slugify(validated.name);

  const existing = await Service.findOne({ $or: [{ name: validated.name }, { slug }] });
  if (existing) {
    throw ApiError.conflict('A service with this name or slug already exists');
  }

  const service = await Service.create({
    ...validated,
    slug,
  });

  return ApiResponse.created(res, service, 'Hospital service created successfully');
});

// @desc    Update service (Admin)
// @route   PATCH /api/v1/services/:id
// @access  Private/Admin
export const updateService = asyncHandler(async (req, res) => {
  const validated = serviceSchema.partial().parse(req.body);

  if (validated.name) {
    validated.slug = slugify(validated.name);
  }

  const service = await Service.findByIdAndUpdate(req.params.id, validated, {
    new: true,
    runValidators: true,
  });

  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  return ApiResponse.success(res, service, 'Hospital service updated successfully');
});

// @desc    Delete/Deactivate service (Admin)
// @route   DELETE /api/v1/services/:id
// @access  Private/Admin
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw ApiError.notFound('Service not found');
  }

  service.isActive = !service.isActive; // Toggle or deactivate
  await service.save();

  return ApiResponse.success(
    res,
    service,
    `Service successfully ${service.isActive ? 'activated' : 'deactivated'}`
  );
});
