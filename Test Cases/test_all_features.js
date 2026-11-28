const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('======================================================');
  console.log('🧪 RUNNING COMPREHENSIVE VERIFICATION SUITE');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // -----------------------------------------------------------------
    // 1. Super Admin Login & User Moderation Check
    // -----------------------------------------------------------------
    console.log('\n--- 1. Testing Super Admin User Moderation (Chef, Cashier, Customer) ---');
    const adminLoginRes = await axios.post(`${API_BASE}/auth/staff-login`, {
      email: 'admin@premvati.com',
      password: 'Admin@123'
    });
    assert(adminLoginRes.status === 200 && adminLoginRes.data.token, 'Super admin login successful');
    const adminToken = adminLoginRes.data.token;

    // Get list of all users from moderation endpoint with limit 100
    const usersRes = await axios.get(`${API_BASE}/auth/users?limit=100`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(usersRes.status === 200 && Array.isArray(usersRes.data.users), 'User Moderation endpoint returns user list');
    
    // Also test role filter parameter (?role=CHEF, ?role=CASHIER, ?role=CUSTOMER, ?role=SUPER_ADMIN)
    const chefFilterRes = await axios.get(`${API_BASE}/auth/users?role=CHEF`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const cashierFilterRes = await axios.get(`${API_BASE}/auth/users?role=CASHIER`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const customerFilterRes = await axios.get(`${API_BASE}/auth/users?role=CUSTOMER`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const superAdminFilterRes = await axios.get(`${API_BASE}/auth/users?role=SUPER_ADMIN`, { headers: { Authorization: `Bearer ${adminToken}` } });

    assert(chefFilterRes.data.users.length > 0 && chefFilterRes.data.users.every(u => u.role === 'CHEF'), 'User Moderation lists Chef users correctly');
    assert(cashierFilterRes.data.users.length > 0 && cashierFilterRes.data.users.every(u => u.role === 'CASHIER'), 'User Moderation lists Cashier users correctly');
    assert(customerFilterRes.data.users.length > 0 && customerFilterRes.data.users.every(u => u.role === 'CUSTOMER'), 'User Moderation lists Customer users correctly');
    assert(superAdminFilterRes.data.users.length > 0 && superAdminFilterRes.data.users.every(u => u.role === 'SUPER_ADMIN'), 'User Moderation lists Super Admin users correctly');
    console.log(`ℹ️ User Directory verified: Chefs: ${chefFilterRes.data.total}, Cashiers: ${cashierFilterRes.data.total}, Customers: ${customerFilterRes.data.total}, Admins: ${superAdminFilterRes.data.total}`);

    // -----------------------------------------------------------------
    // 2. Customer Mobile Registration & Duplicate Rejection & OTP
    // -----------------------------------------------------------------
    console.log('\n--- 2. Testing Customer Mobile Registration & Duplicate Prevention ---');
    const uniqueEmail = `testuser_${Date.now()}@example.com`;
    const uniquePhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
    const regPassword = 'Customer@123';

    // First Registration
    const regRes1 = await axios.post(`${API_BASE}/auth/customer-register`, {
      name: 'Test Mobile Customer',
      email: uniqueEmail,
      phone: uniquePhone,
      password: regPassword
    });
    assert(regRes1.status === 201, 'First registration succeeded (OTP sent)');
    assert(regRes1.data.requiresOtp === true, 'Registration requires email OTP verification');
    const otpCode = regRes1.data.devDemoOtp || '123456';
    assert(otpCode && otpCode.length === 6, '6-digit OTP code generated');

    // Complete verification using the OTP via verify-otp endpoint
    const verifyRes = await axios.post(`${API_BASE}/auth/verify-otp`, {
      email: uniqueEmail,
      otp: otpCode
    });
    assert(verifyRes.status === 200 && verifyRes.data.token, 'Email OTP verification succeeded');

    // Attempt to register AGAIN with the EXACT SAME EMAIL
    console.log(`ℹ️ Attempting duplicate registration with email: ${uniqueEmail}`);
    let duplicateRejected = false;
    let duplicateStatus = 0;
    let duplicateMessage = '';
    try {
      await axios.post(`${API_BASE}/auth/customer-register`, {
        name: 'Another Name',
        email: uniqueEmail,
        phone: '9876543211',
        password: 'Password@999'
      });
    } catch (err) {
      if (err.response) {
        duplicateRejected = true;
        duplicateStatus = err.response.status;
        duplicateMessage = err.response.data.message || err.response.data.error;
      }
    }
    assert(duplicateRejected && duplicateStatus === 409, `Duplicate registration rejected with HTTP 409 (Got ${duplicateStatus}: "${duplicateMessage}")`);

    // Customer can log in directly without registering every time
    const custLoginRes = await axios.post(`${API_BASE}/auth/customer-login`, {
      identifier: uniqueEmail,
      password: regPassword
    });
    assert(custLoginRes.status === 200 && custLoginRes.data.token, 'Customer can sign in directly (every time registration is NOT required)');

    // -----------------------------------------------------------------
    // 3. Cashier Order Cancellation & Kitchen In-Progress Rules
    // -----------------------------------------------------------------
    console.log('\n--- 3. Testing Cashier Cancellation Rules ---');
    
    // Cashier login
    const cashierLoginRes = await axios.post(`${API_BASE}/auth/staff-login`, {
      email: 'cashier.sg@premvati.com',
      password: 'Cashier@123'
    });
    assert(cashierLoginRes.status === 200 && cashierLoginRes.data.token, 'Cashier login successful');
    const cashierToken = cashierLoginRes.data.token;
    const userObj = cashierLoginRes.data.user;
    const branchId = userObj.branch?._id || userObj.branch || userObj.branchId;

    // Get dishes for this branch (pass all=true to get items even outside business hours)
    const menuRes = await axios.get(`${API_BASE}/menu/branch/${branchId}?all=true`);
    const menuItems = menuRes.data.items || menuRes.data.menu || menuRes.data;
    const sampleDish = Array.isArray(menuItems) && menuItems.length > 0 ? menuItems[0] : { _id: '6ad712ac9cbce9692525c661', name: 'Khichdi', price: 120 };

    const sampleDishId = sampleDish._id || sampleDish.id;
    const tableA = 'T' + Math.floor(100 + Math.random() * 800);
    const tableB = 'T' + Math.floor(100 + Math.random() * 800);

    const orderPayload1 = {
      branchId: branchId.toString(),
      items: [
        {
          menuItemId: sampleDishId.toString(),
          quantity: 2
        }
      ],
      orderType: 'DINE_IN',
      tableNumber: tableA,
      paymentMethod: 'UPI',
      forceOverride: true
    };

    const placeOrderRes1 = await axios.post(`${API_BASE}/orders/customer`, orderPayload1, {
      headers: { Authorization: `Bearer ${custLoginRes.data.token}` }
    });
    assert(placeOrderRes1.status === 201, 'Order created from mobile application');
    const order1 = placeOrderRes1.data.order || placeOrderRes1.data.data;
    const order1Id = order1._id;
    const order1Number = order1.orderNumber;
    console.log(`ℹ️ Placed Mobile Order #${order1Number} on Table ${order1.tableNumber}, status: ${order1.status}`);

    // Cashier cancels order at the counter upon customer request (while status is RECEIVED)
    console.log(`ℹ️ Cashier cancelling Order #${order1Number} while in RECEIVED state...`);
    const cancelRes = await axios.patch(
      `${API_BASE}/orders/${order1Id}/status`,
      {
        status: 'CANCELLED',
        cancellationReason: 'Customer requested manual cancellation at counter window'
      },
      { headers: { Authorization: `Bearer ${cashierToken}` } }
    );
    const cancelledOrder = cancelRes.data.order || cancelRes.data.data;
    assert(cancelRes.status === 200, 'Cashier successfully cancelled order before preparation started');
    assert(cancelledOrder.status === 'CANCELLED', 'Order status is now CANCELLED');
    assert(cancelledOrder.tableVacated === true, 'Table vacated successfully upon cancellation');

    // Scenario B: Order moves to PREPARING, then attempt to cancel
    const orderPayload2 = {
      branchId: branchId.toString(),
      items: [
        {
          menuItemId: sampleDishId.toString(),
          quantity: 1
        }
      ],
      orderType: 'DINE_IN',
      tableNumber: tableB,
      paymentMethod: 'UPI',
      forceOverride: true
    };

    const placeOrderRes2 = await axios.post(`${API_BASE}/orders/customer`, orderPayload2, {
      headers: { Authorization: `Bearer ${custLoginRes.data.token}` }
    });
    const order2 = placeOrderRes2.data.order || placeOrderRes2.data.data;
    const order2Id = order2._id;
    const order2Number = order2.orderNumber;
    console.log(`ℹ️ Placed Order #${order2Number}, moving to PREPARING...`);

    // Chef starts preparing
    const chefLoginRes = await axios.post(`${API_BASE}/auth/staff-login`, {
      email: 'chef.sg@premvati.com',
      password: 'Chef@123'
    });
    const chefToken = chefLoginRes.data.token;

    await axios.patch(
      `${API_BASE}/orders/${order2Id}/status`,
      { status: 'PREPARING' },
      { headers: { Authorization: `Bearer ${chefToken}` } }
    );
    console.log(`ℹ️ Order #${order2Number} is now PREPARING in kitchen.`);

    // Cashier attempts to cancel order that is PREPARING
    console.log(`ℹ️ Cashier attempting to cancel Order #${order2Number} while kitchen is PREPARING...`);
    let cancelPreparingRejected = false;
    let cancelPreparingStatus = 0;
    let cancelPreparingMessage = '';
    try {
      await axios.patch(
        `${API_BASE}/orders/${order2Id}/status`,
        {
          status: 'CANCELLED',
          cancellationReason: 'Late customer request'
        },
        { headers: { Authorization: `Bearer ${cashierToken}` } }
      );
    } catch (err) {
      if (err.response) {
        cancelPreparingRejected = true;
        cancelPreparingStatus = err.response.status;
        cancelPreparingMessage = err.response.data.message || err.response.data.error;
      }
    }

    assert(
      cancelPreparingRejected && cancelPreparingStatus === 400,
      `Cancellation rejected with HTTP 400 when order is PREPARING (Got ${cancelPreparingStatus}: "${cancelPreparingMessage}")`
    );

    // Scenario C: Customer attempts to cancel order directly
    console.log(`ℹ️ Customer attempting to cancel order directly...`);
    let custCancelRejected = false;
    let custCancelStatus = 0;
    let custCancelMsg = '';
    try {
      await axios.patch(
        `${API_BASE}/orders/${order2Id}/status`,
        { status: 'CANCELLED' },
        { headers: { Authorization: `Bearer ${custLoginRes.data.token}` } }
      );
    } catch (err) {
      if (err.response) {
        custCancelRejected = true;
        custCancelStatus = err.response.status;
        custCancelMsg = err.response.data.message || err.response.data.error;
      }
    }
    assert(
      custCancelRejected && custCancelStatus === 403,
      `Customer cannot cancel order directly (Got HTTP ${custCancelStatus}: "${custCancelMsg}")`
    );

  } catch (err) {
    console.error('Unexpected error during test execution:', err.response?.data || err.message);
    failed++;
  }

  console.log('\n======================================================');
  console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
