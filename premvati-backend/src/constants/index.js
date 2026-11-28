const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  CASHIER: 'CASHIER',
  CHEF: 'CHEF',
  CUSTOMER: 'CUSTOMER'
});

const ORDER_STATUS = Object.freeze({
  RECEIVED: 'RECEIVED',
  PREPARING: 'PREPARING',
  READY_FOR_PICKUP: 'READY_FOR_PICKUP',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
});

// Enforce unidirectional workflow: Reverting back is strictly forbidden
// Cancellation is ONLY permitted before kitchen preparation starts (from RECEIVED)
const VALID_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.RECEIVED]: [ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PREPARING]: [ORDER_STATUS.READY_FOR_PICKUP],
  [ORDER_STATUS.READY_FOR_PICKUP]: [ORDER_STATUS.COMPLETED],
  [ORDER_STATUS.COMPLETED]: [],
  [ORDER_STATUS.CANCELLED]: []
});

const ORDER_TYPE = Object.freeze({
  DINE_IN: 'DINE_IN',
  TAKEAWAY: 'TAKEAWAY',
  DELIVERY: 'DELIVERY'
});

const MEAL_SLOTS = Object.freeze({
  BREAKFAST: 'BREAKFAST',
  LUNCH: 'LUNCH',
  SNACKS: 'SNACKS',
  DINNER: 'DINNER',
  ALL_DAY: 'ALL_DAY'
});

// Default configured hours in 24-hr format (HH:mm)
const DEFAULT_MEAL_SLOT_HOURS = Object.freeze({
  [MEAL_SLOTS.BREAKFAST]: { start: '07:00', end: '11:00', label: 'Breakfast' },
  [MEAL_SLOTS.LUNCH]: { start: '11:30', end: '15:30', label: 'Lunch' },
  [MEAL_SLOTS.SNACKS]: { start: '16:00', end: '18:30', label: 'Snacks' },
  [MEAL_SLOTS.DINNER]: { start: '19:00', end: '22:30', label: 'Dinner' },
  [MEAL_SLOTS.ALL_DAY]: { start: '00:00', end: '23:59', label: 'All Day' }
});

const PAYMENT_STATUS = Object.freeze({
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED'
});

const PAYMENT_METHOD = Object.freeze({
  CASH: 'CASH',
  UPI: 'UPI',
  CARD: 'CARD',
  WALLET: 'WALLET',
  RAZORPAY: 'RAZORPAY'
});

const TABLE_BOOKING_STATUS = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED'
});

const SOCKET_EVENTS = Object.freeze({
  JOIN_BRANCH: 'join_branch',
  LEAVE_BRANCH: 'leave_branch',
  VISITOR_COUNT: 'visitor_count',
  ORDER_CREATED: 'order_created',
  ORDER_UPDATED: 'order_updated',
  ORDER_APPENDED: 'order_appended',
  FARALI_TOGGLED: 'farali_toggled',
  ITEM_AVAILABILITY: 'item_availability',
  KDS_TICKET_ALERT: 'kds_ticket_alert',
  PAYMENT_UPDATED: 'payment_updated',
  BRANCH_FLOOR_UPDATED: 'branch_floor_updated',
  MENU_ITEM_UPDATED: 'menu_item_updated'
});

module.exports = {
  ROLES,
  ORDER_STATUS,
  VALID_STATUS_TRANSITIONS,
  ORDER_TYPE,
  MEAL_SLOTS,
  DEFAULT_MEAL_SLOT_HOURS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  TABLE_BOOKING_STATUS,
  SOCKET_EVENTS
};
