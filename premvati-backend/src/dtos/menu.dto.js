const Joi = require('joi');
const { MEAL_SLOTS } = require('../constants');

const addOnSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  price: Joi.number().min(0).required(),
  isRequired: Joi.boolean().default(false)
});

const createMenuItemDto = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(300).optional().allow(''),
  category: Joi.string().min(2).max(50).required(),
  price: Joi.number().min(0).required(),
  branchId: Joi.string().hex().length(24).optional().allow(null, ''),
  isFarali: Joi.boolean().default(false),
  mealSlots: Joi.array().items(Joi.string().valid(...Object.values(MEAL_SLOTS))).default([MEAL_SLOTS.ALL_DAY]),
  isAvailable: Joi.boolean().default(true),
  imageUrl: Joi.string().optional().allow(''),
  preparationTimeMinutes: Joi.number().min(1).max(120).default(15),
  addOns: Joi.array().items(addOnSchema).optional(),
  rating: Joi.number().min(0).max(5).optional()
});

const updateMenuItemDto = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(300).optional().allow(''),
  category: Joi.string().min(2).max(50).optional(),
  price: Joi.number().min(0).optional(),
  branchId: Joi.string().hex().length(24).optional().allow(null, ''),
  isFarali: Joi.boolean().optional(),
  mealSlots: Joi.array().items(Joi.string().valid(...Object.values(MEAL_SLOTS))).optional(),
  isAvailable: Joi.boolean().optional(),
  imageUrl: Joi.string().optional().allow(''),
  preparationTimeMinutes: Joi.number().min(1).max(120).optional(),
  addOns: Joi.array().items(addOnSchema).optional(),
  rating: Joi.number().min(0).max(5).optional(),
  isActive: Joi.boolean().optional()
});

const toggleAvailabilityDto = Joi.object({
  isAvailable: Joi.boolean().required()
});

module.exports = {
  createMenuItemDto,
  updateMenuItemDto,
  toggleAvailabilityDto
};
