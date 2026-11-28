const Coupon = require('../entities/Coupon');

class CouponRepository {
  async findByCode(code) {
    return Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validFrom: { $lte: new Date() },
      validTo: { $gte: new Date() }
    });
  }

  async incrementUsage(code) {
    return Coupon.findOneAndUpdate(
      { code: code.toUpperCase() },
      { $inc: { usageCount: 1 } },
      { new: true }
    );
  }

  async findAll() {
    return Coupon.find().sort({ createdAt: -1 });
  }

  async create(couponData) {
    return Coupon.create(couponData);
  }
}

module.exports = new CouponRepository();
