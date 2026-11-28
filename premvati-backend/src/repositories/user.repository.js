const User = require('../entities/User');
const { ROLES } = require('../constants');

class UserRepository {
  async findById(id, includeSecrets = false) {
    if (includeSecrets) {
      return User.findById(id).select('+password +otpCode +otpExpiresAt');
    }
    return User.findById(id).populate('branchId', 'name city code address');
  }

  async findByEmail(email, includeSecrets = false) {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includeSecrets) {
      query.select('+password +otpCode +otpExpiresAt');
    }
    return query.populate('branchId', 'name city code address');
  }

  async findByPhone(phone, includeSecrets = false) {
    const query = User.findOne({ phone: phone.trim() });
    if (includeSecrets) {
      query.select('+password +otpCode +otpExpiresAt');
    }
    return query.populate('branchId', 'name city code address');
  }

  async create(userData) {
    return User.create(userData);
  }

  async update(id, updateData) {
    return User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async setOTP(userId, otp, expiresAt) {
    return User.findByIdAndUpdate(userId, { otpCode: otp, otpExpiresAt: expiresAt }, { new: true });
  }

  async clearOTP(userId) {
    return User.findByIdAndUpdate(userId, { $unset: { otpCode: 1, otpExpiresAt: 1 } }, { new: true });
  }

  async findAllUsers({ role, isBanned, search, limit = 50, skip = 0 }) {
    const filter = {};
    if (role) {
      filter.role = role;
      if (role === ROLES.CUSTOMER) {
        filter.isEmailVerified = { $ne: false };
      }
    } else {
      // For all users query: include all staff and admins, and verified customers
      filter.$or = [
        { role: { $in: [ROLES.SUPER_ADMIN, ROLES.CASHIER, ROLES.CHEF] } },
        { isEmailVerified: { $ne: false } }
      ];
    }
    if (typeof isBanned === 'boolean') filter.isBanned = isBanned;
    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      const searchOr = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .populate('branchId', 'name city code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return { total, users };
  }

  async findStaffByBranch(branchId) {
    return User.find({
      branchId,
      role: { $in: [ROLES.CASHIER, ROLES.CHEF] }
    }).sort({ role: 1, name: 1 });
  }

  async updateBanStatus(userId, isBanned, banReason = '') {
    return User.findByIdAndUpdate(
      userId,
      { isBanned, banReason: isBanned ? banReason : '' },
      { new: true }
    );
  }
}

module.exports = new UserRepository();
