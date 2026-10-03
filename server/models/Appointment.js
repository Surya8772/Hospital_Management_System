import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient reference is required'],
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor reference is required'],
      index: true,
    },
    date: {
      type: String, // Stored as ISO YYYY-MM-DD for deterministic date-only comparisons
      required: [true, 'Appointment date is required (YYYY-MM-DD)'],
      index: true,
    },
    startTime: {
      type: String, // "09:00"
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String, // "09:30"
      required: [true, 'End time is required'],
    },
    reason: {
      type: String,
      required: [true, 'Reason for visit is required'],
      trim: true,
      maxLength: [500, 'Reason cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'],
        message: '{VALUE} is not a valid status',
      },
      default: 'pending',
      index: true,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to accelerate slot queries and conflict checks
appointmentSchema.index({ doctor: 1, date: 1, startTime: 1, status: 1 });
appointmentSchema.index({ patient: 1, date: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
