import mongoose from 'mongoose';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const bloodInventorySchema = new mongoose.Schema(
  {
    bloodGroup: {
      type: String,
      enum: {
        values: BLOOD_GROUPS,
        message: '{VALUE} is not a recognized blood group',
      },
      required: true,
      unique: true,
      index: true,
    },
    availableUnits: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Available blood units cannot be negative'],
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 1,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const BloodInventory = mongoose.model('BloodInventory', bloodInventorySchema);
