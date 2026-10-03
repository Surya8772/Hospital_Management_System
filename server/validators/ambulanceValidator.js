import { z } from 'zod';

export const ambulanceRequestSchema = z.object({
  requesterName: z.string().trim().min(2, 'Name is required').max(100),
  contactNumber: z.string().trim().min(7, 'Valid contact number is required'),
  pickupAddress: z.string().trim().min(5, 'Specific pickup location is required'),
  landmark: z.string().trim().optional(),
  emergencyDescription: z
    .string()
    .trim()
    .min(5, 'Brief description of medical emergency is required')
    .max(500),
});

export const ambulanceStatusUpdateSchema = z.object({
  status: z.enum(['requested', 'acknowledged', 'dispatched', 'completed', 'cancelled']),
  assignedVehicle: z.string().optional(),
  assignedDriver: z.string().optional(),
  adminNotes: z.string().optional(),
});
