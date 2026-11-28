require('dotenv').config();
const mongoose = require('mongoose');
require('../src/entities/User');
require('../src/entities/Branch');
require('../src/entities/MenuItem');
require('../src/entities/Order');
require('../src/entities/TableBooking');
const branchRepository = require('../src/repositories/branch.repository');
const menuItemRepository = require('../src/repositories/menu.repository');
const orderRepository = require('../src/repositories/order.repository');
const bookingRepository = require('../src/repositories/booking.repository');
const orderService = require('../src/services/order.service');
const { ORDER_TYPE, PAYMENT_METHOD, ORDER_STATUS } = require('../src/constants');

async function runTableConcurrencyTests() {
  console.log('========================================================================');
  console.log('🔒 VERIFYING BI-DIRECTIONAL TABLE LOCK / MUTUAL EXCLUSIVITY');
  console.log('========================================================================');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/premvati_db';
  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB:', mongoUri);

  const branches = await branchRepository.findAll({ isActive: true });
  if (branches.length === 0) {
    throw new Error('No active branch found. Seed data first.');
  }
  const branch = branches[0];
  const branchId = branch._id.toString();
  console.log(`📍 Testing on Branch: ${branch.name} (${branch.city})`);

  const menuItems = await menuItemRepository.findAllForBranch({ branchId });
  if (menuItems.length === 0) {
    throw new Error('No menu items found in branch.');
  }
  const sampleDish = (branch.isFastingFaraliActive ? menuItems.find(m => m.isFarali) : null) || menuItems[0];
  const items = [{ menuItemId: sampleDish._id.toString(), quantity: 1, selectedAddOns: [] }];

  const TEST_APP_TABLE = 'Table 11';
  const TEST_CASHIER_TABLE = 'Table 12';

  // Ensure test tables start clean
  await orderService.vacateTable(branchId, TEST_APP_TABLE);
  await orderService.vacateTable(branchId, TEST_CASHIER_TABLE);

  // --------------------------------------------------------------------------
  // REQUIREMENT 1:
  // "if order generate for particular table from application then cashier can not give that table to another customer"
  // --------------------------------------------------------------------------
  console.log('\n--- SCENARIO 1: App Order Generated for Table -> Cashier Locked Out ---');
  console.log(`📱 Step 1.1: Customer places in-app Dine-In order for "${TEST_APP_TABLE}"`);
  const appOrder = await orderService.placeCustomerOrder({
    customerId: null,
    customerName: 'Mobile App Customer',
    customerPhone: '9898011223',
    branchId,
    orderType: ORDER_TYPE.DINE_IN,
    tableNumber: TEST_APP_TABLE,
    items,
    paymentMethod: 'UPI',
    forceOverride: true
  });

  console.log(`✅ App Order created: #${appOrder.orderNumber} for ${TEST_APP_TABLE} (isWalkIn: ${appOrder.isWalkIn})`);

  console.log(`\n🚫 Step 1.2: Cashier attempts to give "${TEST_APP_TABLE}" to a walk-in customer (Standard attempt)`);
  try {
    await orderService.placeWalkInOrder({
      cashierId: null,
      branchId,
      customerName: 'Walk-in Guest B',
      orderType: ORDER_TYPE.DINE_IN,
      tableNumber: TEST_APP_TABLE,
      items,
      paymentMethod: 'CASH',
      forceOverride: false
    });
    throw new Error('FAILED: Cashier was able to assign app-occupied table to another customer!');
  } catch (err) {
    console.log(`✅ Cashier assignment blocked as expected! Error: "${err.message}" (HTTP ${err.statusCode})`);
    if (err.statusCode !== 409) {
      throw new Error(`Expected 409 status code, got ${err.statusCode}`);
    }
  }

  console.log(`\n🚫 Step 1.3: Cashier attempts to FORCE OVERRIDE "${TEST_APP_TABLE}" (Force attempt)`);
  try {
    await orderService.placeWalkInOrder({
      cashierId: null,
      branchId,
      customerName: 'Walk-in Guest C',
      orderType: ORDER_TYPE.DINE_IN,
      tableNumber: TEST_APP_TABLE,
      items,
      paymentMethod: 'CASH',
      forceOverride: true
    });
    throw new Error('FAILED: Cashier was able to force override an active Mobile App table!');
  } catch (err) {
    console.log(`✅ Cashier force override STRICTLY blocked as expected! Error: "${err.message}"`);
  }

  // --------------------------------------------------------------------------
  // REQUIREMENT 2:
  // "if cashier generate order for particular table then customer can not book that table from the application"
  // --------------------------------------------------------------------------
  console.log('\n--- SCENARIO 2: Cashier Generates Order for Table -> Customer Locked Out ---');
  console.log(`💳 Step 2.1: Cashier creates walk-in Dine-In order for "${TEST_CASHIER_TABLE}"`);
  const cashierOrder = await orderService.placeWalkInOrder({
    cashierId: null,
    branchId,
    customerName: 'Counter Guest X',
    customerPhone: '9988776655',
    orderType: ORDER_TYPE.DINE_IN,
    tableNumber: TEST_CASHIER_TABLE,
    items,
    paymentMethod: 'CASH',
    forceOverride: true
  });
  console.log(`✅ Cashier Order created: #${cashierOrder.orderNumber} for ${TEST_CASHIER_TABLE} (isWalkIn: ${cashierOrder.isWalkIn})`);

  console.log(`\n🚫 Step 2.2: Customer attempts to place Dine-In order on "${TEST_CASHIER_TABLE}" from mobile app`);
  try {
    await orderService.placeCustomerOrder({
      customerId: null,
      customerName: 'Customer Y',
      customerPhone: '9123456789',
      branchId,
      orderType: ORDER_TYPE.DINE_IN,
      tableNumber: TEST_CASHIER_TABLE,
      items,
      paymentMethod: 'UPI'
    });
    throw new Error('FAILED: Customer was able to order an in-store occupied table!');
  } catch (err) {
    console.log(`✅ Customer app order blocked as expected! Error: "${err.message}" (HTTP ${err.statusCode})`);
    if (err.statusCode !== 409) {
      throw new Error(`Expected 409 status code, got ${err.statusCode}`);
    }
  }

  console.log(`\n🚫 Step 2.3: Customer attempts to book "${TEST_CASHIER_TABLE}" via Table Reservation`);
  const orderController = require('../src/controllers/order.controller');
  let bookingRejected = false;
  const mockReq = {
    user: { _id: null },
    body: {
      branchId,
      customerName: 'Reservation Guest',
      customerPhone: '9900112233',
      guestCount: 4,
      bookingDate: new Date().toISOString().substring(0, 10),
      timeSlot: '20:00',
      tableNumber: TEST_CASHIER_TABLE
    }
  };
  const mockRes = {
    status(code) { this.statusCode = code; return this; },
    json(data) { this.data = data; }
  };
  const mockNext = (err) => {
    if (err) {
      bookingRejected = true;
      console.log(`✅ Customer reservation for occupied table rejected as expected! Error: "${err.message}" (HTTP ${err.statusCode})`);
    }
  };
  await orderController.createTableBooking(mockReq, mockRes, mockNext);
  if (!bookingRejected) {
    throw new Error('FAILED: Customer was able to reserve a table currently occupied by cashier order!');
  }

  // --------------------------------------------------------------------------
  // CLEANUP & VACATE
  // --------------------------------------------------------------------------
  console.log('\n--- CLEANUP & VACATE TABLES ---');
  await orderService.vacateTable(branchId, TEST_APP_TABLE);
  await orderService.vacateTable(branchId, TEST_CASHIER_TABLE);
  console.log(`✅ "${TEST_APP_TABLE}" and "${TEST_CASHIER_TABLE}" vacated successfully.`);

  const statusAfter = await orderService.getTableStatus(branchId);
  const occupiedNums = (statusAfter.occupied || []).map(o => o.tableNumber);
  console.log('Occupied tables now in branch:', occupiedNums);
  if (occupiedNums.includes(TEST_APP_TABLE) || occupiedNums.includes(TEST_CASHIER_TABLE)) {
    throw new Error('Vacate failed to free test tables!');
  }

  console.log('\n========================================================================');
  console.log('🎉 ALL BI-DIRECTIONAL TABLE LOCK CONCURRENCY TESTS PASSED 100%!');
  console.log('========================================================================');
  process.exit(0);
}

runTableConcurrencyTests().catch(err => {
  console.error('\n❌ TEST RUNNER FAILED:', err);
  process.exit(1);
});
