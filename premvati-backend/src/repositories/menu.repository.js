const MenuItem = require('../entities/MenuItem');

class MenuRepository {
  async findById(id) {
    return MenuItem.findById(id);
  }

  async findByIds(ids) {
    return MenuItem.find({ _id: { $in: ids } });
  }

  async findAllForBranch({
    branchId,
    isFaraliOnly = null,
    isAvailableOnly = false,
    category,
    search
  }) {
    const filter = { isActive: true };

    if (branchId) {
      filter.$or = [{ branchId }, { branchId: null }];
    }

    if (typeof isFaraliOnly === 'boolean') {
      filter.isFarali = isFaraliOnly;
    }

    if (isAvailableOnly) {
      filter.isAvailable = true;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ]
      });
    }

    return MenuItem.find(filter).sort({ category: 1, name: 1 });
  }

  async getCategories(branchId = null) {
    const filter = { isActive: true };
    if (branchId) {
      filter.$or = [{ branchId }, { branchId: null }];
    }
    return MenuItem.distinct('category', filter);
  }

  async create(itemData) {
    return MenuItem.create(itemData);
  }

  async update(id, updateData) {
    return MenuItem.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async setAvailability(id, isAvailable) {
    return MenuItem.findByIdAndUpdate(id, { isAvailable }, { new: true });
  }

  async delete(id) {
    return MenuItem.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }
}

module.exports = new MenuRepository();
