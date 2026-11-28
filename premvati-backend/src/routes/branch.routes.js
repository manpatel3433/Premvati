const express = require('express');
const router = express.Router();
const branchController = require('../controllers/branch.controller');
const validate = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { ROLES } = require('../constants');
const { createBranchDto, updateBranchDto, toggleFaraliDto } = require('../dtos/branch.dto');

// Public branch discovery
router.get('/', branchController.getAllBranches);
router.get('/cities', branchController.getCities);
router.get('/nearest', branchController.findNearest);
router.get('/:id', branchController.getBranchById);

// Super Admin & Cashier branch configuration
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN), validate(createBranchDto), branchController.createBranch);
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), validate(updateBranchDto), branchController.updateBranch);
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), branchController.deleteBranch);

// Fasting ("Farali") Switch: Daily branch toggle (Cashier / Admin)
router.patch(
  '/:id/farali',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER),
  validate(toggleFaraliDto),
  branchController.toggleFarali
);

// Meal Slot Enforcer configuration
router.patch(
  '/:id/meal-slots',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER),
  branchController.updateMealSlots
);

// Floor & Infrastructure configuration (Cashier of branch or Super Admin)
router.patch(
  '/:id/floor-settings',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER),
  branchController.updateFloorSettings
);
router.put(
  '/:id/floor-settings',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER),
  branchController.updateFloorSettings
);
router.put(
  '/:id/floors',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.CASHIER),
  branchController.updateFloorSettings
);

module.exports = router;
