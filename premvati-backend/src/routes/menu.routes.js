const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { ROLES } = require('../constants');
const {
  createMenuItemDto,
  updateMenuItemDto,
  toggleAvailabilityDto
} = require('../dtos/menu.dto');

// Public / Customer Menu Queries
router.get('/categories', menuController.getCategories);
router.get('/branch/:branchId', menuController.getBranchMenu);
router.get('/items/:id', menuController.getMenuItemById);

// Menu & Add-on Management (Cashier and Super Admin can manage dishes)
router.post(
  '/items',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  validate(createMenuItemDto),
  menuController.createMenuItem
);

router.put(
  '/items/:id',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  validate(updateMenuItemDto),
  menuController.updateMenuItem
);

router.delete(
  '/items/:id',
  authenticate,
  authorize(ROLES.CASHIER, ROLES.SUPER_ADMIN),
  menuController.deleteMenuItem
);

// Out-of-Stock Toggle (86 list): Managed by Chef, Cashier, or Admin
router.patch(
  '/items/:id/availability',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER, ROLES.CHEF),
  validate(toggleAvailabilityDto),
  menuController.toggleAvailability
);

module.exports = router;
