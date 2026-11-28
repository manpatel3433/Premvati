const mongoose = require('mongoose');
const { ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS, PAYMENT_METHOD } = require('../constants');

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, default: '' },
    selectedAddOns: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, default: 1, min: 1 }
      }
    ],
    itemTotal: { type: Number, required: true, min: 0 },
    specialInstructions: { type: String, default: '' },
    isAppended: { type: Boolean, default: false },
    addedAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const statusTimelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: {
      type: String,
      default: ''
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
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
    cashierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    customerName: {
      type: String,
      default: 'Walk-in Guest'
    },
    customerPhone: {
      type: String,
      default: ''
    },
    orderType: {
      type: String,
      enum: Object.values(ORDER_TYPE),
      default: ORDER_TYPE.DINE_IN,
      index: true
    },
    tableNumber: {
      type: String,
      default: ''
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [array => array.length > 0, 'Order must contain at least one item']
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    couponCode: {
      type: String,
      default: ''
    },
    // Unidirectional status progression:
    // RECEIVED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.RECEIVED,
      index: true
    },
    statusTimeline: {
      type: [statusTimelineSchema],
      default: []
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      index: true
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      default: PAYMENT_METHOD.CASH
    },
    razorpayOrderId: {
      type: String,
      default: null
    },
    razorpayPaymentId: {
      type: String,
      default: null
    },
    razorpaySignature: {
      type: String,
      default: null
    },
    isWalkIn: {
      type: Boolean,
      default: false
    },
    tableVacated: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

orderSchema.index({ branchId: 1, status: 1, createdAt: 1 }); // FIFO query index
orderSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
