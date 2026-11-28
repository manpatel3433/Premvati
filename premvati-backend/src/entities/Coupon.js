const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    discountType: {
      type: String,
      enum: ['PERCENTAGE', 'FLAT'],
      default: 'PERCENTAGE'
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0
    },
    minOrderAmount: {
      type: Number,
      default: 0
    },
    maxDiscountAmount: {
      type: Number,
      default: 500
    },
    validFrom: {
      type: Date,
      default: Date.now
    },
    validTo: {
      type: Date,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    usageLimit: {
      type: Number,
      default: 1000
    },
    usageCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

couponSchema.methods.calculateDiscount = function (subtotal) {
  if (subtotal < this.minOrderAmount) {
    return {
      isValid: false,
      discountAmount: 0,
      reason: `Minimum order amount of ₹${this.minOrderAmount} required for coupon ${this.code}`
    };
  }

  let discount = 0;
  if (this.discountType === 'PERCENTAGE') {
    discount = (subtotal * this.discountValue) / 100;
    if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
      discount = this.maxDiscountAmount;
    }
  } else {
    discount = this.discountValue;
  }

  return {
    isValid: true,
    discountAmount: Math.min(discount, subtotal)
  };
};

module.exports = mongoose.model('Coupon', couponSchema);
