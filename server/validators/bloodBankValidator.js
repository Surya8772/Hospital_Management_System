import { z } from 'zod';
import { BLOOD_GROUPS } from '../models/BloodInventory.js';

export const bloodTransactionSchema = z.object({
  bloodGroup: z.enum(BLOOD_GROUPS),
  unitsChanged: z
    .number()
    .int('Units must be an integer')
    .refine((val) => val !== 0, 'Units changed cannot be 0'),
  transactionType: z.enum(['donation', 'issued', 'adjustment', 'disposed']),
  reason: z.string().trim().min(3, 'Reason must be provided').max(300),
});

export const bloodEnquirySchema = z.object({
  requesterName: z.string().trim().min(2, 'Name is required'),
  contactNumber: z.string().trim().min(7, 'Valid contact number is required'),
  email: z.string().trim().email().optional().or(z.literal('')),
  bloodGroup: z.enum(BLOOD_GROUPS),
  unitsNeeded: z.number().int().min(1, 'At least 1 unit is required').max(20),
  hospitalName: z.string().trim().min(2, 'Hospital / clinic name is required'),
  patientCondition: z.string().trim().min(5, 'Brief clinical condition is required').max(500),
  urgency: z.enum(['standard', 'urgent', 'immediate']).default('standard'),
});
