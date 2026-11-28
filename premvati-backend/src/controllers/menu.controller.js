const menuService = require('../services/menu.service');

class MenuController {
  async getBranchMenu(req, res, next) {
    try {
      const { branchId } = req.params;
      const { category, search, all, availableOnly, farali } = req.query;

      const result = await menuService.getBranchMenu(branchId, {
        category,
        search,
        includeAll: all === 'true',
        isAvailableOnly: availableOnly === 'true',
        farali
      });

      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async getCategories(req, res, next) {
    try {
      const { branchId } = req.query;
      const categories = await menuService.getCategories(branchId);
      res.status(200).json({ success: true, categories });
    } catch (err) {
      next(err);
    }
  }

  async getMenuItemById(req, res, next) {
    try {
      const item = await menuService.getMenuItemById(req.params.id);
      res.status(200).json({ success: true, item });
    } catch (err) {
      next(err);
    }
  }

  async createMenuItem(req, res, next) {
    try {
      const userBranchId = req.user?.branchId?._id ? req.user.branchId._id.toString() : req.user?.branchId?.toString();
      const branchId = userBranchId || req.body.branchId;
      const item = await menuService.createMenuItem({
        ...req.body,
        branchId
      });
      res.status(201).json({
        success: true,
        message: 'Menu item created successfully for this branch.',
        item
      });
    } catch (err) {
      next(err);
    }
  }

  async updateMenuItem(req, res, next) {
    try {
      const existing = await menuService.getMenuItemById(req.params.id);
      const userBranchId = req.user?.branchId?._id ? req.user.branchId._id.toString() : req.user?.branchId?.toString();
      if (req.user && req.user.role === 'CASHIER' && existing.branchId && userBranchId) {
        const itemBranchId = existing.branchId?._id ? existing.branchId._id.toString() : existing.branchId.toString();
        if (itemBranchId !== userBranchId) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Cashiers can only update dishes for their assigned branch.'
          });
        }
      }

      const item = await menuService.updateMenuItem(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Menu item updated successfully.',
        item
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Chef / Cashier Out-of-Stock toggle (86 list)
   */
  async toggleAvailability(req, res, next) {
    try {
      const { id } = req.params;
      const { isAvailable } = req.body;
      const item = await menuService.toggleAvailability(id, isAvailable);
      res.status(200).json({
        success: true,
        message: `Dish "${item.name}" availability set to: ${isAvailable ? 'Available' : 'Out of Stock (86)'}`,
        item
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteMenuItem(req, res, next) {
    try {
      const existing = await menuService.getMenuItemById(req.params.id);
      const userBranchId = req.user?.branchId?._id ? req.user.branchId._id.toString() : req.user?.branchId?.toString();
      if (req.user && req.user.role === 'CASHIER' && existing.branchId && userBranchId) {
        const itemBranchId = existing.branchId?._id ? existing.branchId._id.toString() : existing.branchId.toString();
        if (itemBranchId !== userBranchId) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Cashiers can only remove dishes for their assigned branch.'
          });
        }
      }

      await menuService.deleteMenuItem(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Menu item removed successfully.'
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new MenuController();
