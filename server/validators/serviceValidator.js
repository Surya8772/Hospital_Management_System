import { z } from 'zod';

export const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Service name is required'),
  description: z.string().trim().min(10, 'Service description is required'),
  category: z.enum([
    'General Medicine',
    'Cardiology',
    'Orthopedics',
    'Pediatrics',
    'Neurology',
    'Emergency Care',
    'Diagnostic Services',
    'Other',
  ]),
  icon: z.string().default('Activity'),
  image: z.string().url().optional(),
  isActive: z.boolean().default(true),
});
