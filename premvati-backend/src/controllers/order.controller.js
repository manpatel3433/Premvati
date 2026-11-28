const orderService = require('../services/order.service');
const orderRepository = require('../repositories/order.repository');
const bookingRepository = require('../repositories/booking.repository');
const branchRepository = require('../repositories/branch.repository');
const { TABLE_BOOKING_STATUS } = require('../constants');

class OrderController {
  async placeCustomerOrder(req, res, next) {
    try {
      const order = await orderService.placeCustomerOrder({
        customerId: req.user._id,
        customerName: req.user.name || req.body.customerName || 'Customer',
        customerPhone: req.user.phone || req.body.customerPhone || '',
        ...req.body
      });

      res.status(201).json({
        success: true,
        message: 'Order placed successfully and dispatched to kitchen.',
        order
      });
    } catch (err) {
      next(err);
    }
  }

  async placeWalkInOrder(req, res, next) {
    try {
      const rawBranch = req.user.branchId || req.body.branchId;
      const branchId = rawBranch?._id ? rawBranch._id.toString() : (rawBranch ? rawBranch.toString() : null);
      const order = await orderService.placeWalkInOrder({
        cashierId: req.user._id,
        ...req.body,
        branchId
      });

      res.status(201).json({
        success: true,
        message: 'Counter walk-in order generated and dispatched.',
        order
      });
    } catch (err) {
      next(err);
    }
  }

  async appendItems(req, res, next) {
    try {
      const { id } = req.params;
      const { items } = req.body;
      const order = await orderService.appendItemsToOrder(id, items, req.user ? req.user._id : null);

      res.status(200).json({
        success: true,
        message: 'Items successfully appended to active dine-in table order.',
        order
      });
    } catch (err) {
      next(err);
    }
  }

  async updateOrderStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      const order = await orderService.updateOrderStatus(id, status, note, req.user || null);

