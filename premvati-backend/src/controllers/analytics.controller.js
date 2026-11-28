const accountingService = require('../services/accounting.service');
const couponRepository = require('../repositories/coupon.repository');

class AnalyticsController {
  async getSuperAdminAnalytics(req, res, next) {
    try {
      const { startDate, endDate, branchId } = req.query;
      const data = await accountingService.getSuperAdminAnalytics({ startDate, endDate, branchId });
      res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  async getCashierDailySummary(req, res, next) {
    try {
      const { branchId } = req.params;
      const { date } = req.query;
      const summary = await accountingService.getCashierDailySummary(branchId, date);
      res.status(200).json({ success: true, summary });
    } catch (err) {
      next(err);
    }
  }

  async validateCoupon(req, res, next) {
    try {
      const { code, subtotal } = req.query;
      if (!code) {
        return res.status(400).json({ success: false, message: 'Coupon code is required.' });
      }

      const coupon = await couponRepository.findByCode(code);
      if (!coupon) {
        return res.status(404).json({ success: false, message: 'Invalid or expired promo code.' });
      }

      const amount = parseFloat(subtotal) || 0;
      const discountResult = coupon.calculateDiscount(amount);

      res.status(200).json({
        success: discountResult.isValid,
        coupon: {
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue
        },
        discountAmount: discountResult.discountAmount,
        message: discountResult.isValid ? 'Coupon applied successfully!' : discountResult.reason
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AnalyticsController();
