const { SOCKET_EVENTS } = require('../constants');

class SocketService {
  constructor() {
    this.io = null;
    this.branchVisitors = new Map(); // branchId -> Set of socketIds
  }

  init(io) {
    this.io = io;
    this.io.on('connection', (socket) => {
      let currentBranchId = null;

      // Join a branch room (for customers, cashiers, chefs)
      socket.on(SOCKET_EVENTS.JOIN_BRANCH, (branchId) => {
        if (!branchId) return;
        const bId = branchId.toString();

        if (currentBranchId && currentBranchId !== bId) {
          socket.leave(`branch:${currentBranchId}`);
          this._removeVisitor(currentBranchId, socket.id);
        }

        currentBranchId = bId;
        socket.join(`branch:${bId}`);
        this._addVisitor(bId, socket.id);

        console.log(`[SocketService] Socket ${socket.id} successfully joined room branch:${bId}`);
        this.emitVisitorCount(bId);
      });

      // Leave a branch room
      socket.on(SOCKET_EVENTS.LEAVE_BRANCH, (branchId) => {
        if (!branchId) return;
        const bId = branchId.toString();
        socket.leave(`branch:${bId}`);
        this._removeVisitor(bId, socket.id);
        this.emitVisitorCount(bId);
        if (currentBranchId === bId) currentBranchId = null;
      });

      socket.on('disconnect', () => {
        if (currentBranchId) {
          this._removeVisitor(currentBranchId, socket.id);
          this.emitVisitorCount(currentBranchId);
        }
      });
    });

    console.log('[SocketService] Socket.io event layer initialized successfully.');
  }

  _toId(branchId) {
    if (!branchId) return '';
    return branchId._id ? branchId._id.toString() : branchId.toString();
  }

  _addVisitor(branchId, socketId) {
    const bId = this._toId(branchId);
    if (!this.branchVisitors.has(bId)) {
      this.branchVisitors.set(bId, new Set());
    }
    this.branchVisitors.get(bId).add(socketId);
  }

  _removeVisitor(branchId, socketId) {
    const bId = this._toId(branchId);
    if (this.branchVisitors.has(bId)) {
      const visitors = this.branchVisitors.get(bId);
      visitors.delete(socketId);
      if (visitors.size === 0) {
        this.branchVisitors.delete(bId);
      }
    }
  }

  getVisitorCount(branchId) {
    const bId = this._toId(branchId);
    return this.branchVisitors.has(bId) ? this.branchVisitors.get(bId).size : 0;
  }

  emitVisitorCount(branchId) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    const count = this.getVisitorCount(bId);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.VISITOR_COUNT, {
      branchId: bId,
      activeVisitorsCount: count
    });
  }

  emitOrderCreated(branchId, order) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    console.log(`[SocketService] Emitting ORDER_CREATED to branch:${bId} for Order #${order.orderNumber}`);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.ORDER_CREATED, order);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.KDS_TICKET_ALERT, {
      type: 'NEW_ORDER',
      orderNumber: order.orderNumber,
      orderId: order._id,
      orderType: order.orderType,
      tableNumber: order.tableNumber,
      itemsCount: order.items ? order.items.length : 0,
      order
    });
  }

  emitOrderStatusUpdated(branchId, order) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.ORDER_UPDATED, order);
  }

  emitOrderItemsAppended(branchId, order, appendedItems) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.ORDER_APPENDED, {
      order,
      appendedItems
    });
  }

  emitFaraliToggled(branchId, isFastingFaraliActive) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.FARALI_TOGGLED, {
      branchId: bId,
      isFastingFaraliActive
    });
  }

  emitItemAvailability(branchId, { menuItemId, isAvailable, name }) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    // Broadcast to specific branch and globally
    if (bId) {
      this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.ITEM_AVAILABILITY, {
        menuItemId,
        isAvailable,
        name
      });
    } else {
      this.io.emit(SOCKET_EVENTS.ITEM_AVAILABILITY, {
        menuItemId,
        isAvailable,
        name
      });
    }
  }

  emitMenuItemUpdated(branchId, item) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    if (bId) {
      this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.MENU_ITEM_UPDATED, item);
    } else {
      this.io.emit(SOCKET_EVENTS.MENU_ITEM_UPDATED, item);
    }
  }

  emitPaymentUpdated(branchId, order) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    this.io.to(`branch:${bId}`).emit(SOCKET_EVENTS.PAYMENT_UPDATED, {
      orderId: order._id,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      order
    });
  }

  emitFloorSettingsUpdated(branchId, branch) {
    if (!this.io) return;
    const bIdStr = this._toId(branchId);
    this.io.to(`branch:${bIdStr}`).emit(SOCKET_EVENTS.BRANCH_FLOOR_UPDATED, {
      branchId: bIdStr,
      hasFloors: branch.hasFloors,
      floorCount: branch.floorCount,
      floors: branch.floors,
      totalTables: branch.totalTables
    });
    // Also notify globally for admin dashboards
    this.io.emit(SOCKET_EVENTS.BRANCH_FLOOR_UPDATED, {
      branchId: bIdStr,
      hasFloors: branch.hasFloors,
      floorCount: branch.floorCount,
      floors: branch.floors,
      totalTables: branch.totalTables
    });
  }

  emitTableStatusUpdated(branchId, payload) {
    if (!this.io) return;
    const bId = this._toId(branchId);
    this.io.to(`branch:${bId}`).emit('TABLE_STATUS_UPDATED', {
      branchId: bId,
      ...payload
    });
    this.io.emit('TABLE_STATUS_UPDATED', {
      branchId: bId,
      ...payload
    });
  }
}

module.exports = new SocketService();
