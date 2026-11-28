const branchService = require('../services/branch.service');

class BranchController {
  async getAllBranches(req, res, next) {
    try {
      const { city, isActive } = req.query;
      const filter = {};
      if (city) filter.city = city;
      if (isActive !== undefined) filter.isActive = isActive === 'true';

      const branches = await branchService.getAllBranches(filter);
      res.status(200).json({ success: true, count: branches.length, branches });
    } catch (err) {
      next(err);
    }
  }

  async getBranchById(req, res, next) {
    try {
      const branch = await branchService.getBranchById(req.params.id);
      res.status(200).json({ success: true, branch });
    } catch (err) {
      next(err);
    }
  }

  async getCities(req, res, next) {
    try {
      const cities = await branchService.getCities();
      res.status(200).json({ success: true, count: cities.length, cities });
    } catch (err) {
      next(err);
    }
  }

  async findNearest(req, res, next) {
    try {
      const { lng, lat } = req.query;
      const branch = await branchService.findNearestBranch(lng, lat);
      res.status(200).json({ success: true, branch });
    } catch (err) {
      next(err);
    }
  }

  async createBranch(req, res, next) {
    try {
      const branch = await branchService.createBranch(req.body);
      res.status(201).json({
        success: true,
        message: 'Branch created successfully.',
        branch
      });
    } catch (err) {
      next(err);
    }
  }

  async updateBranch(req, res, next) {
    try {
      const branch = await branchService.updateBranch(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Branch updated successfully.',
        branch
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleFarali(req, res, next) {
    try {
      const { id } = req.params;
      const { isFastingFaraliActive } = req.body;
      const branch = await branchService.toggleFarali(id, isFastingFaraliActive);
      res.status(200).json({
        success: true,
        message: `Fasting (Farali) switch is now ${isFastingFaraliActive ? 'ACTIVE (Farali items only)' : 'INACTIVE (Regular menu)'}`,
        branch
      });
    } catch (err) {
      next(err);
    }
  }

  async updateMealSlots(req, res, next) {
    try {
      const { id } = req.params;
      const { mealSlots } = req.body;
      const branch = await branchService.updateMealSlots(id, mealSlots);
      res.status(200).json({
        success: true,
        message: 'Meal slot configurations updated successfully.',
        branch
      });
    } catch (err) {
      next(err);
    }
  }

  async updateFloorSettings(req, res, next) {
    try {
      const { id } = req.params;
      const { hasFloors, floorCount, floors, totalTables } = req.body;

      // If Cashier, verify it matches cashier's assigned branchId
      if (req.user && req.user.role === 'CASHIER') {
        const rawBranchId = req.user.branchId;
        const userBranchId = rawBranchId ? (rawBranchId._id ? rawBranchId._id.toString() : rawBranchId.toString()) : '';
        if (userBranchId !== id.toString()) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Cashiers can only manage floor settings of their assigned branch.'
          });
        }
      }

      const branch = await branchService.updateFloorSettings(id, {
        hasFloors,
        floorCount,
        floors,
        totalTables
      });

      res.status(200).json({
        success: true,
        message: 'Floor settings updated successfully.',
        branch
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteBranch(req, res, next) {
    return res.status(403).json({
      success: false,
      message: 'Deleting branches is not permitted in order to protect historical order data, receipts, and analytics. Super Admin can deactivate the branch instead.'
    });
  }
}

module.exports = new BranchController();
