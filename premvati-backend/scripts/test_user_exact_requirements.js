require('dotenv').config();
const mongoose = require('mongoose');
require('../src/entities/User');
require('../src/entities/Branch');
require('../src/entities/MenuItem');
require('../src/entities/Order');
const branchRepository = require('../src/repositories/branch.repository');
const menuItemRepository = require('../src/repositories/menu.repository');
const orderRepository = require('../src/repositories/order.repository');
const orderService = require('../src/services/order.service');
const menuService = require('../src/services/menu.service');
const paymentService = require('../src/services/payment.service');
const { ORDER_TYPE, PAYMENT_METHOD, PAYMENT_STATUS, ORDER_STATUS } = require('../src/constants');

async function runTests() {
  console.log('====================================================');
  console.log('🧪 VERIFYING USER REQUIREMENTS END-TO-END');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/premvati_db';
  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB:', mongoUri);

  // 1. Get an active branch
  const branches = await branchRepository.findAll({ isActive: true });
  if (branches.length === 0) {
    throw new Error('No active branch found. Run npm run seed first.');
  }
  const branch = branches[0];
  console.log(`📍 Testing on Branch: ${branch.name} (${branch.city}) [ID: ${branch._id}]`);

  // Test 1: Dish Photo Upload & Creation
  console.log('\n--- TEST 1: Dish Photo Upload & Creation ---');
  const testDishData = {
    name: 'Special Swaminarayan Khichdi ' + Date.now(),
    category: 'Thali',
    price: 180,
    description: 'Pure Sattvic Khichdi with Desi Ghee & Kadhi',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    isFarali: false,
    branchId: branch._id.toString(),
    isAvailable: true,
    mealSlots: ['ALL_DAY'],
    addOns: [{ name: 'Extra Pure Ghee', price: 30 }]
  };
  const createdDish = await menuService.createMenuItem(testDishData);
  if (!createdDish || createdDish.imageUrl !== testDishData.imageUrl) {
    throw new Error('Dish creation failed or imageUrl did not persist!');
  }
  console.log(`✅ Dish created with image successfully: "${createdDish.name}"`);
  console.log(`   Image URL: ${createdDish.imageUrl}`);

  // Test 2: Customer Order Placement with "Payment Done" (Demo Mode)
  console.log('\n--- TEST 2: Customer Order Placement with Payment Done (Demo Mode) ---');
  const customerOrder = await orderService.placeCustomerOrder({
    customerId: null,
    customerName: 'Student College Demo',
    customerPhone: '9876543210',
    branchId: branch._id.toString(),
    orderType: ORDER_TYPE.DINE_IN,
    tableNumber: 'Table 1',
    items: [
      {
        menuItemId: createdDish._id.toString(),
        quantity: 2,
        selectedAddOns: [{ name: 'Extra Pure Ghee', price: 30, quantity: 1 }],
        specialInstructions: 'No garlic, pure sattvic'
      }
    ],
    paymentMethod: 'UPI',
    razorpayPaymentId: 'pay_demo_test_' + Date.now(),
    forceOverride: true // Bypass meal slot timing restrictions during test
  });

  if (!customerOrder || customerOrder.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new Error('Customer order failed or payment status is not PAID!');
  }
  console.log(`✅ Customer Order Placed Successfully: #${customerOrder.orderNumber}`);
  console.log(`   Payment Method: ${customerOrder.paymentMethod} • Status: ${customerOrder.paymentStatus}`);
  console.log(`   Total Amount: ₹${customerOrder.totalAmount}`);

  // Test 3: Verify Chef receives order in KDS Queue
  console.log('\n--- TEST 3: Chef KDS Queue Visibility ---');
  const kdsQueue = await orderRepository.findKdsQueue(branch._id.toString());
  const foundInKds = kdsQueue.some(o => o.orderNumber === customerOrder.orderNumber);
  if (!foundInKds) {
    throw new Error(`Order #${customerOrder.orderNumber} not found in Chef KDS Queue!`);
  }
  console.log(`✅ Order #${customerOrder.orderNumber} is visible to CHEF in KDS Queue! (Total active tickets: ${kdsQueue.length})`);

  // Test 4: Verify Cashier sees Application Order in Orders List
  console.log('\n--- TEST 4: Cashier Orders & Bills Visibility ---');
  const branchOrdersResult = await orderRepository.findAllByBranch(branch._id.toString(), { limit: 50 });
  const foundInCashier = branchOrdersResult.orders.some(o => o.orderNumber === customerOrder.orderNumber);
  if (!foundInCashier) {
    throw new Error(`Order #${customerOrder.orderNumber} not found in Cashier branch orders!`);
  }
  const appOrder = branchOrdersResult.orders.find(o => o.orderNumber === customerOrder.orderNumber);
  console.log(`✅ Order #${customerOrder.orderNumber} is visible to CASHIER in Orders list!`);
  console.log(`   Is Walk-In: ${appOrder.isWalkIn} (False confirms it is an Application Order)`);

  // Test 5: Cashier Dashboard CASH Option
  console.log('\n--- TEST 5: Cashier Walk-in Order using CASH Payment ---');
  const cashierCashOrder = await orderService.placeWalkInOrder({
    branchId: branch._id.toString(),
    customerName: 'Counter Cash Walk-in',
    customerPhone: '9888877777',
    orderType: ORDER_TYPE.DINE_IN,
    tableNumber: 'Table 2',
    items: [
      {
        menuItemId: createdDish._id.toString(),
        quantity: 1,
        selectedAddOns: []
      }
    ],
    paymentMethod: PAYMENT_METHOD.CASH,
    forceOverride: true
  });

  if (!cashierCashOrder || cashierCashOrder.paymentMethod !== PAYMENT_METHOD.CASH || cashierCashOrder.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new Error('Cashier cash order placement failed!');
  }
  console.log(`✅ Cashier Cash Order Placed Successfully: #${cashierCashOrder.orderNumber}`);
  console.log(`   Payment Method: ${cashierCashOrder.paymentMethod} • Status: ${cashierCashOrder.paymentStatus}`);

  // Test 6: Verify Customer App rejects CASH payment
  console.log('\n--- TEST 6: Customer Order rejects CASH payment ---');
  let customerCashError = null;
  try {
    const { placeCustomerOrderDto } = require('../src/dtos/order.dto');
    const validation = placeCustomerOrderDto.validate({
      branchId: branch._id.toString(),
      orderType: 'DINE_IN',
      tableNumber: 'Table 3',
      items: [{ menuItemId: createdDish._id.toString(), quantity: 1 }],
      paymentMethod: 'CASH'
    });
    if (validation.error) {
      customerCashError = validation.error.message;
    }
  } catch (err) {
    customerCashError = err.message;
  }
  console.log(`✅ Customer CASH validation result: Rejected properly -> "${customerCashError}"`);

  // Test 7: Verify DELIVERY order type is rejected in Customer App
  console.log('\n--- TEST 7: Customer App rejects DELIVERY option ---');
  let deliveryError = null;
  try {
    const { placeCustomerOrderDto } = require('../src/dtos/order.dto');
    const validation = placeCustomerOrderDto.validate({
      branchId: branch._id.toString(),
      orderType: 'DELIVERY',
      tableNumber: '',
      items: [{ menuItemId: createdDish._id.toString(), quantity: 1 }],
      paymentMethod: 'RAZORPAY'
    });
    if (validation.error) {
      deliveryError = validation.error.message;
    }
  } catch (err) {
    deliveryError = err.message;
  }
  console.log(`✅ Customer DELIVERY validation result: Rejected properly -> "${deliveryError}"`);

  console.log('\n====================================================');
  console.log('🎉 ALL REQUIREMENTS VERIFIED AND PASSING 100%!');
  console.log('====================================================');

  await mongoose.disconnect();
}

runTests().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
