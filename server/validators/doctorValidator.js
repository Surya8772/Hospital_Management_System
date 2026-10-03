import { z } from 'zod';

const weeklySlotSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:mm format'),
  slotDurationMinutes: z.number().min(15).max(120).default(30),
  isAvailable: z.boolean().default(true),
});

export const doctorSchema = z.object({
  name: z.string().trim().min(2, 'Doctor name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().optional(),
  specialization: z.string().trim().min(2, 'Specialization is required'),
  qualifications: z.array(z.string()).min(1, 'At least one qualification is required'),
  experienceYears: z.number().min(0, 'Experience cannot be negative'),
  consultationFee: z.number().min(0, 'Fee cannot be negative'),
  department: z.string().default('General Medicine'),
  roomNumber: z.string().default('101'),
  biography: z.string().optional(),
  profileImage: z.string().url().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  weeklyAvailability: z.array(weeklySlotSchema).optional(),
});
