const crypto = require('crypto');

const generateOTP = () => {
  // Generate random 6-digit numeric OTP
  const otp = Math.floor(100000 + crypto.randomInt(0, 900000)).toString();
  // 10 minutes expiry
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  return { otp, expiresAt };
};

const emailService = require('../services/email.service');

const sendOTPEmail = async (email, otp, name = 'Guest') => {
  return emailService.sendRegistrationOtpEmail(email, otp, name);
};

module.exports = {
  generateOTP,
  sendOTPEmail
};