      res.status(200).json({
        success: true,
        message: `Order status progressed to ${status}.`,
        order
      });
    } catch (err) {
      next(err);
    }
  }

  async getKdsQueue(req, res, next) {
    try {
      let { branchId } = req.params;
      if (req.user && req.user.role === 'CHEF') {
        // Enforce that chef only ever sees orders from their assigned branch!
        if (req.user.branchId) {
          const userBranchId = req.user.branchId._id
            ? req.user.branchId._id.toString()
            : req.user.branchId.toString();
          branchId = userBranchId;
        }
      }

      const queue = await orderService.getKdsQueue(branchId);
      res.status(200).json({
        success: true,
        count: queue.length,
        orders: queue
      });
    } catch (err) {
      next(err);
    }
  }

  async getChefCompletedOrders(req, res, next) {
    try {
      let { branchId } = req.params;
      if (req.user && req.user.role === 'CHEF') {
        if (req.user.branchId) {
          const userBranchId = req.user.branchId._id
            ? req.user.branchId._id.toString()
            : req.user.branchId.toString();
          branchId = userBranchId;
        }
      }
      const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
      const orders = await orderService.getChefCompletedOrders(branchId, limit);
      res.status(200).json({
        success: true,
        count: orders.length,
        orders
      });
    } catch (err) {
      next(err);
    }
  }

  async getBranchOrders(req, res, next) {
    try {
      const { branchId } = req.params;
      const { status, page = 1, limit = 50 } = req.query;
      const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const result = await orderService.getBranchOrders(branchId, {
        status,
        limit: parseInt(limit, 10),
        skip
      });

      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async getAllOrders(req, res, next) {
    try {
      const { branchId, status, search, page = 1, limit = 50 } = req.query;
      const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const result = await orderService.getAllOrders({
        branchId: branchId || undefined,
        status: status || undefined,
        search: search || undefined,
        limit: parseInt(limit, 10),
        skip
      });

      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async getTableStatus(req, res, next) {
    try {
      const { branchId } = req.params;
      const statusData = await orderService.getTableStatus(branchId);
      const occupied = Array.isArray(statusData) ? statusData : (statusData.occupied || []);
      const allTables = statusData.tables || [];
      const bookings = statusData.bookings || [];
      res.status(200).json({ success: true, count: occupied.length, tables: occupied, occupied, allTables, bookings });
    } catch (err) {
      next(err);
    }
  }

  async vacateTable(req, res, next) {
    try {
      const { branchId, tableNumber } = req.body;
      const result = await orderService.vacateTable(branchId, tableNumber);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async getCustomerOrders(req, res, next) {
    try {
      const orders = await orderService.getCustomerOrders(req.user._id);
      res.status(200).json({ success: true, count: orders.length, orders });
    } catch (err) {
      next(err);
    }
  }

  async getOrderById(req, res, next) {
    try {
      const order = await orderService.getOrderById(req.params.id);
      res.status(200).json({ success: true, order });
    } catch (err) {
      next(err);
    }
  }

  async createTableBooking(req, res, next) {
    try {
      const bookingData = {
        ...req.body,
        customerId: req.user ? req.user._id : null
      };

      // If tableNumber is explicitly assigned, verify it is not currently occupied in-store
      if (bookingData.tableNumber && bookingData.tableNumber.trim()) {
        const activeTableOrder = await orderRepository.findActiveTableOrder(bookingData.branchId, bookingData.tableNumber.trim());
        if (activeTableOrder) {
          const err = new Error(`Table "${bookingData.tableNumber}" is currently occupied by active Order #${activeTableOrder.orderNumber} (${activeTableOrder.customerName}). Customers cannot book this table.`);
          err.statusCode = 409;
          throw err;
        }
      }

      // If tableNumber is not explicitly assigned, auto-assign table matching guest capacity
      if (!bookingData.tableNumber) {
        const branch = await branchRepository.findById(bookingData.branchId);
        if (branch) {
          const allTables = [];
          if (branch.floors && branch.floors.length > 0) {
            for (const fl of branch.floors) {
              if (fl.tables && fl.tables.length > 0) {
                fl.tables.forEach(t => allTables.push({
                  tableNumber: t.tableNumber,
                  capacity: t.capacity || fl.defaultCapacity || 4,
                  floorName: fl.name
                }));
              } else {
                const count = fl.tableCount || 10;
                const start = fl.tableStart || 1;
                for (let i = 0; i < count; i++) {
                  allTables.push({
                    tableNumber: `Table ${start + i}`,
                    capacity: fl.defaultCapacity || 4,
                    floorName: fl.name
                  });
                }
              }
            }
          } else {
            const count = branch.totalTables || 20;
            for (let i = 1; i <= count; i++) {
              allTables.push({
                tableNumber: `Table ${i}`,
                capacity: 4,
                floorName: 'Main Floor'
              });
            }
          }

          // Check already booked tables for this branch on date & timeslot
          const existingBookings = await bookingRepository.findByBranch(bookingData.branchId, {
            bookingDate: bookingData.bookingDate,
            status: TABLE_BOOKING_STATUS.CONFIRMED
          });
          const bookedTableSet = new Set(
            existingBookings
              .filter(b => b.timeSlot === bookingData.timeSlot && b.tableNumber)
              .map(b => b.tableNumber)
          );

          // ALSO exclude any table currently occupied in-store by cashier or active orders
          const occupiedTables = await orderRepository.getTableStatusForBranch(bookingData.branchId);
          for (const occ of occupiedTables) {
            if (occ.tableNumber) {
              bookedTableSet.add(occ.tableNumber);
            }
          }

          // Find candidate tables with capacity >= guestCount, sorted by capacity ascending
          const suitableTables = allTables
            .filter(t => !bookedTableSet.has(t.tableNumber) && t.capacity >= (bookingData.guestCount || 1))
            .sort((a, b) => a.capacity - b.capacity);

          if (suitableTables.length > 0) {
            bookingData.tableNumber = suitableTables[0].tableNumber;
            bookingData.allocatedTableCapacity = suitableTables[0].capacity;
          } else {
            const anyAvailable = allTables.find(t => !bookedTableSet.has(t.tableNumber));
            if (anyAvailable) {
              bookingData.tableNumber = anyAvailable.tableNumber;
              bookingData.allocatedTableCapacity = anyAvailable.capacity || 4;
            } else {
              const err = new Error('All tables are currently occupied by in-store dining or active reservations. Please select another time slot or date.');
              err.statusCode = 409;
              throw err;
            }
          }
        }
      }

      const booking = await bookingRepository.create(bookingData);
      res.status(201).json({
        success: true,
        message: 'Table reservation confirmed successfully.',
        booking
      });
    } catch (err) {
      next(err);
    }
  }

  async getTableBookings(req, res, next) {
    try {
      const { branchId } = req.params;
      const { date, status } = req.query;
      const bookings = await bookingRepository.findByBranch(branchId, { bookingDate: date, status });
      res.status(200).json({ success: true, count: bookings.length, bookings });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new OrderController();
