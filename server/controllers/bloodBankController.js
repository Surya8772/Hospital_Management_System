import { BloodInventory, BLOOD_GROUPS } from '../models/BloodInventory.js';
import { BloodInventoryTransaction } from '../models/BloodInventoryTransaction.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { bloodTransactionSchema, bloodEnquirySchema } from '../validators/bloodBankValidator.js';

// @desc    Get all blood inventory levels
// @route   GET /api/v1/blood-inventory
// @access  Public
export const getBloodInventory = asyncHandler(async (req, res) => {
  const inventory = await BloodInventory.find().sort({ bloodGroup: 1 });

  // Map with low-stock status
  const formatted = inventory.map((item) => ({
    _id: item._id,
    bloodGroup: item.bloodGroup,
    availableUnits: item.availableUnits,
    lowStockThreshold: item.lowStockThreshold,
    isLowStock: item.availableUnits <= item.lowStockThreshold,
    isCriticalStock: item.availableUnits === 0,
    lastUpdated: item.lastUpdated,
  }));

  const totalUnits = formatted.reduce((sum, item) => sum + item.availableUnits, 0);

  return ApiResponse.success(res, { inventory: formatted, totalUnits }, 'Blood inventory retrieved');
});

// @desc    Get blood inventory for a specific group
// @route   GET /api/v1/blood-inventory/:group
// @access  Public
export const getBloodByGroup = asyncHandler(async (req, res) => {
  const group = decodeURIComponent(req.params.group).toUpperCase();
  if (!BLOOD_GROUPS.includes(group)) {
    throw ApiError.badRequest(`Invalid blood group. Supported groups: ${BLOOD_GROUPS.join(', ')}`);
  }

  const item = await BloodInventory.findOne({ bloodGroup: group });
  if (!item) {
    throw ApiError.notFound(`Blood inventory record for ${group} not found`);
  }

  return ApiResponse.success(res, {
    ...item.toObject(),
    isLowStock: item.availableUnits <= item.lowStockThreshold,
  });
});

// @desc    Record a blood inventory transaction (Add or Issue stock)
// @route   POST /api/v1/blood-inventory/transactions
// @access  Private/Admin
export const createBloodTransaction = asyncHandler(async (req, res) => {
  const validated = bloodTransactionSchema.parse(req.body);

  const inventoryItem = await BloodInventory.findOne({ bloodGroup: validated.bloodGroup });
  if (!inventoryItem) {
    throw ApiError.notFound(`Blood inventory record for ${validated.bloodGroup} not found`);
  }

  const previousUnits = inventoryItem.availableUnits;
  const newUnits = previousUnits + validated.unitsChanged;

  // Strict check: Prevent negative inventory
  if (newUnits < 0) {
    throw ApiError.badRequest(
      `Cannot dispense ${Math.abs(validated.unitsChanged)} units of ${validated.bloodGroup}. Only ${previousUnits} units currently available.`
    );
  }

  // Update inventory record
  inventoryItem.availableUnits = newUnits;
  inventoryItem.lastUpdated = new Date();
  await inventoryItem.save();

  // Create immutable audit transaction record
  const transaction = await BloodInventoryTransaction.create({
    bloodGroup: validated.bloodGroup,
    unitsChanged: validated.unitsChanged,
    previousUnits,
    newUnits,
    transactionType: validated.transactionType,
    reason: validated.reason,
    performedBy: req.user._id,
  });

  const populated = await BloodInventoryTransaction.findById(transaction._id).populate(
    'performedBy',
    'name email'
  );

  return ApiResponse.created(res, {
    transaction: populated,
    updatedInventory: {
      bloodGroup: inventoryItem.bloodGroup,
      availableUnits: inventoryItem.availableUnits,
      isLowStock: inventoryItem.availableUnits <= inventoryItem.lowStockThreshold,
    },
  }, 'Blood inventory updated and transaction audit logged');
});

// @desc    Get blood inventory transaction audit history
// @route   GET /api/v1/blood-inventory/transactions
// @access  Private/Admin
export const getBloodTransactions = asyncHandler(async (req, res) => {
  const { bloodGroup, transactionType, page = 1, limit = 20 } = req.query;

  const query = {};
  if (bloodGroup && bloodGroup !== 'all') {
    query.bloodGroup = bloodGroup;
  }
  if (transactionType && transactionType !== 'all') {
    query.transactionType = transactionType;
  }

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [transactions, total] = await Promise.all([
    BloodInventoryTransaction.find(query)
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    BloodInventoryTransaction.countDocuments(query),
  ]);

  return ApiResponse.success(res, transactions, 'Blood transactions retrieved', 200, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc    Submit blood availability enquiry
// @route   POST /api/v1/blood-inventory/enquiries
// @access  Public
export const submitBloodEnquiry = asyncHandler(async (req, res) => {
  const validated = bloodEnquirySchema.parse(req.body);

  // Check current stock to provide immediate availability context in response
  const stock = await BloodInventory.findOne({ bloodGroup: validated.bloodGroup });
  const currentUnits = stock ? stock.availableUnits : 0;
  const isSufficient = currentUnits >= validated.unitsNeeded;

  // Log as a high-priority contact message for hospital staff triage
  await ContactMessage.create({
    name: validated.requesterName,
    email: validated.email || 'blood-enquiry@healthheaven.local',
    phone: validated.contactNumber,
    subject: `[Blood Request - ${validated.urgency.toUpperCase()}] ${validated.unitsNeeded} Units of ${validated.bloodGroup}`,
    message: `Hospital: ${validated.hospitalName}\nUrgency: ${validated.urgency}\nPatient Condition: ${validated.patientCondition}\nCurrent Available Units: ${currentUnits}`,
    status: 'unread',
  });

  return ApiResponse.created(res, {
    bloodGroup: validated.bloodGroup,
    unitsRequested: validated.unitsNeeded,
    hospitalName: validated.hospitalName,
    currentlyInStock: currentUnits,
    availabilityStatus: isSufficient ? 'In Stock (Verification Required)' : 'Limited / Low Stock',
    referenceNotice:
      'Your urgent blood enquiry has been logged with the blood bank coordinator. A representative will contact the provided number immediately during active transfusion emergencies.',
  }, 'Blood enquiry submitted successfully');
});
