import { z } from 'zod';

export const appointmentBookingSchema = z.object({
  doctorId: z.string().min(1, 'Doctor ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be HH:mm'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be HH:mm'),
  reason: z
    .string()
    .trim()
    .min(5, 'Reason for consultation must be at least 5 characters')
    .max(500, 'Reason cannot exceed 500 characters'),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'rejected', 'cancelled', 'completed']),
  adminNotes: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export const appointmentCancelSchema = z.object({
  reason: z.string().trim().min(3, 'Cancellation reason is required').max(300),
});
