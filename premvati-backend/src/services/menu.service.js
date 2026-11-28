const menuRepository = require('../repositories/menu.repository');
const branchRepository = require('../repositories/branch.repository');
const socketService = require('./socket.service');
const { isItemInActiveMealSlot, getBranchOperatingStatus, getCurrentTimeString } = require('../utils/mealslot.util');

class MenuService {
  async getBranchMenu(branchId, { category, search, includeAll = false, isAvailableOnly = false, farali = null }) {
    let isFaraliOnly = null;
    let branchMealSlots = {};
    let isFastingFaraliActive = false;

    if (branchId) {
      const branch = await branchRepository.findById(branchId);
      if (branch) {
        branchMealSlots = branch.mealSlots || {};
        isFastingFaraliActive = branch.isFastingFaraliActive || false;

        if (farali === true || farali === 'true') {
          isFaraliOnly = true;
        } else if (farali === false || farali === 'false') {
          isFaraliOnly = false;
        } else {
          // Allow both Farali and Regular items
          isFaraliOnly = null;
        }
      }
    }

    const items = await menuRepository.findAllForBranch({
      branchId,
      isFaraliOnly,
      isAvailableOnly,
      category,
      search
    });

    const currentTime = getCurrentTimeString();
    const operatingStatus = getBranchOperatingStatus(branchMealSlots, currentTime);

    // Map items with dynamic meal slot availability flags
    const enrichedItems = items.map((item) => {
      const slotCheck = isItemInActiveMealSlot(item.mealSlots, branchMealSlots, currentTime);
      const itemObj = item.toObject();
      return {
        ...itemObj,
        isMealSlotActive: operatingStatus.isOpen && slotCheck.isAvailable,
        mealSlotReason: !operatingStatus.isOpen ? operatingStatus.message : (slotCheck.reason || null)
      };
    });

    // When Premvati is closed (dinner, lunch, or breakfast finished), do not display dishes for order creation
    const orderableItems = (!operatingStatus.isOpen && !includeAll) ? [] : enrichedItems;

    return {
      currentTime,
      isOpen: operatingStatus.isOpen,
      operatingStatus,
      statusMessage: operatingStatus.message,
      isFastingFaraliActive,
      count: orderableItems.length,
      items: orderableItems
    };
  }

  async getCategories(branchId) {
    return menuRepository.getCategories(branchId);
  }

  async getMenuItemById(id) {
    const item = await menuRepository.findById(id);
    if (!item) {
      const error = new Error('Menu item not found.');
      error.statusCode = 404;
      throw error;
    }
    return item;
  }

  async createMenuItem(data) {
    return menuRepository.create(data);
  }

  async updateMenuItem(id, updateData) {
    const item = await menuRepository.findById(id);
    if (!item) {
      const error = new Error('Menu item not found.');
      error.statusCode = 404;
      throw error;
    }

    const updated = await menuRepository.update(id, updateData);

    // Broadcast menu item changes (name, price, image, description) to all connected devices in branch
    socketService.emitMenuItemUpdated(item.branchId, updated);

    // If availability was updated, emit socket event
    if (typeof updateData.isAvailable === 'boolean') {
      socketService.emitItemAvailability(item.branchId, {
        menuItemId: item._id,
        isAvailable: updateData.isAvailable,
        name: item.name
      });
    }

    return updated;
  }

  /**
   * Out-of-Stock Toggle (86 list - Chef Portal):
   * Active pending orders containing this dish will still be served,
   * but no new orders (cashier or customer) can be created with this dish.
   * Updates propagate instantly via WebSockets.
   */
  async toggleAvailability(id, isAvailable) {
    const item = await menuRepository.findById(id);
    if (!item) {
      const error = new Error('Menu item not found.');
      error.statusCode = 404;
      throw error;
    }

    const updated = await menuRepository.setAvailability(id, isAvailable);

    // Broadcast instantly to all connected devices in branch
    socketService.emitItemAvailability(item.branchId, {
      menuItemId: item._id,
      isAvailable,
      name: item.name
    });

    console.log(`[MenuService] Out-of-Stock toggle: Dish "${item.name}" is now ${isAvailable ? 'AVAILABLE' : 'OUT OF STOCK (86)'}`);

    return updated;
  }

  async deleteMenuItem(id) {
    return menuRepository.delete(id);
  }
}

module.exports = new MenuService();
