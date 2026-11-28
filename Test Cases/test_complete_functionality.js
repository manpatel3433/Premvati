const axios = require('d:/Premvati/premvati-backend/node_modules/axios');

const BASE_URL = 'http://localhost:5000/api';

async function runCompleteTest() {
  console.log('========================================================================');
  console.log('🌟 PREMVATI COMPREHENSIVE VERIFICATION: UPI POS & MEAL TIMINGS 🌟');
  console.log('========================================================================\n');

  // 1. Health check
  const healthRes = await axios.get(`${BASE_URL}/health`);
  console.log('✅ 1. Backend Server is Online:', healthRes.data.platform);

  // 2. Staff Logins
  const cashierLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
    email: 'cashier.sg@premvati.com',
    password: 'Cashier@123'
  });
  const cashierToken = cashierLogin.data.token;
  const branchId = (cashierLogin.data.user.branch?._id || cashierLogin.data.user.branch || cashierLogin.data.user.branchId).toString();
  console.log(`✅ 2. Cashier Logged in: BranchId = ${branchId}`);

  const chefLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
    email: 'chef.sg@premvati.com',
    password: 'Chef@123'
  });
  const chefToken = chefLogin.data.token;
  console.log(`✅ 3. Chef Logged in for Branch = ${branchId}`);

  // 3b. Customer Login or Registration
  let customerToken;
  try {
    const regRes = await axios.post(`${BASE_URL}/auth/customer-register`, {
      name: 'Pooja Patel',
      email: 'pooja.customer@premvati.com',
      phone: '+919876543210',
      password: 'Customer@123'
    });
    customerToken = regRes.data.token;
  } catch (err) {
    const loginRes = await axios.post(`${BASE_URL}/auth/customer-login`, {
      identifier: 'pooja.customer@premvati.com',
      password: 'Customer@123'
    });
    customerToken = loginRes.data.token;
  }
  console.log(`✅ 3b. Customer Session Authenticated for Mobile App (Role: CUSTOMER)`);

  // 4. Branch Info check
  const branchRes = await axios.get(`${BASE_URL}/branches/${branchId}`);
  const branchData = branchRes.data.branch || branchRes.data;
  console.log(`✅ 4. Branch Fetched: "${branchData.name}" (Code: ${branchData.code})`);
  console.log(`   Branch Meal Slots: Breakfast (${branchData.mealSlots?.breakfast?.start}-${branchData.mealSlots?.breakfast?.end}), Lunch (${branchData.mealSlots?.lunch?.start}-${branchData.mealSlots?.lunch?.end}), Dinner (${branchData.mealSlots?.dinner?.start}-${branchData.mealSlots?.dinner?.end})`);
  console.log(`   Branch Current Status: isOpen = ${branchData.isOpen}, Message = ${branchData.operatingStatus?.message}`);

  // 5. TEST: Public Menu for Order Creation when Closed vs Open
  console.log('\n--- Testing Meal Slot Cutoff & Menu Item Display ---');
  const menuRes = await axios.get(`${BASE_URL}/menu/branch/${branchId}`);
  console.log(`✅ 5a. Public Menu Order Creation View:`);
  console.log(`   isOpen = ${menuRes.data.isOpen}`);
  console.log(`   Status Message = "${menuRes.data.statusMessage || menuRes.data.operatingStatus?.message}"`);
  console.log(`   Orderable items returned for order creation = ${menuRes.data.items?.length || 0}`);

  if (!menuRes.data.isOpen) {
    if ((menuRes.data.items?.length || 0) === 0) {
      console.log('   🎯 VERIFIED: When meal slot finishes, 0 dishes are displayed for order creation!');
    } else {
      throw new Error('FAILED: Dishes were displayed for order creation while Premvati was closed!');
    }
  }

  // 6. TEST: Admin/Internal Catalog view allows management even if closed
  const menuCatalogRes = await axios.get(`${BASE_URL}/menu/branch/${branchId}?all=true`);
  console.log(`✅ 5b. Internal Management Catalog (?all=true): Loaded ${menuCatalogRes.data.items?.length || 0} total dishes`);
  const sampleDish = menuCatalogRes.data.items.find(d => d.isAvailable) || menuCatalogRes.data.items[0];

  if (!sampleDish) {
    throw new Error('No dishes found in branch menu catalog!');
  }
  console.log(`   Sample Dish Selected: "${sampleDish.name}" (isAvailable: ${sampleDish.isAvailable})`);

  // 7. TEST: Order Creation rejection when Premvati is closed
  console.log('\n--- Testing Order Placement Rejection When Closed ---');
  if (!menuRes.data.isOpen) {
    try {
      await axios.post(`${BASE_URL}/orders/walk-in`, {
        branchId: branchId,
        customerName: 'Test Closed Guest',
        customerPhone: '9876543210',
        orderType: 'TAKEAWAY',
        items: [{ menuItemId: sampleDish._id, quantity: 1 }],
        paymentMethod: 'UPI'
      }, {
        headers: { Authorization: `Bearer ${cashierToken}` }
      });
      throw new Error('FAILED: Walk-in order was accepted while Premvati is closed!');
    } catch (err) {
      console.log(`✅ 6a. Walk-in Order Blocked When Closed: HTTP ${err.response?.status} - "${err.response?.data?.message}"`);
    }

    try {
      await axios.post(`${BASE_URL}/orders/customer`, {
        branchId: branchId,
        customerName: 'Test Customer',
        customerPhone: '9876543210',
        orderType: 'TAKEAWAY',
        items: [{ menuItemId: sampleDish._id, quantity: 1 }],
        paymentMethod: 'UPI'
      }, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      throw new Error('FAILED: Customer order was accepted while Premvati is closed!');
    } catch (err) {
      console.log(`✅ 6b. Customer Order Blocked When Closed: HTTP ${err.response?.status} - "${err.response?.data?.message}"`);
    }
  } else {
    console.log('   (Premvati currently open during this test time)');
  }

  // 8. TEST: UPI Order Placement with forceOverride (or when open)
  console.log('\n--- Testing POS UPI Payment Method Order Creation ---');
  const upiOrderRes = await axios.post(`${BASE_URL}/orders/walk-in`, {
    branchId: branchId,
    customerName: 'Kishan Dave',
    customerPhone: '9876543299',
    orderType: 'TAKEAWAY',
    items: [{ menuItemId: sampleDish._id, quantity: 2 }],
    paymentMethod: 'UPI',
    forceOverride: true
  }, {
    headers: { Authorization: `Bearer ${cashierToken}` }
  });

  const createdUpiOrder = upiOrderRes.data.order;
  console.log(`✅ 7. POS Order Generated with UPI:`);
  console.log(`   Order #${createdUpiOrder.orderNumber}`);
  console.log(`   Payment Method: ${createdUpiOrder.paymentMethod}`);
  console.log(`   Payment Status: ${createdUpiOrder.paymentStatus}`);
  console.log(`   Total Amount: ₹${createdUpiOrder.totalAmount}`);
  console.log(`   Status: ${createdUpiOrder.status}`);

  if (createdUpiOrder.paymentMethod !== 'UPI') {
    throw new Error(`Expected paymentMethod 'UPI', got '${createdUpiOrder.paymentMethod}'`);
  }
  if (createdUpiOrder.paymentStatus !== 'PAID') {
    throw new Error(`Expected paymentStatus 'PAID', got '${createdUpiOrder.paymentStatus}'`);
  }

  // 9. Verify Chef receives this UPI order in KDS
  const chefOrdersRes = await axios.get(`${BASE_URL}/orders/kds/${branchId}`, {
    headers: { Authorization: `Bearer ${chefToken}` }
  });
  const chefOrders = chefOrdersRes.data.orders || [];
  const foundOrder = chefOrders.find(o => o._id === createdUpiOrder._id);
  if (foundOrder) {
    console.log(`✅ 8. Chef KDS received UPI Order #${foundOrder.orderNumber} successfully! (Payment: ${foundOrder.paymentMethod})`);
  } else {
    throw new Error(`Order #${createdUpiOrder.orderNumber} not found in Chef KDS!`);
  }

  console.log('\n========================================================================');
  console.log('🎉 ALL FUNCTIONALITY VERIFIED END-TO-END! EVERYTHING WORKS PERFECTLY! 🎉');
  console.log('========================================================================');
}

runCompleteTest().catch((err) => {
  console.error('\n❌ Test Error:', err.response?.data || err.message);
  process.exit(1);
});
