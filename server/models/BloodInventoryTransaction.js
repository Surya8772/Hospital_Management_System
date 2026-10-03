import mongoose from 'mongoose';
import { BLOOD_GROUPS } from './BloodInventory.js';

const bloodInventoryTransactionSchema = new mongoose.Schema(
  {
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: true,
      index: true,
    },
    unitsChanged: {
      type: Number,
      required: true, // Can be positive (addition) or negative (dispense)
    },
    previousUnits: {
      type: Number,
      required: true,
    },
    newUnits: {
      type: Number,
      required: true,
    },
    transactionType: {
      type: String,
      enum: ['donation', 'issued', 'adjustment', 'disposed'],
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxLength: 300,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const BloodInventoryTransaction = mongoose.model(
  'BloodInventoryTransaction',
  bloodInventoryTransactionSchema
);
