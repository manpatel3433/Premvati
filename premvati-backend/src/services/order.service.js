const orderRepository = require('../repositories/order.repository');
const menuRepository = require('../repositories/menu.repository');
const branchRepository = require('../repositories/branch.repository');
const couponRepository = require('../repositories/coupon.repository');
const socketService = require('./socket.service');
const { isItemInActiveMealSlot, getBranchOperatingStatus, getCurrentTimeString } = require('../utils/mealslot.util');
const { ORDER_STATUS, VALID_STATUS_TRANSITIONS, ORDER_TYPE, PAYMENT_STATUS, ROLES } = require('../constants');

class OrderService {
  /**
   * Helper to validate and calculate line items against Farali, Meal Slot, and Availability rules
   */
  async _processOrderItems(itemsInput, branch, forceOverride = false) {
    const itemIds = itemsInput.map((i) => i.menuItemId);
    const dbItems = await menuRepository.findByIds(itemIds);
    const itemMap = new Map(dbItems.map((item) => [item._id.toString(), item]));

    const processedItems = [];
    let subtotal = 0;
    const currentTime = getCurrentTimeString();

    for (const input of itemsInput) {
      const dbItem = itemMap.get(input.menuItemId);
      if (!dbItem) {
        const error = new Error(`Item with ID ${input.menuItemId} was not found in the menu.`);
        error.statusCode = 404;
        throw error;
      }

      // Rule 1: Out-of-Stock Validation
      if (!dbItem.isAvailable) {
        const error = new Error(`Dish "${dbItem.name}" is currently OUT OF STOCK and cannot be ordered.`);
        error.statusCode = 400;
        throw error;
      }

      // Rule 2: Dietary Availability
      // Customers can order both Farali and Regular items freely together in the same order.

      // Rule 3: Meal Slot Window Enforcement
      if (!forceOverride) {
        const slotCheck = isItemInActiveMealSlot(dbItem.mealSlots, branch.mealSlots, currentTime);
        if (!slotCheck.isAvailable) {
          const error = new Error(`Ordering cutoff passed: Dish "${dbItem.name}" cannot be ordered right now. ${slotCheck.reason}`);
          error.statusCode = 400;
          throw error;
        }
      }

      // Calculate add-on costs
      let addOnTotal = 0;
      const validAddOns = [];

      if (input.selectedAddOns && input.selectedAddOns.length > 0) {
        for (const selected of input.selectedAddOns) {
          const match = dbItem.addOns.find((a) => a.name === selected.name);
          const price = match ? match.price : selected.price || 0;
          const quantity = selected.quantity && selected.quantity > 0 ? Number(selected.quantity) : 1;
          addOnTotal += price * quantity;
          validAddOns.push({ name: selected.name, price, quantity });
        }
      }

      const itemUnitPrice = dbItem.price + addOnTotal;
      const itemTotal = itemUnitPrice * input.quantity;

      subtotal += itemTotal;

      processedItems.push({
        menuItemId: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: input.quantity,
        imageUrl: dbItem.imageUrl || '',
        selectedAddOns: validAddOns,
        itemTotal,
        specialInstructions: input.specialInstructions || '',
        addedAt: new Date()
      });
    }

    return { processedItems, subtotal };
  }

  _generateOrderNumber(branchCode = 'PRM') {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `${branchCode}-${today}-${rand}`;
  }

