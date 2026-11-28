const Order = require('../entities/Order');
const { ORDER_STATUS } = require('../constants');
const mongoose = require('mongoose');

class OrderRepository {
  async create(orderData) {
    return Order.create(orderData);
  }

  async findById(id) {
    return Order.findById(id)
      .populate('branchId', 'name code city address isFastingFaraliActive')
      .populate('customerId', 'name email phone')
      .populate('cashierId', 'name email')
      .populate('items.menuItemId', 'name imageUrl category isFarali');
  }

  async findByOrderNumber(orderNumber) {
    return Order.findOne({ orderNumber })
      .populate('branchId', 'name code city address')
      .populate('customerId', 'name email phone')
      .populate('items.menuItemId', 'name imageUrl category isFarali');
  }

  async findActiveByBranch(branchId) {
    return Order.find({
      branchId,
      status: { $in: [ORDER_STATUS.RECEIVED, ORDER_STATUS.PREPARING, ORDER_STATUS.READY_FOR_PICKUP] }
    })
      .populate('customerId', 'name phone')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ createdAt: 1 }); // FIFO ordering
  }

  async findKdsQueue(branchId) {
    return Order.find({
      branchId,
      status: { $in: [ORDER_STATUS.RECEIVED, ORDER_STATUS.PREPARING, ORDER_STATUS.READY_FOR_PICKUP] }
    })
      .populate('customerId', 'name phone')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ createdAt: -1 }); // Newest orders displayed first
  }

  async findCompletedKdsOrders(branchId, limit = 50) {
    const filter = {
      status: { $in: [ORDER_STATUS.COMPLETED, ORDER_STATUS.READY_FOR_PICKUP] }
    };
    if (branchId) {
      filter.branchId = branchId;
    }
    return Order.find(filter)
      .populate('customerId', 'name phone')
      .populate('cashierId', 'name')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(limit);
  }

  async findActiveTableOrder(branchId, tableNumber) {
    if (!tableNumber || !tableNumber.trim()) return null;
    return Order.findOne({
      branchId,
      tableNumber: tableNumber.trim(),
      orderType: 'DINE_IN',
      tableVacated: { $ne: true },
      status: { $ne: ORDER_STATUS.CANCELLED }
    })
      .populate('customerId', 'name phone')
      .populate('cashierId', 'name');
  }

  async getTableStatusForBranch(branchId) {
    return Order.find({
      branchId,
      orderType: 'DINE_IN',
      tableNumber: { $exists: true, $ne: '' },
      tableVacated: { $ne: true },
      status: { $ne: ORDER_STATUS.CANCELLED }
    })
      .select('tableNumber orderNumber status customerName customerPhone createdAt items totalAmount tableVacated isWalkIn')
      .sort({ createdAt: -1 });
  }

  async findAllOrders({ branchId, status, search, limit = 50, skip = 0 }) {
    const filter = {};
    if (branchId) filter.branchId = branchId;
    if (status) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { orderNumber: regex },
        { customerName: regex },
        { customerPhone: regex },
        { tableNumber: regex }
      ];
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('branchId', 'name code city address')
      .populate('customerId', 'name phone email')
      .populate('cashierId', 'name email')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return { total, orders };
  }

  async findAllByBranch(branchId, { status, limit = 50, skip = 0 }) {
    const filter = { branchId };
    if (status) filter.status = status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('customerId', 'name phone')
      .populate('cashierId', 'name')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return { total, orders };
  }

  async findByCustomer(customerId, limit = 30) {
    return Order.find({ customerId })
      .populate('branchId', 'name code city address')
      .populate('items.menuItemId', 'name imageUrl category isFarali')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  async updateStatus(orderId, newStatus, note = '', updatedBy = null) {
    const updateFields = { status: newStatus };
    if (newStatus === ORDER_STATUS.CANCELLED) {
      updateFields.tableVacated = true;
    }
    return Order.findByIdAndUpdate(
      orderId,
      {
        $set: updateFields,
        $push: {
          statusTimeline: {
            status: newStatus,
            timestamp: new Date(),
            note,
            updatedBy
          }
        }
      },
      { new: true }
    )
      .populate('branchId', 'name code')
      .populate('customerId', 'name phone')
      .populate('items.menuItemId', 'name imageUrl category isFarali');
  }

  async appendItems(orderId, newItems, newSubtotal, newTax, newTotal) {
    return Order.findByIdAndUpdate(
      orderId,
      {
        $push: { items: { $each: newItems } },
        $set: {
          subtotal: newSubtotal,
          taxAmount: newTax,
          totalAmount: newTotal
        }
      },
      { new: true }
    );
  }

  async getPlatformFinancials({ startDate, endDate, branchId }) {
    const matchStage = {
      status: { $ne: ORDER_STATUS.CANCELLED }
    };

    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }

    if (branchId) {
      matchStage.branchId = new mongoose.Types.ObjectId(branchId);
    }

    const aggregation = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$branchId',
          totalRevenue: { $sum: '$totalAmount' },
          subtotalRevenue: { $sum: '$subtotal' },
          taxCollected: { $sum: '$taxAmount' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' }
        }
      },
      {
        $lookup: {
          from: 'branches',
          localField: '_id',
          foreignField: '_id',
          as: 'branch'
        }
      },
      { $unwind: { path: '$branch', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          branchId: '$_id',
          branchName: '$branch.name',
          branchCity: '$branch.city',
          branchCode: '$branch.code',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          subtotalRevenue: { $round: ['$subtotalRevenue', 2] },
          taxCollected: { $round: ['$taxCollected', 2] },
          totalOrders: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    const totalAggregate = aggregation.reduce(
      (acc, curr) => {
        acc.totalRevenue += (curr.totalRevenue || 0);
        acc.grossRevenue += (curr.totalRevenue || 0);
        acc.subtotalRevenue += (curr.subtotalRevenue || 0);
        acc.taxCollected += (curr.taxCollected || 0);
        acc.totalOrders += (curr.totalOrders || 0);
        return acc;
      },
      { totalRevenue: 0, grossRevenue: 0, subtotalRevenue: 0, taxCollected: 0, totalOrders: 0 }
    );

    totalAggregate.totalRevenue = Math.round(totalAggregate.totalRevenue * 100) / 100;
    totalAggregate.grossRevenue = totalAggregate.totalRevenue;
    totalAggregate.taxCollected = Math.round(totalAggregate.taxCollected * 100) / 100;
    totalAggregate.subtotalRevenue = Math.round(totalAggregate.subtotalRevenue * 100) / 100;
    totalAggregate.avgOrderValue = totalAggregate.totalOrders > 0
      ? Math.round((totalAggregate.totalRevenue / totalAggregate.totalOrders) * 100) / 100
      : 0;

    return {
      summary: totalAggregate,
      branches: aggregation
    };
  }

  async getDailyCashierStats(branchId, dateStr = new Date().toISOString().slice(0, 10)) {
    if (!dateStr || typeof dateStr !== 'string' || dateStr.trim() === '') {
      dateStr = new Date().toISOString().slice(0, 10);
    }
    dateStr = dateStr.trim();

    // Parse date parts to prevent timezone shifts across local and UTC
    const parts = dateStr.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const startOfDayLocal = new Date(year, month, day, 0, 0, 0, 0);
    const endOfDayLocal = new Date(year, month, day, 23, 59, 59, 999);
    const startOfDayUtc = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    const endOfDayUtc = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));

    const effectiveStart = new Date(Math.min(startOfDayLocal.getTime(), startOfDayUtc.getTime()));
    const effectiveEnd = new Date(Math.max(endOfDayLocal.getTime(), endOfDayUtc.getTime()));

    const matchStage = {
      branchId: new mongoose.Types.ObjectId(branchId),
      createdAt: { $gte: effectiveStart, $lte: effectiveEnd },
      status: { $ne: ORDER_STATUS.CANCELLED }
    };

    const stats = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { $toUpper: { $ifNull: ['$paymentMethod', 'CASH'] } },
          totalAmount: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    let cashTotal = 0;
    let upiDirectTotal = 0;
    let razorpayTotal = 0;
    let cardTotal = 0;
    let totalCollected = 0;
    let totalCount = 0;

    stats.forEach((s) => {
      const amount = Number(s.totalAmount) || 0;
      const count = Number(s.orderCount) || 0;
      totalCollected += amount;
      totalCount += count;

      const method = (s._id || '').toString().trim().toUpperCase();
      if (method === 'CASH') {
        cashTotal += amount;
      } else if (method === 'UPI') {
        upiDirectTotal += amount;
      } else if (method === 'CARD') {
        cardTotal += amount;
      } else if (method === 'RAZORPAY' || method === 'ONLINE' || method === 'WALLET') {
        razorpayTotal += amount;
      } else {
        upiDirectTotal += amount;
      }
    });

    const upiCombinedTotal = upiDirectTotal + razorpayTotal;

    return {
      date: dateStr,
      totalOrders: totalCount,
      totalRevenue: Math.round(totalCollected * 100) / 100,
      breakdown: {
        cash: Math.round(cashTotal * 100) / 100,
        upi: Math.round(upiCombinedTotal * 100) / 100,
        card: Math.round(cardTotal * 100) / 100,
        razorpay: Math.round(razorpayTotal * 100) / 100,
        upiDirect: Math.round(upiDirectTotal * 100) / 100,
        online: Math.round(razorpayTotal * 100) / 100
      }
    };
  }
}

module.exports = new OrderRepository();
