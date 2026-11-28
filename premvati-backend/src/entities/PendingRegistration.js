const mongoose = require('mongoose');

const pendingRegistrationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    password: {
      type: String,
      required: true
    },
    otpCode: {
      type: String,
      required: true
    },
    otpExpiresAt: {
      type: Date,
      required: true,
      index: { expires: '10m' }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('PendingRegistration', pendingRegistrationSchema);

