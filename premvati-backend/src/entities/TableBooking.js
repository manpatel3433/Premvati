const mongoose = require('mongoose');
const { TABLE_BOOKING_STATUS } = require('../constants');

const tableBookingSchema = new mongoose.Schema(
  {
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true
    },
    customerEmail: {
      type: String,
      trim: true,
      default: ''
    },
    guestCount: {
      type: Number,
      required: true,
      min: 1,
      max: 30
    },
    bookingDate: {
      type: String, // 'YYYY-MM-DD'
      required: true,
      index: true
    },
    timeSlot: {
      type: String, // e.g. "19:30"
      required: true
    },
    tableNumber: {
      type: String,
      default: ''
    },
    allocatedTableCapacity: {
      type: Number,
      default: 4
    },
    specialRequests: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: Object.values(TABLE_BOOKING_STATUS),
      default: TABLE_BOOKING_STATUS.CONFIRMED,
      index: true
    }
  },
  {
    timestamps: true
  }
);

tableBookingSchema.index({ branchId: 1, bookingDate: 1, timeSlot: 1 });

module.exports = mongoose.model('TableBooking', tableBookingSchema);