  /**
   * Place an order by Customer
   */
  async placeCustomerOrder({
    customerId,
    customerName,
    customerPhone,
    branchId,
    orderType = ORDER_TYPE.DINE_IN,
    tableNumber = '',
    items,
    couponCode = '',
    paymentMethod = 'RAZORPAY',
    razorpayOrderId = null,
    razorpayPaymentId = null,
    razorpaySignature = null,
    forceOverride = false
  }) {
    if (orderType === ORDER_TYPE.DELIVERY) {
      const error = new Error('Delivery option is removed. Premvati offers Dine-In and Takeaway only.');
      error.statusCode = 400;
      throw error;
    }

    if (paymentMethod === 'CASH') {
      const error = new Error('Cash option is available only at the Cashier dashboard. In-app orders must be paid via Razorpay / UPI.');
      error.statusCode = 400;
      throw error;
    }

    const branch = await branchRepository.findById(branchId);
    if (!branch || !branch.isActive) {
      const error = new Error('Selected Premvati branch is currently unavailable.');
      error.statusCode = 404;
      throw error;
    }

    const currentTime = getCurrentTimeString();
    const operatingStatus = getBranchOperatingStatus(branch.mealSlots, currentTime);
    if (!operatingStatus.isOpen && !forceOverride) {
      const error = new Error(`${operatingStatus.message}. Order creation is disabled.`);
      error.statusCode = 400;
      throw error;
    }

    // Table occupancy verification for Dine-In
    if (orderType === ORDER_TYPE.DINE_IN && tableNumber && tableNumber.trim()) {
      const activeTableOrder = await orderRepository.findActiveTableOrder(branchId, tableNumber.trim());
      if (activeTableOrder) {
        const sourceStr = activeTableOrder.isWalkIn ? 'in-store cashier order' : 'an active in-app order';
        const error = new Error(`Table "${tableNumber}" is currently occupied by ${sourceStr} (#${activeTableOrder.orderNumber}). Customers cannot book or order this table from the application.`);
        error.statusCode = 409;
        error.details = {
          tableNumber,
          activeOrderId: activeTableOrder._id,
          activeOrderNumber: activeTableOrder.orderNumber,
          customerName: activeTableOrder.customerName,
          isWalkIn: activeTableOrder.isWalkIn,
          isOccupied: true
        };
        throw error;
      }
    }

    const { processedItems, subtotal } = await this._processOrderItems(items, branch, forceOverride);

    // Coupon discount calculation
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await couponRepository.findByCode(couponCode);
      if (coupon) {
        const discountCalc = coupon.calculateDiscount(subtotal);
        if (discountCalc.isValid) {
          discountAmount = discountCalc.discountAmount;
          await couponRepository.incrementUsage(couponCode);
        }
      }
    }

