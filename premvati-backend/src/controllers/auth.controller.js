const authService = require('../services/auth.service');

class AuthController {
  async sendOTP(req, res, next) {
    try {
      const { email } = req.body;
      const result = await authService.sendOTP(email);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async verifyOTP(req, res, next) {
    try {
      const { email, otp, name, phone } = req.body;
      const result = await authService.verifyOTP(email, otp, name, phone);
      res.status(200).json({
        success: true,
        message: 'Authentication successful.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async customerRegister(req, res, next) {
    try {
      const result = await authService.customerRegister(req.body);
      res.status(201).json({
        success: true,
        message: 'Customer registered successfully.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async customerLogin(req, res, next) {
    try {
      const { identifier, password } = req.body;
      const result = await authService.customerLogin(identifier, password);
      res.status(200).json({
        success: true,
        message: 'Customer login successful.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async staffLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.staffLogin(email, password);
      res.status(200).json({
        success: true,
        message: 'Staff login successful.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user._id, req.body);
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        user
      });
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req, res, next) {
    try {
      const result = await authService.changePassword(req.user._id, req.body);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  }

  async createStaff(req, res, next) {
    try {
      const result = await authService.createStaff(req.body);
      res.status(201).json({
        success: true,
        message: 'Staff account created successfully.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  async banUser(req, res, next) {
    try {
      const { userId } = req.params;
      const { isBanned, banReason } = req.body;
      const result = await authService.banUser(userId, isBanned, banReason);
      res.status(200).json({
        success: true,
        message: `User account has been ${isBanned ? 'banned' : 'unbanned'} successfully.`,
        data: result
      });
    } catch (err) {
      next(err);
    }
  }

  async listUsers(req, res, next) {
    try {
      const { role, isBanned, search, page = 1, limit = 50 } = req.query;
      const parsedIsBanned = isBanned === 'true' ? true : isBanned === 'false' ? false : undefined;
      const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const result = await authService.listUsers({
        role,
        isBanned: parsedIsBanned,
        search,
        limit: parseInt(limit, 10),
        skip
      });

      res.status(200).json({
        success: true,
        ...result,
        page: parseInt(page, 10)
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleStaffStatus(req, res, next) {
    try {
      const { userId } = req.params;
      const { isActive, reason } = req.body;
      const user = await authService.toggleStaffStatus(userId, isActive, reason);
      res.status(200).json({
        success: true,
        message: `Staff account ${isActive ? 'activated' : 'deactivated'} successfully.`,
        user
      });
    } catch (err) {
      next(err);
    }
  }

  async adminResetStaffPassword(req, res, next) {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      const result = await authService.adminResetStaffPassword(userId, newPassword);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      res.status(200).json({
        success: true,
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async resetPasswordWithOtp(req, res, next) {
    try {
      const { email, otp, newPassword } = req.body;
      const result = await authService.resetPasswordWithOtp(email, otp, newPassword);
      res.status(200).json({
        success: true,
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async googleLogin(req, res, next) {
    try {
      const result = await authService.googleLogin(req.body);
      res.status(200).json({
        success: true,
        message: 'Google login successful.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }

  async getMe(req, res, next) {
    try {
      res.status(200).json({
        success: true,
        user: req.user
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
