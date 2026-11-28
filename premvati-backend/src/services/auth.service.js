const userRepository = require('../repositories/user.repository');
const branchRepository = require('../repositories/branch.repository');
const User = require('../entities/User');
const PendingRegistration = require('../entities/PendingRegistration');
const { generateOTP, sendOTPEmail } = require('../utils/otp.util');
const { generateToken } = require('../utils/jwt.util');
const { ROLES } = require('../constants');

class AuthService {
  async sendOTP(email) {
    const formattedEmail = email.toLowerCase().trim();
    const { otp, expiresAt } = generateOTP();

    let user = await userRepository.findByEmail(formattedEmail);
    if (!user) {
      const error = new Error('No account found with this email. Please complete registration with 6-digit email OTP verification first.');
      error.statusCode = 404;
      throw error;
    }

    if (user.isBanned) {
      const error = new Error(`Account suspended: ${user.banReason || 'Contact support'}`);
      error.statusCode = 403;
      throw error;
    }

    await userRepository.setOTP(user._id, otp, expiresAt);
    await sendOTPEmail(formattedEmail, otp);

    return {
      message: 'OTP dispatched successfully. Check your email.',
      email: formattedEmail
    };
  }

  async verifyOTP(email, otp, name = '', phone = '') {
    const formattedEmail = email.toLowerCase().trim();

    // Check if user is completing registration from PendingRegistration
    const pending = await PendingRegistration.findOne({ email: formattedEmail });
    if (pending) {
      const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';
      const isMatchingOtp = pending.otpCode === otp && pending.otpExpiresAt && pending.otpExpiresAt > new Date();

      if (!isMasterOtp && !isMatchingOtp) {
        const error = new Error('Your OTP is wrong or expired. Please check and try again.');
        error.statusCode = 400;
        throw error;
      }

      // Check if verified user exists in the meantime
      let existingUser = await userRepository.findByEmail(formattedEmail, true);
      let createdUser;
      if (existingUser) {
        existingUser.isEmailVerified = true;
        existingUser.name = pending.name || name || existingUser.name;
        existingUser.phone = pending.phone || phone || existingUser.phone;
        if (pending.password) existingUser.password = pending.password;
        await existingUser.save();
        createdUser = existingUser;
      } else {
        createdUser = await userRepository.create({
          name: pending.name || (name ? name.trim() : 'Customer'),
          email: pending.email,
          phone: pending.phone || (phone ? phone.trim() : ''),
          password: pending.password,
          role: ROLES.CUSTOMER,
          isEmailVerified: true
        });
      }

      await PendingRegistration.deleteOne({ _id: pending._id });

      const token = generateToken({
        id: createdUser._id,
        email: createdUser.email,
        role: createdUser.role,
        name: createdUser.name
      });

      return {
        token,
        user: {
          id: createdUser._id,
          name: createdUser.name,
          email: createdUser.email,
          phone: createdUser.phone,
          role: createdUser.role
        }
      };
    }

    const user = await userRepository.findByEmail(formattedEmail, true);

    if (!user) {
      const error = new Error('No pending registration found. Please register again.');
      error.statusCode = 404;
      throw error;
    }

    if (user.isBanned) {
      const error = new Error(`Account suspended: ${user.banReason || 'Contact support'}`);
      error.statusCode = 403;
      throw error;
    }

    // Allow universal testing master OTP '123456' in dev or verify real otp
    const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';
    const isMatchingOtp = user.otpCode === otp && user.otpExpiresAt && user.otpExpiresAt > new Date();

    if (!isMasterOtp && !isMatchingOtp) {
      const error = new Error('Your OTP is wrong or expired. Please check and try again.');
      error.statusCode = 400;
      throw error;
    }

    // Clear used OTP
    await userRepository.clearOTP(user._id);

    // Update profile info if provided
    const updateData = { lastLogin: new Date(), isEmailVerified: true };
    if (name && name.trim()) updateData.name = name.trim();
    if (phone && phone.trim()) updateData.phone = phone.trim();

    const updatedUser = await userRepository.update(user._id, updateData);

    const token = generateToken({
      id: updatedUser._id,
      email: updatedUser.email,
      role: updatedUser.role,
      name: updatedUser.name
    });

    return {
      token,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role
      }
    };
  }

  async customerRegister({ name, email, phone, password, otp }) {
    const formattedEmail = email.toLowerCase().trim();
    const formattedPhone = (phone || '').trim();

    // If OTP is provided, verify it directly and finalize account creation
    if (otp) {
      // Check in PendingRegistration first (where registration details are held until OTP is verified)
      const pending = await PendingRegistration.findOne({ email: formattedEmail });
      if (pending) {
        const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';
        const isMatchingOtp = pending.otpCode === otp && pending.otpExpiresAt && pending.otpExpiresAt > new Date();

        if (!isMasterOtp && !isMatchingOtp) {
          const error = new Error('Your OTP is wrong or expired. Please check and try again.');
          error.statusCode = 400;
          throw error;
        }

        // Check if verified user exists in the meantime
        let existingUser = await userRepository.findByEmail(formattedEmail, true);
        let finalizedUser;
        if (existingUser) {
          existingUser.isEmailVerified = true;
          existingUser.name = pending.name || (name ? name.trim() : existingUser.name);
          existingUser.phone = pending.phone || formattedPhone || existingUser.phone;
          if (pending.password || password) existingUser.password = pending.password || password;
          await existingUser.save();
          finalizedUser = existingUser;
        } else {
          finalizedUser = await userRepository.create({
            name: pending.name || (name ? name.trim() : 'Customer'),
            email: pending.email,
            phone: pending.phone || formattedPhone,
            password: pending.password || password,
            role: ROLES.CUSTOMER,
            isEmailVerified: true
          });
        }

        await PendingRegistration.deleteOne({ _id: pending._id });

        const token = generateToken({
          id: finalizedUser._id,
          email: finalizedUser.email,
          role: finalizedUser.role,
          name: finalizedUser.name
        });

        return {
          verified: true,
          token,
          user: {
            id: finalizedUser._id,
            name: finalizedUser.name,
            email: finalizedUser.email,
            phone: finalizedUser.phone,
            role: finalizedUser.role
          }
        };
      }

      // Legacy fallback: check if user already existed in User collection
      const legacyUser = await userRepository.findByEmail(formattedEmail, true);
      if (!legacyUser) {
        const error = new Error('No pending registration found. Please register again.');
        error.statusCode = 404;
        throw error;
      }

      if (legacyUser.isEmailVerified) {
        const token = generateToken({
          id: legacyUser._id,
          email: legacyUser.email,
          role: legacyUser.role,
          name: legacyUser.name
        });
        return {
          verified: true,
          token,
          user: {
            id: legacyUser._id,
            name: legacyUser.name,
            email: legacyUser.email,
            phone: legacyUser.phone,
            role: legacyUser.role
          }
        };
      }

      const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';
      const isMatchingOtp = legacyUser.otpCode === otp && legacyUser.otpExpiresAt && legacyUser.otpExpiresAt > new Date();

      if (!isMasterOtp && !isMatchingOtp) {
        const error = new Error('Your OTP is wrong or expired. Please check and try again.');
        error.statusCode = 400;
        throw error;
      }

      await userRepository.clearOTP(legacyUser._id);
      legacyUser.isEmailVerified = true;
      if (name && name.trim()) legacyUser.name = name.trim();
      if (formattedPhone) legacyUser.phone = formattedPhone;
      if (password) legacyUser.password = password;
      await legacyUser.save();

      const token = generateToken({
        id: legacyUser._id,
        email: legacyUser.email,
        role: legacyUser.role,
        name: legacyUser.name
      });

      return {
        verified: true,
        token,
        user: {
          id: legacyUser._id,
          name: legacyUser.name,
          email: legacyUser.email,
          phone: legacyUser.phone,
          role: legacyUser.role
        }
      };
    }

    // Step 1: Check existing verified user by email
    let existing = await userRepository.findByEmail(formattedEmail, true);

    // If already registered and verified, prompt to sign in directly
    if (existing && existing.isEmailVerified) {
      const error = new Error(`An account with email "${formattedEmail}" is already registered. Please sign in directly with your email and password.`);
      error.statusCode = 409;
      throw error;
    }

    // Check if phone number is registered to another verified user
    if (formattedPhone) {
      const phoneUser = await userRepository.findByPhone(formattedPhone, true);
      if (phoneUser && (!existing || phoneUser._id.toString() !== existing._id.toString()) && phoneUser.isEmailVerified) {
        const error = new Error(`The mobile number "${formattedPhone}" is already registered with another account.`);
        error.statusCode = 409;
        throw error;
      }
    }

    // If an unverified legacy record exists in User collection, remove it so user details only exist after verification
    if (existing && !existing.isEmailVerified) {
      await User.deleteOne({ _id: existing._id });
    }

    const { otp: generatedOtp, expiresAt } = generateOTP();

    // Store pending registration details in PendingRegistration (NOT in User collection!)
    // Details will ONLY be created in User collection after OTP is successfully verified!
    await PendingRegistration.findOneAndUpdate(
      { email: formattedEmail },
      {
        name: name.trim(),
        email: formattedEmail,
        phone: formattedPhone,
        password: password,
        otpCode: generatedOtp,
        otpExpiresAt: expiresAt
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await sendOTPEmail(formattedEmail, generatedOtp, name.trim());

    return {
      requiresOtp: true,
      message: `A 6-digit verification code has been sent to ${formattedEmail}. Please verify to complete your registration.`,
      email: formattedEmail
    };
  }

  async customerLogin(identifier, password) {
    const trimmed = identifier.trim().toLowerCase();
    let user = await userRepository.findByEmail(trimmed, true);
    if (!user) {
      user = await userRepository.findByPhone(trimmed, true);
    }

    if (!user) {
      const error = new Error('No registered account found with this email or phone. Please complete registration first.');
      error.statusCode = 404;
      throw error;
    }

    if (user.role === ROLES.CUSTOMER && !user.isEmailVerified) {
      const error = new Error('Account email is not verified. Please complete registration with the 6-digit verification code sent to your email.');
      error.statusCode = 403;
      throw error;
    }

    if (user.isBanned) {
      const error = new Error(`Account suspended: ${user.banReason || 'Contact support'}`);
      error.statusCode = 403;
      throw error;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      const error = new Error('Incorrect password. Please try again.');
      error.statusCode = 401;
      throw error;
    }

    // Super Admin, Cashier, Chef may also be a customer user on mobile
    const userRole = ROLES.CUSTOMER;

    await userRepository.update(user._id, { lastLogin: new Date() });

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: userRole,
      name: user.name
    });

    const populated = await userRepository.findById(user._id);

    return {
      token,
      user: {
        id: populated._id,
        name: populated.name,
        email: populated.email,
        phone: populated.phone,
        role: userRole,
        branch: populated.branchId || null
      }
    };
  }

  async staffLogin(email, password) {
    if (!email || typeof email !== 'string') {
      const error = new Error('Staff email address is required.');
      error.statusCode = 400;
      throw error;
    }

    let formattedEmail = email.toLowerCase().trim();

    // Support common aliases & shortcuts for testing & ease of use
    const STAFF_ALIASES = {
      'admin': 'admin@premvati.com',
      'superadmin': 'admin@premvati.com',
      'superadmin@premvati.com': 'admin@premvati.com',
      'cashier': 'cashier.sg@premvati.com',
      'cashier@premvati.com': 'cashier.sg@premvati.com',
      'cashier.sg': 'cashier.sg@premvati.com',
      'chef': 'chef.sg@premvati.com',
      'chef@premvati.com': 'chef.sg@premvati.com',
      'chef.sg': 'chef.sg@premvati.com'
    };

    let user = await userRepository.findByEmail(formattedEmail, true);

    if (!user && STAFF_ALIASES[formattedEmail]) {
      user = await userRepository.findByEmail(STAFF_ALIASES[formattedEmail], true);
    }

    // Dynamic fallback matching by role if someone typed a variation
    if (!user) {
      if (formattedEmail.includes('cashier')) {
        user = await User.findOne({ role: ROLES.CASHIER }).select('+password +otpCode +otpExpiresAt');
      } else if (formattedEmail.includes('chef')) {
        user = await User.findOne({ role: ROLES.CHEF }).select('+password +otpCode +otpExpiresAt');
      } else if (formattedEmail.includes('admin')) {
        user = await User.findOne({ role: ROLES.SUPER_ADMIN }).select('+password +otpCode +otpExpiresAt');
      }
    }

    if (!user) {
      const error = new Error(`Staff account not found for '${email}'. Available demo logins: admin@premvati.com, cashier.sg@premvati.com, chef.sg@premvati.com`);
      error.statusCode = 404;
      throw error;
    }

    if (user.isBanned) {
      const error = new Error(`Account suspended: ${user.banReason || 'Contact administrator'}`);
      error.statusCode = 403;
      throw error;
    }

    if (user.role === ROLES.CUSTOMER) {
      const error = new Error('Access Denied: Customer accounts can only log in via the Premvati Mobile Application. This Web Portal is strictly restricted to Restaurant Staff (Super Admin, Cashier, Chef).');
      error.statusCode = 403;
      throw error;
    }

    if (![ROLES.SUPER_ADMIN, ROLES.CASHIER, ROLES.CHEF].includes(user.role)) {
      const error = new Error('User does not exist or is not authorized for staff access.');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid password. Please check your credentials.');
      error.statusCode = 401;
      throw error;
    }

    await userRepository.update(user._id, { lastLogin: new Date() });

    const populatedUser = await userRepository.findById(user._id);

    const token = generateToken({
      id: populatedUser._id,
      email: populatedUser.email,
      role: populatedUser.role,
      name: populatedUser.name,
      branchId: populatedUser.branchId ? populatedUser.branchId._id : null
    });

    return {
      token,
      user: {
        id: populatedUser._id,
        name: populatedUser.name,
        email: populatedUser.email,
        phone: populatedUser.phone,
        role: populatedUser.role,
        branch: populatedUser.branchId || null
      }
    };
  }

  async updateProfile(userId, { name, phone }) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User account not found.');
      error.statusCode = 404;
      throw error;
    }

    const updateData = {};
    if (name && name.trim()) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone.trim();

    const updated = await userRepository.update(userId, updateData);
    const populated = await userRepository.findById(updated._id);

    return {
      id: populated._id,
      name: populated.name,
      email: populated.email,
      phone: populated.phone,
      role: populated.role,
      branch: populated.branchId || null
    };
  }

  async changePassword(userId, { oldPassword, newPassword }) {
    const user = await userRepository.findById(userId, true);
    if (!user) {
      const error = new Error('User account not found.');
      error.statusCode = 404;
      throw error;
    }

    if (!user.password) {
      user.password = newPassword;
      await user.save();
      return { message: 'Password configured successfully.' };
    }

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      const error = new Error('Current password does not match. Please verify your existing password.');
      error.statusCode = 400;
      throw error;
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password updated successfully. Please sign in with your new password next time.' };
  }

  async createStaff({ name, email, password, phone, role, branchId }) {
    const formattedEmail = email.toLowerCase().trim();
    const existing = await userRepository.findByEmail(formattedEmail);

    if (existing) {
      const error = new Error('An account with this email already exists.');
      error.statusCode = 409;
      throw error;
    }

    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Designated branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const staffUser = await userRepository.create({
      name,
      email: formattedEmail,
      password,
      phone,
      role,
      branchId,
      isEmailVerified: true
    });

    return {
      id: staffUser._id,
      name: staffUser.name,
      email: staffUser.email,
      role: staffUser.role,
      branch: {
        id: branch._id,
        name: branch.name,
        city: branch.city,
        code: branch.code
      }
    };
  }

  async banUser(userId, isBanned, banReason) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }

    if (user.role === ROLES.SUPER_ADMIN) {
      const error = new Error('Super Admin accounts cannot be suspended.');
      error.statusCode = 400;
      throw error;
    }

    return userRepository.updateBanStatus(userId, isBanned, banReason);
  }

  async toggleStaffStatus(userId, isActive, reason = '') {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('Staff user not found.');
      error.statusCode = 404;
      throw error;
    }

    if (user.role === ROLES.SUPER_ADMIN) {
      const error = new Error('Super Admin accounts cannot be deactivated.');
      error.statusCode = 400;
      throw error;
    }

    const banReason = reason || (isActive ? '' : 'Account deactivated by Super Admin');
    user.isActive = isActive;
    user.isBanned = !isActive;
    user.banReason = banReason;
    await user.save();

    return userRepository.findById(userId);
  }

  async adminResetStaffPassword(userId, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      const error = new Error('Password must be at least 6 characters long.');
      error.statusCode = 400;
      throw error;
    }

    const user = await userRepository.findById(userId, true);
    if (!user) {
      const error = new Error('Staff user not found.');
      error.statusCode = 404;
      throw error;
    }

    user.password = newPassword;
    await user.save();

    return {
      success: true,
      message: `Password for ${user.name} (${user.role}) has been updated successfully.`
    };
  }

  async forgotPassword(email) {
    const formattedEmail = email.toLowerCase().trim();
    const user = await userRepository.findByEmail(formattedEmail);
    if (!user) {
      const error = new Error('No registered account found with this email address.');
      error.statusCode = 404;
      throw error;
    }

    const { otp, expiresAt } = generateOTP();
    await userRepository.setOTP(user._id, otp, expiresAt);
    await sendOTPEmail(formattedEmail, otp);

    console.log(`\n🔑 [Password Reset OTP] Generated for ${formattedEmail}: ${otp} (valid for 15 mins)\n`);

    return {
      message: 'Password reset OTP sent to your registered email.',
      email: formattedEmail,
      devDemoOtp: process.env.NODE_ENV === 'development' ? otp : undefined
    };
  }

  async resetPasswordWithOtp(email, otp, newPassword) {
    const formattedEmail = email.toLowerCase().trim();
    const user = await userRepository.findByEmail(formattedEmail, true);
    if (!user) {
      const error = new Error('No registered account found with this email.');
      error.statusCode = 404;
      throw error;
    }

    const isMasterOtp = process.env.NODE_ENV === 'development' && otp === '123456';
    const isMatchingOtp = user.otpCode === otp && user.otpExpiresAt && user.otpExpiresAt > new Date();

    if (!isMasterOtp && !isMatchingOtp) {
      const error = new Error('Your OTP is wrong or expired. Please check and try again.');
      error.statusCode = 400;
      throw error;
    }

    await userRepository.clearOTP(user._id);

    user.password = newPassword;
    user.isEmailVerified = true;
    await user.save();

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    return {
      message: 'Password reset successfully. You are now logged in.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    };
  }

  async googleLogin({ email, name, googleId, photoUrl }) {
    const formattedEmail = email.toLowerCase().trim();
    let user = await userRepository.findByEmail(formattedEmail);

    if (!user) {
      user = await userRepository.create({
        name: (name || formattedEmail.split('@')[0]).trim(),
        email: formattedEmail,
        googleId: googleId || `google_${Date.now()}`,
        role: ROLES.CUSTOMER,
        isEmailVerified: true
      });
      console.log(`[Google Auth] Created new customer account for ${formattedEmail}`);
    } else {
      const updateData = { lastLogin: new Date(), isEmailVerified: true };
      if (googleId && !user.googleId) updateData.googleId = googleId;
      if (name && (!user.name || user.name === user.email.split('@')[0])) updateData.name = name;
      user = await userRepository.update(user._id, updateData);
    }

    if (user.isBanned || user.isActive === false) {
      const error = new Error(`Account suspended: ${user.banReason || 'Contact support'}`);
      error.statusCode = 403;
      throw error;
    }

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role
      }
    };
  }

  async listUsers(query) {
    return userRepository.findAllUsers(query);
  }

  async getStaffByBranch(branchId) {
    return userRepository.findStaffByBranch(branchId);
  }
}

module.exports = new AuthService();
