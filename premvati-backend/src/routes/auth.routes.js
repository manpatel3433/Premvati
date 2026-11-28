const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { ROLES } = require('../constants');
const {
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
} = require('../dtos/auth.dto');

// Customer Auth (Application / Mobile Only)
router.post('/send-otp', validate(sendOtpDto), authController.sendOTP);
router.post('/verify-otp', validate(verifyOtpDto), authController.verifyOTP);
router.post('/customer-register', validate(customerRegisterDto), authController.customerRegister);
router.post('/customer-login', validate(customerLoginDto), authController.customerLogin);
router.post('/forgot-password', validate(forgotPasswordDto), authController.forgotPassword);
router.post('/reset-password', validate(resetPasswordWithOtpDto), authController.resetPasswordWithOtp);
router.post('/google-login', validate(googleLoginDto), authController.googleLogin);

// Staff Auth (Super Admin, Cashier, Chef)
router.post('/staff-login', validate(staffLoginDto), authController.staffLogin);

// Current User Profile & Security
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, validate(updateProfileDto), authController.updateProfile);
router.put('/change-password', authenticate, validate(changePasswordDto), authController.changePassword);

// Super Admin User Moderation & Staff Management
router.post('/staff', authenticate, authorize(ROLES.SUPER_ADMIN), validate(createStaffDto), authController.createStaff);
router.get('/users', authenticate, authorize(ROLES.SUPER_ADMIN), authController.listUsers);
router.patch('/users/:userId/ban', authenticate, authorize(ROLES.SUPER_ADMIN), validate(banUserDto), authController.banUser);
router.patch('/users/:userId/status', authenticate, authorize(ROLES.SUPER_ADMIN), validate(toggleStaffStatusDto), authController.toggleStaffStatus);
router.put('/users/:userId/password', authenticate, authorize(ROLES.SUPER_ADMIN), validate(adminChangePasswordDto), authController.adminResetStaffPassword);
router.patch('/users/:userId/password', authenticate, authorize(ROLES.SUPER_ADMIN), validate(adminChangePasswordDto), authController.adminResetStaffPassword);

module.exports = router;