    const taxAmount = Math.round((subtotal - discountAmount) * 0.05 * 100) / 100; // 5% GST
    const deliveryFee = orderType === ORDER_TYPE.DELIVERY ? 40 : 0;
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount + taxAmount + deliveryFee) * 100) / 100);

    const orderNumber = this._generateOrderNumber(branch.code);

    const newOrder = await orderRepository.create({
      orderNumber,
      branchId,
      customerId,
      customerName: customerName || 'Customer',
      customerPhone: customerPhone || '',
      orderType,
      tableNumber,
      items: processedItems,
      subtotal,
      discountAmount,
      taxAmount,
      deliveryFee,
      totalAmount,
      couponCode,
      paymentMethod: paymentMethod || 'RAZORPAY',
      paymentStatus: PAYMENT_STATUS.PAID,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: ORDER_STATUS.RECEIVED,
      statusTimeline: [
        {
          status: ORDER_STATUS.RECEIVED,
          timestamp: new Date(),
          note: `Order placed by customer via Razorpay (${razorpayPaymentId || 'Digital Payment'}) verified.`
        }
      ],
      isWalkIn: false
    });

    const populated = await orderRepository.findById(newOrder._id);

    // Real-time broadcast to Kitchen Display System (FIFO queue) and Cashier
    socketService.emitOrderCreated(branchId, populated);

    return populated;
  }

  /**
   * Place a walk-in POS order by Cashier
   */
  async placeWalkInOrder({
    cashierId,
    branchId,
    customerName = 'Walk-in Guest',
    customerPhone = '',
    orderType = ORDER_TYPE.DINE_IN,
    tableNumber = '',
    items,
    couponCode = '',
    paymentMethod = 'CASH',
    forceOverride = false
  }) {
    const branch = await branchRepository.findById(branchId);
    if (!branch) {
      const error = new Error('Branch not found.');
      error.statusCode = 404;
      throw error;
    }

    const currentTime = getCurrentTimeString();
    const operatingStatus = getBranchOperatingStatus(branch.mealSlots, currentTime);
    if (!operatingStatus.isOpen && !forceOverride) {
      const error = new Error(`${operatingStatus.message}. Order creation is disabled.`);
      error.statusCode = 400;
      throw error;
    }

    // Table occupancy verification for Dine-In
    if (orderType === ORDER_TYPE.DINE_IN && tableNumber && tableNumber.trim()) {
      const activeTableOrder = await orderRepository.findActiveTableOrder(branchId, tableNumber.trim());
      if (activeTableOrder) {
        // STRICT REQUIREMENT: If order generated from application, cashier CANNOT give that table to another customer!
        if (!activeTableOrder.isWalkIn) {
          const error = new Error(`Table "${tableNumber}" has an active Mobile Application Order #${activeTableOrder.orderNumber} (${activeTableOrder.customerName}). Cashier cannot give this table to another customer.`);
          error.statusCode = 409;
          error.details = {
            tableNumber,
            activeOrderId: activeTableOrder._id,
            activeOrderNumber: activeTableOrder.orderNumber,
            customerName: activeTableOrder.customerName,
            isAppOrder: true,
            cannotGiveTable: true,
            isOccupied: true
          };
          throw error;
        }

        if (!forceOverride) {
          const error = new Error(`Table "${tableNumber}" is currently occupied by active Order #${activeTableOrder.orderNumber} (${activeTableOrder.customerName}). Please choose "Append to Active Table Bill" or select another table.`);
          error.statusCode = 409;
          error.details = {
            tableNumber,
            activeOrderId: activeTableOrder._id,
            activeOrderNumber: activeTableOrder.orderNumber,
            customerName: activeTableOrder.customerName,
            isOccupied: true
          };
          throw error;
        }
      }
    }

    const { processedItems, subtotal } = await this._processOrderItems(items, branch, forceOverride);

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await couponRepository.findByCode(couponCode);
      if (coupon) {
        const discountCalc = coupon.calculateDiscount(subtotal);
        if (discountCalc.isValid) {
          discountAmount = discountCalc.discountAmount;
          await couponRepository.incrementUsage(couponCode);
        }
      }
    }

    const taxAmount = Math.round((subtotal - discountAmount) * 0.05 * 100) / 100; // 5% GST
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount + taxAmount) * 100) / 100);

    const orderNumber = this._generateOrderNumber(branch.code);

    const newOrder = await orderRepository.create({
      orderNumber,
      branchId,
      customerId: null,
      cashierId,
      customerName,
      customerPhone,
      orderType,
      tableNumber,
      items: processedItems,
      subtotal,
      discountAmount,
      taxAmount,
      deliveryFee: 0,
      totalAmount,
      couponCode,
      paymentMethod,
      paymentStatus: PAYMENT_STATUS.PAID,
      status: ORDER_STATUS.RECEIVED,
      statusTimeline: [
        {
          status: ORDER_STATUS.RECEIVED,
          timestamp: new Date(),
          note: `Walk-in counter order placed by cashier.`
        }
      ],
      isWalkIn: true
    });

    const populated = await orderRepository.findById(newOrder._id);

    // Emit live alert to KDS and cashier room
    socketService.emitOrderCreated(branchId, populated);

    return populated;
  }

  /**
   * In-Progress Modifications:
   * Append extra items / add-ons to an active dine-in table order
   */
  async appendItemsToOrder(orderId, itemsToAppend, userId = null) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    if (order.status === ORDER_STATUS.COMPLETED || order.status === ORDER_STATUS.CANCELLED) {
      const error = new Error(`Cannot append items. Order is already ${order.status}.`);
      error.statusCode = 400;
      throw error;
    }

    const branch = await branchRepository.findById(order.branchId);
    const { processedItems, subtotal: appendedSubtotal } = await this._processOrderItems(itemsToAppend, branch);

    // Flag appended items
    const markedItems = processedItems.map((item) => ({ ...item, isAppended: true }));

    const newSubtotal = order.subtotal + appendedSubtotal;
    const newTax = Math.round((newSubtotal - order.discountAmount) * 0.05 * 100) / 100;
    const newTotal = Math.max(0, Math.round((newSubtotal - order.discountAmount + newTax + order.deliveryFee) * 100) / 100);

    await orderRepository.appendItems(orderId, markedItems, newSubtotal, newTax, newTotal);

    const updated = await orderRepository.findById(orderId);

    // Notify Chef KDS and Cashier immediately
    socketService.emitOrderItemsAppended(order.branchId, updated, markedItems);

    return updated;
  }

  /**
   * Unidirectional State Machine:
   * RECEIVED -> PREPARING -> READY_FOR_PICKUP -> COMPLETED
   * Reverting back is strictly forbidden!
   * Cancellation is ONLY allowed for Cashier/SuperAdmin BEFORE preparation starts (RECEIVED status)
   */
  async updateOrderStatus(orderId, newStatus, note = '', updatedBy = null) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }

    const currentStatus = order.status;

    // Enforce Cancellation Constraints
    if (newStatus === ORDER_STATUS.CANCELLED) {
      // 1. Only Cashier and Super Admin can cancel orders
      const userRole = updatedBy?.role;
      if (userRole && userRole !== ROLES.CASHIER && userRole !== ROLES.SUPER_ADMIN) {
        const error = new Error('Access denied: Only cashiers can cancel orders at the cashier counter upon customer request.');
        error.statusCode = 403;
        throw error;
      }

      // 2. Can only cancel order if kitchen preparation has NOT started yet
      if (currentStatus !== ORDER_STATUS.RECEIVED) {
        const error = new Error(
          `Cannot cancel Order #${order.orderNumber}. Kitchen has already started preparation (current status: ${currentStatus}). Orders can only be cancelled before kitchen preparation starts.`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    const allowedNextStatuses = VALID_STATUS_TRANSITIONS[currentStatus] || [];

    if (!allowedNextStatuses.includes(newStatus)) {
      const error = new Error(
        `Invalid status transition: Cannot change status from '${currentStatus}' to '${newStatus}'. Permitted transitions: [${allowedNextStatuses.join(', ')}]`
      );
      error.statusCode = 400;
      throw error;
    }

    const updatedById = updatedBy?._id || updatedBy;
    const updated = await orderRepository.updateStatus(orderId, newStatus, note, updatedById);

    // Notify Customer, Cashier, and Chef in real time
    socketService.emitOrderStatusUpdated(order.branchId, updated);
    if (newStatus === ORDER_STATUS.CANCELLED) {
      socketService.emitTableStatusUpdated(order.branchId, {
        tableNumber: order.tableNumber,
        status: 'VACATED',
        orderNumber: order.orderNumber
      });
    }

    console.log(`[OrderService] Order #${order.orderNumber} status progressed: ${currentStatus} -> ${newStatus}`);

    return updated;
  }

  async getKdsQueue(branchId) {
    return orderRepository.findKdsQueue(branchId);
  }

  async getChefCompletedOrders(branchId, limit = 50) {
    return orderRepository.findCompletedKdsOrders(branchId, limit);
  }

  async getBranchOrders(branchId, query) {
    return orderRepository.findAllByBranch(branchId, query);
  }

  async getAllOrders(query) {
    return orderRepository.findAllOrders(query);
  }

  async getTableStatus(branchId) {
    const branchRepo = require('../repositories/branch.repository');
    const branch = await branchRepo.findById(branchId);
    let allTables = [];
    if (branch && branch.floors) {
      branch.floors.forEach(f => {
        if (f.tables) {
          f.tables.forEach(t => {
            allTables.push({
              tableNumber: t.tableNumber,
              capacity: t.capacity,
              floor: f.floorNumber,
              floorName: f.floorName
            });
          });
        }
      });
    }
    const occupied = await orderRepository.getTableStatusForBranch(branchId);
    let bookings = [];
    try {
      const bookingRepo = require('../repositories/booking.repository');
      bookings = await bookingRepo.findByBranch(branchId, { status: 'CONFIRMED' });
    } catch (_) {}
    return {
      branchId,
      tables: allTables,
      occupied,
      bookings
    };
  }

  async vacateTable(branchId, tableNumber) {
    const activeOrder = await orderRepository.findActiveTableOrder(branchId, tableNumber);
    if (activeOrder) {
      activeOrder.tableVacated = true;
      if (activeOrder.status !== ORDER_STATUS.COMPLETED) {
        activeOrder.status = ORDER_STATUS.COMPLETED;
      }
      if (Array.isArray(activeOrder.statusTimeline)) {
        activeOrder.statusTimeline.push({
          status: ORDER_STATUS.COMPLETED,
          timestamp: new Date(),
          note: `Table ${tableNumber} manually vacated by cashier.`
        });
      }
      await activeOrder.save();
      socketService.emitOrderStatusUpdated(branchId, activeOrder);
    }
    try {
      const bookingRepo = require('../repositories/booking.repository');
      const bookings = await bookingRepo.findByBranch(branchId, { status: 'CONFIRMED' });
      const match = bookings.find(b => b.tableNumber === tableNumber);
      if (match) {
        await bookingRepo.updateStatus(match._id, 'COMPLETED');
      }
    } catch (_) {}
    return { success: true, message: `Table ${tableNumber} vacated successfully.` };
  }

  async getCustomerOrders(customerId) {
    return orderRepository.findByCustomer(customerId);
  }

  async getOrderById(orderId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      throw error;
    }
    return order;
  }
}

module.exports = new OrderService();
