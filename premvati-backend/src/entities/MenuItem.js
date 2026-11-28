const mongoose = require('mongoose');
const { MEAL_SLOTS } = require('../constants');

const addOnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    isRequired: { type: Boolean, default: false }
  },
  { _id: true }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      default: null,
      index: true
    },
    // True = Fasting (Farali) dish (e.g., Sabudana Khichdi, Moraiya Kheer, Farali Pattice)
    // False = Regular dish (e.g., Swaminarayan Thali, Gujarati Dal, Handvo)
    isFarali: {
      type: Boolean,
      default: false,
      index: true
    },
    mealSlots: {
      type: [String],
      enum: Object.values(MEAL_SLOTS),
      default: [MEAL_SLOTS.ALL_DAY],
      index: true
    },
    // Out-of-Stock Toggle (86 list): Managed by Chef or Cashier.
    // If false: Active pending orders are still served, but no NEW orders can be placed.
    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    },
    imageUrl: {
      type: String,
      default: ''
    },
    dietaryType: {
      type: String,
      default: 'VEG'
    },
    preparationTimeMinutes: {
      type: Number,
      default: 15
    },
    addOns: {
      type: [addOnSchema],
      default: []
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

menuItemSchema.index({ branchId: 1, category: 1, isAvailable: 1 });
menuItemSchema.index({ isFarali: 1, isAvailable: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
