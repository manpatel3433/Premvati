const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path.startsWith('http') ? path : `${BASE_URL}${path}`);
    const reqOptions = {
      method: options.method || 'GET',
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🚀 PREMVATI MULTI-BRANCH FULL REQUIREMENT TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // 1. Super Admin Login
  console.log('--- 1. Super Admin Authentication ---');
  const adminLoginRes = await request('/auth/staff-login', {
    method: 'POST',
    body: { email: 'admin@premvati.com', password: 'Admin@123' }
  });
  assert(adminLoginRes.status === 200 && adminLoginRes.body.token, 'Super Admin logs in successfully');
  const adminToken = adminLoginRes.body.token;

  // 2. Fetch Staff List
  console.log('\n--- 2. Staff Management by Super Admin ---');
  const usersRes = await request('/auth/users?role=CASHIER', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const cashiers = usersRes.body.users || usersRes.body;
  assert(usersRes.status === 200 && Array.isArray(cashiers), 'Super Admin lists cashier accounts');
  const cashier = cashiers[0];
  const cashierId = cashier.id || cashier._id;
  assert(cashier && cashierId, `Found Cashier account: ${cashier.email} (ID: ${cashierId})`);

  // 3. Super Admin Deactivates Cashier
  const deactRes = await request(`/auth/users/${cashierId}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { isActive: false, reason: 'Temporary security audit' }
  });
  assert(deactRes.status === 200 && deactRes.body.user.isActive === false, 'Super Admin deactivates Cashier account');

  // 4. Verify Deactivated Cashier Login Fails
  const deactLoginRes = await request('/auth/staff-login', {
    method: 'POST',
    body: { email: cashier.email, password: 'Cashier@123' }
  });
  assert(deactLoginRes.status === 403, `Deactivated Cashier login blocked with HTTP 403: ${deactLoginRes.body.message || ''}`);

  // 5. Super Admin Reactivates Cashier
  const reactRes = await request(`/auth/users/${cashierId}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { isActive: true }
  });
  assert(reactRes.status === 200 && reactRes.body.user.isActive === true, 'Super Admin reactivates Cashier account');

  // 6. Super Admin Resets Cashier Password
  const tempPassword = 'NewCashierPass@2026';
  const passResetRes = await request(`/auth/users/${cashierId}/password`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { newPassword: tempPassword }
  });
  assert(passResetRes.status === 200, 'Super Admin changes Cashier password directly');

  // 7. Cashier Logs in with New Password
  const newPassLogin = await request('/auth/staff-login', {
    method: 'POST',
    body: { email: cashier.email, password: tempPassword }
  });
  assert(newPassLogin.status === 200 && newPassLogin.body.token, 'Cashier successfully logs in using new password set by Super Admin');

  // Restore Cashier original password
  await request(`/auth/users/${cashierId}/password`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { newPassword: 'Cashier@123' }
  });
  console.log('  ℹ️ Restored Cashier default password to Cashier@123');

  // 8. Flexible Table Capacities (4, 6, 12 guests)
  console.log('\n--- 3. Flexible Table Capacities (4, 6, 12 Persons) ---');
  const branchesRes = await request('/branches');
  const branches = branchesRes.body.branches || branchesRes.body;
  assert(branchesRes.status === 200 && Array.isArray(branches) && branches.length > 0, 'Fetched active Premvati branches');
  const branch = branches[0];
  const branchId = branch._id || branch.id;

  let tables = [];
  if (branch.floors && branch.floors.length > 0) {
    branch.floors.forEach(f => {
      if (f.tables) tables.push(...f.tables);
    });
  }
  assert(tables.length > 0, `Fetched ${tables.length} branch tables with floor & capacities`);

  const cap4Tables = tables.filter(t => t.capacity === 4 || t.capacity === '4');
  const cap6Tables = tables.filter(t => t.capacity === 6 || t.capacity === '6');
  const cap12Tables = tables.filter(t => t.capacity === 12 || t.capacity === '12');
  assert(cap4Tables.length > 0, `Found ${cap4Tables.length} tables with capacity = 4`);
  assert(cap6Tables.length > 0, `Found ${cap6Tables.length} tables with capacity = 6`);
  assert(cap12Tables.length > 0, `Found ${cap12Tables.length} tables with capacity = 12 (Large family dining)`);

  // 9. Advance Table Booking according to Guest Count
  console.log('\n--- 4. Advance Table Booking with Guest Count Allocation ---');
  const bookingDate = '2026-11-' + String(10 + Math.floor(Math.random() * 15)).padStart(2, '0');
  
  // Book for 12 people
  const book12Res = await request('/orders/book-table', {
    method: 'POST',
    body: {
      branchId: branchId,
      customerName: 'Jitendra Shah Family',
      customerPhone: '9825098250',
      guestCount: 12,
      bookingDate: bookingDate,
      timeSlot: '20:00'
    }
  });
  assert(book12Res.status === 201 && book12Res.body.booking, 'Table booked in advance for 12 people');
  assert(book12Res.body.booking.allocatedTableCapacity >= 12, `Allocated table capacity ${book12Res.body.booking.allocatedTableCapacity} matches party of 12`);

  // Book for 6 people
  const book6Res = await request('/orders/book-table', {
    method: 'POST',
    body: {
      branchId: branchId,
      customerName: 'Ketan Patel',
      customerPhone: '9825098251',
      guestCount: 6,
      bookingDate: bookingDate,
      timeSlot: '20:00'
    }
  });
  assert(book6Res.status === 201 && book6Res.body.booking.allocatedTableCapacity >= 6, `Allocated table capacity ${book6Res.body.booking.allocatedTableCapacity} matches party of 6`);

  // 10. Customer 6-Digit Email OTP Registration
  console.log('\n--- 5. Customer Registration with 6-Digit Email OTP Verification ---');
  const testCustomerEmail = `customer_${Date.now()}@example.com`;
  const testCustomerPhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
  
  // Step 1: Initiate Registration
  const regStep1 = await request('/auth/customer-register', {
    method: 'POST',
    body: {
      name: 'Rohan Swaminarayan',
      email: testCustomerEmail,
      phone: testCustomerPhone,
      password: 'Customer@123'
    }
  });
  console.log('  regStep1 response:', regStep1.status, regStep1.body);
  assert(regStep1.status === 201 && regStep1.body.requiresOtp === true, 'Registration step 1 requires 6-digit email OTP verification');
  const devOtp = regStep1.body.devDemoOtp || '123456';

  // Step 2: Complete Registration with OTP
  const regStep2 = await request('/auth/customer-register', {
    method: 'POST',
    body: {
      name: 'Rohan Swaminarayan',
      email: testCustomerEmail,
      phone: testCustomerPhone,
      password: 'Customer@123',
      otp: devOtp
    }
  });
  assert(regStep2.status === 201 && regStep2.body.token, 'Registration step 2 verifies 6-digit OTP and authenticates customer');
  const customerToken = regStep2.body.token;

  // 11. Customer Forgot Password with 6-Digit Email OTP
  console.log('\n--- 6. Customer Forgot Password with 6-Digit Email OTP Verification ---');
  // Step 1: Request forgot password OTP
  const forgotStep1 = await request('/auth/forgot-password', {
    method: 'POST',
    body: { email: testCustomerEmail }
  });
  assert(forgotStep1.status === 200 && forgotStep1.body.message, 'Forgot password initiates and generates 6-digit OTP');
  const resetOtp = forgotStep1.body.devDemoOtp || '123456';

  // Step 2: Reset password using OTP
  const resetStep2 = await request('/auth/reset-password', {
    method: 'POST',
    body: {
      email: testCustomerEmail,
      otp: resetOtp,
      newPassword: 'BrandNewCustomerPass@123'
    }
  });
  assert(resetStep2.status === 200 && resetStep2.body.token, 'Customer resets password via 6-digit OTP verification');

  // Step 3: Login with new password
  const customerNewLogin = await request('/auth/customer-login', {
    method: 'POST',
    body: {
      identifier: testCustomerEmail,
      password: 'BrandNewCustomerPass@123'
    }
  });
  assert(customerNewLogin.status === 200 && customerNewLogin.body.token, 'Customer successfully logs in with newly reset password');

  // 12. Google OAuth2 Login
  console.log('\n--- 7. Google OAuth2 Customer Sign-In ---');
  const googleLoginRes = await request('/auth/google-login', {
    method: 'POST',
    body: {
      email: `google_user_${Date.now()}@gmail.com`,
      name: 'Bhakta Patel',
      googleId: `google_oauth_${Date.now()}`
    }
  });
  assert(googleLoginRes.status === 200 && googleLoginRes.body.token, 'Customer signs in seamlessly via Google OAuth2 endpoint');

  // 13. Customer Menu Availability (Only available dishes)
  console.log('\n--- 8. Menu Availability Filtering for Customers ---');
  const menuRes = await request(`/menu/branch/${branchId}?availableOnly=true`);
  assert(menuRes.status === 200 && Array.isArray(menuRes.body.items), 'Fetched branch dishes');
  const anyUnavailable = menuRes.body.items.some(i => i.isAvailable === false);
  assert(!anyUnavailable, 'Dishes returned for customer contain ONLY available items');

  // 14. Customer Mandatory UPI Payment & Order Placement
  console.log('\n--- 9. Customer Order with Mandatory Payment ---');
  const firstItem = menuRes.body.items[0];
  const firstItemId = firstItem ? (firstItem.id || firstItem._id) : 'sample_id';
  const occRes = await request(`/orders/branch/${branchId}/tables`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const occupiedList = occRes.body.occupied || occRes.body.tables || [];
  const occupiedSet = new Set(occupiedList.map(o => o.tableNumber));
  const availableTable = tables.find(t => !occupiedSet.has(t.tableNumber)) || { tableNumber: `Table ${Date.now() % 50 + 10}` };
  console.log(`  Selected unoccupied table: ${availableTable.tableNumber}`);

  const orderPayload = {
    branchId: branchId,
    customerName: 'Rohan Swaminarayan',
    customerPhone: testCustomerPhone,
    orderType: 'DINE_IN',
    tableNumber: availableTable.tableNumber,
    paymentMethod: 'UPI',
    items: [
      {
        menuItemId: firstItemId,
        quantity: 2,
        specialInstructions: 'Pure sattvic ghee preparation'
      }
    ]
  };

  const createOrderRes = await request('/orders/customer', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: orderPayload
  });
  console.log('  createOrderRes response:', createOrderRes.status, createOrderRes.body);
  assert(createOrderRes.status === 201 && createOrderRes.body.order, 'Customer order successfully generated');
  const createdOrder = createOrderRes.body.order;

  // Verify payment is completed via UPI
  assert(createdOrder.paymentStatus === 'PAID' && createdOrder.paymentMethod === 'UPI', 'Mandatory UPI payment verified & order recorded as PAID');

  // 15. Appending Items to Current Order with Payment
  console.log('\n--- 10. Appending Items to Active Order with Payment ---');
  const secondItem = firstItem;
  const secondItemId = firstItemId;
  const appendRes = await request(`/orders/${createdOrder._id}/append`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      items: [
        {
          menuItemId: secondItemId,
          quantity: 1,
          specialInstructions: 'Extra sweet'
        }
      ]
    }
  });
  console.log('  appendRes response:', appendRes.status, appendRes.body);
  assert(appendRes.status === 200 && appendRes.body.order && appendRes.body.order.items.length > 1, 'Extra dishes appended to active table order');

  // 16. Cashier Real-Time Tracking of Customer Mobile Orders
  console.log('\n--- 11. Cashier Tracking of Mobile Application Orders ---');
  const cashierToken = (await request('/auth/staff-login', {
    method: 'POST',
    body: { email: 'cashier.sg@premvati.com', password: 'Cashier@123' }
  })).body.token;

  const cashierOrdersRes = await request(`/orders/branch/${branchId}`, {
    headers: { Authorization: `Bearer ${cashierToken}` }
  });
  assert(cashierOrdersRes.status === 200 && Array.isArray(cashierOrdersRes.body.orders), 'Cashier retrieves all branch orders');
  const foundInCashier = cashierOrdersRes.body.orders.find(o => o._id === createdOrder._id);
  assert(foundInCashier, `Cashier tracks customer order #${createdOrder.orderNumber} in real time`);
  assert(foundInCashier && foundInCashier.customerName === 'Rohan Swaminarayan', 'Order reflects customer contact & items live');

  // Final Summary
  console.log('\n====================================================');
  console.log(`TOTAL TESTS: ${passed + failed}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${failed}`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
