import mongoose from 'mongoose';

const ambulanceRequestSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    requesterName: {
      type: String,
      required: [true, 'Requester or patient name is required'],
      trim: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Emergency contact phone number is required'],
      trim: true,
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup location address is required'],
      trim: true,
    },
    landmark: {
      type: String,
      trim: true,
      default: '',
    },
    emergencyDescription: {
      type: String,
      required: [true, 'Emergency situation description is required'],
      trim: true,
      maxLength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['requested', 'acknowledged', 'dispatched', 'completed', 'cancelled'],
        message: '{VALUE} is not a valid ambulance status',
      },
      default: 'requested',
      index: true,
    },
    assignedVehicle: {
      type: String,
      trim: true,
      default: '',
    },
    assignedDriver: {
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

export const AmbulanceRequest = mongoose.model('AmbulanceRequest', ambulanceRequestSchema);
