const Joi = require('joi');
const { ORDER_STATUS, ORDER_TYPE, PAYMENT_METHOD } = require('../constants');

const orderItemInputSchema = Joi.object({
  menuItemId: Joi.string().hex().length(24).required().messages({
    'string.length': 'Invalid menu item ID'
  }),
  quantity: Joi.number().integer().min(1).max(50).required(),
  selectedAddOns: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().required(),
        price: Joi.number().min(0).required(),
        quantity: Joi.number().integer().min(1).default(1)
      })
    )
    .default([]),
  specialInstructions: Joi.string().max(200).optional().allow('')
});

const placeCustomerOrderDto = Joi.object({
  branchId: Joi.string().hex().length(24).required(),
  orderType: Joi.string()
    .valid(ORDER_TYPE.DINE_IN, ORDER_TYPE.TAKEAWAY)
    .default(ORDER_TYPE.DINE_IN)
    .messages({
      'any.only': 'Delivery option is removed. Only Dine-In and Takeaway are supported.'
    }),
  tableNumber: Joi.string().max(20).optional().allow(''),
  items: Joi.array().items(orderItemInputSchema).min(1).required(),
  couponCode: Joi.string().uppercase().optional().allow(''),
  paymentMethod: Joi.string()
    .valid(PAYMENT_METHOD.RAZORPAY, PAYMENT_METHOD.UPI)
    .default(PAYMENT_METHOD.UPI)
    .messages({
      'any.only': 'Cash payment is available only at the Cashier dashboard. In-app orders must be paid via Razorpay / UPI.'
    }),
  customerName: Joi.string().optional().allow(''),
  customerPhone: Joi.string().optional().allow(''),
  forceOverride: Joi.boolean().default(false)
});

const placeWalkInOrderDto = Joi.object({
  branchId: Joi.string().hex().length(24).required(),
  customerName: Joi.string().min(2).max(60).required().messages({
    'any.required': 'Customer name is required for order generation',
    'string.empty': 'Customer name cannot be empty'
  }),
  customerPhone: Joi.string().min(8).max(20).required().messages({
    'any.required': 'Customer mobile number is required for order generation',
    'string.empty': 'Customer mobile number cannot be empty'
  }),
  orderType: Joi.string().valid(...Object.values(ORDER_TYPE)).default(ORDER_TYPE.DINE_IN),
  tableNumber: Joi.string().max(20).optional().allow(''),
  items: Joi.array().items(orderItemInputSchema).min(1).required(),
  couponCode: Joi.string().uppercase().optional().allow(''),
  paymentMethod: Joi.string().valid(...Object.values(PAYMENT_METHOD)).default(PAYMENT_METHOD.CASH),
  forceOverride: Joi.boolean().default(false)
});

const appendItemsDto = Joi.object({
  items: Joi.array().items(orderItemInputSchema).min(1).required()
});

const updateOrderStatusDto = Joi.object({
  status: Joi.string().valid(...Object.values(ORDER_STATUS)).required(),
  note: Joi.string().max(200).optional().allow('')
});

const tableBookingDto = Joi.object({
  branchId: Joi.string().hex().length(24).required(),
  customerName: Joi.string().min(2).max(60).required(),
  customerPhone: Joi.string().min(8).max(20).required(),
  customerEmail: Joi.string().email().optional().allow(''),
  guestCount: Joi.number().integer().min(1).max(30).required(),
  bookingDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required().messages({
    'string.pattern.base': 'Date must be formatted as YYYY-MM-DD'
  }),
  timeSlot: Joi.string().required(),
  tableNumber: Joi.string().optional().allow(''),
  specialRequests: Joi.string().max(300).optional().allow('')
});

module.exports = {
  placeCustomerOrderDto,
  placeWalkInOrderDto,
  appendItemsDto,
  updateOrderStatusDto,
  tableBookingDto
};
