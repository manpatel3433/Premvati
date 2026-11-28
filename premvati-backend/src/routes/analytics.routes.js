const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { ROLES } = require('../constants');

// Super Admin platform financials & branch comparison
router.get(
  '/financials',
  authenticate,
  authorize(ROLES.SUPER_ADMIN),
  analyticsController.getSuperAdminAnalytics
);

// Cashier daily counter balancing
router.get(
  '/cashier-daily/:branchId',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  analyticsController.getCashierDailySummary
);

// Promo coupon validation
router.get('/validate-coupon', analyticsController.validateCoupon);

module.exports = router;
