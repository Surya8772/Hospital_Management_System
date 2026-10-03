import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'General Medicine',
        'Cardiology',
        'Orthopedics',
        'Pediatrics',
        'Neurology',
        'Emergency Care',
        'Diagnostic Services',
        'Other',
      ],
      default: 'General Medicine',
    },
    icon: {
      type: String,
      default: 'Activity', // Lucide icon identifier
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Service = mongoose.model('Service', serviceSchema);
