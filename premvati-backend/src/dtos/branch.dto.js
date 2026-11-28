const Joi = require('joi');

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const mealSlotSchema = Joi.object({
  start: Joi.string().pattern(timeRegex).required().messages({
    'string.pattern.base': 'Meal slot start time must be in HH:mm format (e.g., 07:00)'
  }),
  end: Joi.string().pattern(timeRegex).required().messages({
    'string.pattern.base': 'Meal slot end time must be in HH:mm format (e.g., 11:00)'
  }),
  enabled: Joi.boolean().default(true)
});

const createBranchDto = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  code: Joi.string().min(2).max(20).required(),
  city: Joi.string().min(2).max(60).required(),
  state: Joi.string().min(2).max(60).required(),
  address: Joi.string().min(5).max(200).required(),
  contactNumber: Joi.string().min(8).max(20).required(),
  coordinates: Joi.array().items(Joi.number()).length(2).required().messages({
    'array.length': 'Coordinates must be an array of [longitude, latitude]'
  }),
  mealSlots: Joi.object({
    breakfast: mealSlotSchema.optional(),
    lunch: mealSlotSchema.optional(),
    snacks: mealSlotSchema.optional(),
    dinner: mealSlotSchema.optional()
  }).optional(),
  totalTables: Joi.number().min(1).max(200).optional()
});

const updateBranchDto = Joi.object({
  name: Joi.string().min(3).max(100).optional(),
  city: Joi.string().min(2).max(60).optional(),
  state: Joi.string().min(2).max(60).optional(),
  address: Joi.string().min(5).max(200).optional(),
  contactNumber: Joi.string().min(8).max(20).optional(),
  coordinates: Joi.array().items(Joi.number()).length(2).optional(),
  mealSlots: Joi.object({
    breakfast: mealSlotSchema.optional(),
    lunch: mealSlotSchema.optional(),
    snacks: mealSlotSchema.optional(),
    dinner: mealSlotSchema.optional()
  }).optional(),
  totalTables: Joi.number().min(1).max(200).optional(),
  isActive: Joi.boolean().optional()
});

const toggleFaraliDto = Joi.object({
  isFastingFaraliActive: Joi.boolean().required()
});

module.exports = {
  createBranchDto,
  updateBranchDto,
  toggleFaraliDto
};
