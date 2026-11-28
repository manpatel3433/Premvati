const Branch = require('../entities/Branch');

class BranchRepository {
  async findById(id) {
    return Branch.findById(id);
  }

  async findByCode(code) {
    return Branch.findOne({ code: code.toUpperCase() });
  }

  async findAll(query = {}) {
    const filter = {};
    if (query.city) {
      filter.city = { $regex: new RegExp(`^${query.city}$`, 'i') };
    }
    if (typeof query.isActive === 'boolean') {
      filter.isActive = query.isActive;
    }
    return Branch.find(filter).sort({ city: 1, name: 1 });
  }

  async getDistinctCities() {
    return Branch.distinct('city', { isActive: true });
  }

  async findNearest(longitude, latitude, maxDistanceMeters = 50000) {
    return Branch.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: maxDistanceMeters
        }
      }
    });
  }

  async create(branchData) {
    return Branch.create(branchData);
  }

  async update(id, updateData) {
    return Branch.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async setFaraliActive(id, isFastingFaraliActive) {
    return Branch.findByIdAndUpdate(
      id,
      { isFastingFaraliActive },
      { new: true }
    );
  }

  async updateMealSlots(id, mealSlots) {
    return Branch.findByIdAndUpdate(
      id,
      { mealSlots },
      { new: true }
    );
  }

  async updateVisitorCount(id, count) {
    return Branch.findByIdAndUpdate(
      id,
      { activeVisitorsCount: Math.max(0, count) },
      { new: true }
    );
  }

  async delete(id) {
    return Branch.findByIdAndDelete(id);
  }
}

module.exports = new BranchRepository();
