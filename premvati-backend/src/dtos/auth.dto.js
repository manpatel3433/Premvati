const Joi = require('joi');
const { ROLES } = require('../constants');

const sendOtpDto = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  })
});

const verifyOtpDto = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required().messages({
    'string.length': 'OTP must be exactly 6 digits',
    'any.required': 'OTP is required'
  }),
  name: Joi.string().min(2).max(60).optional().allow(''),
  phone: Joi.string().optional().allow('')
});

const staffLoginDto = Joi.object({
  email: Joi.string().min(3).required().messages({
    'any.required': 'Staff email or username is required'
  }),
  password: Joi.string().min(6).required()
});

const createStaffDto = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().optional().allow(''),
  role: Joi.string().valid(ROLES.CASHIER, ROLES.CHEF).required(),
  branchId: Joi.string().hex().length(24).required().messages({
    'string.length': 'Invalid branch ID format'
  })
});

const customerRegisterDto = Joi.object({
  name: Joi.string().min(2).max(60).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(8).max(15).required(),
  password: Joi.string().min(6).optional().allow(''),
  otp: Joi.string().length(6).optional().allow('')
});

const customerLoginDto = Joi.object({
  identifier: Joi.string().required(),
  password: Joi.string().min(6).required()
});

const banUserDto = Joi.object({
  isBanned: Joi.boolean().required(),
  banReason: Joi.string().optional().allow('')
});

const updateProfileDto = Joi.object({
  name: Joi.string().min(2).max(60).optional(),
  phone: Joi.string().min(8).max(15).optional().allow('')
});

const changePasswordDto = Joi.object({
  oldPassword: Joi.string().required().messages({
    'any.required': 'Old password is required'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'New password must be at least 6 characters',
    'any.required': 'New password is required'
  })
});

const adminChangePasswordDto = Joi.object({
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'New password is required'
  })
});

const toggleStaffStatusDto = Joi.object({
  isActive: Joi.boolean().required(),
  reason: Joi.string().optional().allow('')
});

const forgotPasswordDto = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Valid email is required',
    'any.required': 'Email is required'
  })
});

const resetPasswordWithOtpDto = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required().messages({
    'string.length': 'OTP must be exactly 6 digits',
    'any.required': 'OTP is required'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'New password is required'
  })
});

const googleLoginDto = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().optional().allow(''),
  googleId: Joi.string().optional().allow(''),
  idToken: Joi.string().optional().allow(''),
  photoUrl: Joi.string().optional().allow('')
});

module.exports = {
  sendOtpDto,
  verifyOtpDto,
  customerRegisterDto,
  customerLoginDto,
  staffLoginDto,
  createStaffDto,
  banUserDto,
  updateProfileDto,
  changePasswordDto,
  adminChangePasswordDto,
  toggleStaffStatusDto,
  forgotPasswordDto,
  resetPasswordWithOtpDto,
  googleLoginDto
};
