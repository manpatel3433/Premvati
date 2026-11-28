const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate, optionalAuth } = require('../middlewares/auth.middleware');
const { authorize, disallowAdminOrder } = require('../middlewares/role.middleware');
const { ROLES } = require('../constants');
const {
  placeCustomerOrderDto,
  placeWalkInOrderDto,
  appendItemsDto,
  updateOrderStatusDto,
  tableBookingDto
} = require('../dtos/order.dto');

// Customer food ordering (Strictly requires authenticated Customer)
router.post(
  '/customer',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validate(placeCustomerOrderDto),
  orderController.placeCustomerOrder
);

// Cashier Walk-in POS Counter Ordering
router.post(
  '/walk-in',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  validate(placeWalkInOrderDto),
  orderController.placeWalkInOrder
);

// In-progress order modification: Append items to active dine-in table order
router.patch(
  '/:id/append',
  optionalAuth,
  validate(appendItemsDto),
  orderController.appendItems
);
router.post(
  '/:id/append',
  optionalAuth,
  validate(appendItemsDto),
  orderController.appendItems
);

// Unidirectional Status Progression (Chef & Cashier)
router.patch(
  '/:id/status',
  authenticate,
  authorize(ROLES.CHEF, ROLES.CASHIER, ROLES.SUPER_ADMIN),
  validate(updateOrderStatusDto),
  orderController.updateOrderStatus
);
router.put(
  '/:id/status',
  authenticate,
  authorize(ROLES.CHEF, ROLES.CASHIER, ROLES.SUPER_ADMIN),
  validate(updateOrderStatusDto),
  orderController.updateOrderStatus
);

// Chef Portal: Kitchen Display System (New Orders Queue)
router.get(
  '/kds/:branchId',
  authenticate,
  authorize(ROLES.CHEF, ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.getKdsQueue
);

// Chef Portal: Completed Orders History
router.get(
  '/kds-completed/:branchId',
  authenticate,
  authorize(ROLES.CHEF, ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.getChefCompletedOrders
);

// Super Admin: All Orders & Branch Activities across system
router.get(
  '/all',
  authenticate,
  authorize(ROLES.SUPER_ADMIN),
  orderController.getAllOrders
);

// Cashier & Admin: All Orders for specific Branch
router.get(
  '/branch/:branchId',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.getBranchOrders
);

// Live Table Occupancy Status for Branch (Cashier & Mobile)
router.get(
  '/tables/status/:branchId',
  authenticate,
  orderController.getTableStatus
);
router.get(
  '/branch/:branchId/tables',
  authenticate,
  orderController.getTableStatus
);

// Cashier & Admin: Vacate a Table / Finish Dining
router.post(
  '/tables/vacate',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.vacateTable
);

// Customer: My Active & Past Orders
router.get('/customer', authenticate, orderController.getCustomerOrders);

// Single Order Lookup (Status tracking & receipt)
router.get('/:id', orderController.getOrderById);

// Table Reservations
router.post(
  '/book-table',
  optionalAuth,
  validate(tableBookingDto),
  orderController.createTableBooking
);
router.post(
  '/table-bookings',
  optionalAuth,
  validate(tableBookingDto),
  orderController.createTableBooking
);

router.get(
  '/book-table/branch/:branchId',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.getTableBookings
);
router.get(
  '/table-bookings/branch/:branchId',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  orderController.getTableBookings
);

module.exports = router;
