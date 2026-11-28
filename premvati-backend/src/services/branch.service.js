const branchRepository = require('../repositories/branch.repository');
const socketService = require('./socket.service');
const { getActiveMealSlots, getBranchOperatingStatus, getCurrentTimeString } = require('../utils/mealslot.util');

class BranchService {
  _enrichBranch(branch) {
    if (!branch) return null;
    const branchObj = typeof branch.toObject === 'function' ? branch.toObject() : { ...branch };
    const currentLocalTime = getCurrentTimeString();
    const activeMealSlots = getActiveMealSlots(branch.mealSlots, currentLocalTime);
    const operatingStatus = getBranchOperatingStatus(branch.mealSlots, currentLocalTime);

    return {
      ...branchObj,
      currentTime: currentLocalTime,
      activeMealSlots,
      isOpen: operatingStatus.isOpen,
      operatingStatus
    };
  }

  async getAllBranches(query = {}) {
    const branches = await branchRepository.findAll(query);
    return branches.map((b) => this._enrichBranch(b));
  }

  async getBranchById(id) {
    const branch = await branchRepository.findById(id);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    return this._enrichBranch(branch);
  }

  async getCities() {
    return branchRepository.getDistinctCities();
  }

  async findNearestBranch(longitude, latitude) {
    const lng = parseFloat(longitude);
    const lat = parseFloat(latitude);

    if (isNaN(lng) || isNaN(lat)) {
      const error = new Error('Invalid GPS coordinates provided.');
      error.statusCode = 400;
      throw error;
    }

    try {
      const nearestList = await branchRepository.findNearest(lng, lat, 50000); // 50km
      if (nearestList && nearestList.length > 0) {
        return this._enrichBranch(nearestList[0]);
      }
    } catch (e) {
      // Fallback if 2dsphere index query has boundary edge case
    }

    // Default fallback to first active branch
    const all = await branchRepository.findAll({ isActive: true });
    return all.length > 0 ? this._enrichBranch(all[0]) : null;
  }

  async createBranch(branchData) {
    const existing = await branchRepository.findByCode(branchData.code);
    if (existing) {
      const error = new Error(`Branch with code '${branchData.code}' already exists.`);
      error.statusCode = 409;
      throw error;
    }

    const formattedData = {
      ...branchData,
      location: {
        type: 'Point',
        coordinates: branchData.coordinates // [lng, lat]
      }
    };

    return branchRepository.create(formattedData);
  }

  async updateBranch(id, updateData) {
    const branch = await branchRepository.findById(id);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const formattedData = { ...updateData };
    if (updateData.coordinates) {
      formattedData.location = {
        type: 'Point',
        coordinates: updateData.coordinates
      };
      delete formattedData.coordinates;
    }

    return branchRepository.update(id, formattedData);
  }

  /**
   * Fasting ("Farali") Switch: Daily branch toggle.
   * Fasting ACTIVE: App & POS display ONLY Farali items; regular items are strictly hidden.
   * Fasting INACTIVE: App & POS display regular items; Farali items are strictly hidden.
   */
  async toggleFarali(branchId, isFastingFaraliActive) {
    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const updated = await branchRepository.setFaraliActive(branchId, isFastingFaraliActive);

    // Broadcast instant update via WebSockets
    socketService.emitFaraliToggled(branchId, isFastingFaraliActive);

    console.log(`[BranchService] Farali toggle updated for ${branch.name}: ${isFastingFaraliActive ? 'ACTIVE (Farali Only)' : 'INACTIVE (Regular Menu)'}`);

    return updated;
  }

  async updateMealSlots(branchId, mealSlots) {
    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    return branchRepository.updateMealSlots(branchId, mealSlots);
  }

  async updateFloorSettings(branchId, { hasFloors, floorCount, floors, totalTables }) {
    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const updateData = {};
    if (typeof hasFloors === 'boolean') updateData.hasFloors = hasFloors;

    if (Array.isArray(floors) && floors.length > 0) {
      let currentTableIndex = 1;
      const formattedFloors = floors.map((f, idx) => {
        const floorNumber = f.floorNumber || idx + 1;
        const name = f.name || `${floorNumber}${floorNumber === 1 ? 'st' : floorNumber === 2 ? 'nd' : floorNumber === 3 ? 'rd' : 'th'} Floor`;
        const count = typeof f.tableCount === 'number' && f.tableCount > 0 ? f.tableCount : 10;
        const defaultCap = typeof f.defaultCapacity === 'number' && f.defaultCapacity > 0 ? f.defaultCapacity : 4;

        let tables = [];
        if (Array.isArray(f.tables) && f.tables.length > 0) {
          tables = f.tables.map((t, tIdx) => ({
            tableNumber: t.tableNumber || `Table ${currentTableIndex + tIdx}`,
            capacity: typeof t.capacity === 'number' && t.capacity > 0 ? t.capacity : defaultCap
          }));
          currentTableIndex += tables.length;
        } else {
          for (let i = 0; i < count; i++) {
            tables.push({
              tableNumber: `Table ${currentTableIndex}`,
              capacity: defaultCap
            });
            currentTableIndex++;
          }
        }

        return {
          name,
          floorNumber,
          tableCount: tables.length,
          defaultCapacity: defaultCap,
          tableStart: tables.length > 0 ? parseInt(tables[0].tableNumber.replace(/\D/g, '') || 1, 10) : 1,
          tableEnd: tables.length > 0 ? parseInt(tables[tables.length - 1].tableNumber.replace(/\D/g, '') || tables.length, 10) : tables.length,
          tables
        };
      });

      updateData.floors = formattedFloors;
      updateData.floorCount = formattedFloors.length;
      updateData.totalTables = formattedFloors.reduce((sum, f) => sum + f.tableCount, 0);
    } else {
      if (typeof floorCount === 'number') updateData.floorCount = floorCount;
      if (typeof totalTables === 'number') updateData.totalTables = totalTables;
    }

    const updated = await branchRepository.update(branchId, updateData);
    socketService.emitFloorSettingsUpdated(branchId, updated);
    return updated;
  }

  async deleteBranch(id) {
    const error = new Error('Deleting branches is not permitted in order to protect historical order data, receipts, and analytics. Super Admin can deactivate the branch instead.');
    error.statusCode = 403;
    throw error;
  }
}

module.exports = new BranchService();
