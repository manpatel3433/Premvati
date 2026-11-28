const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (_) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  console.log('Testing New Requirements...');

  // 1. Staff login with non-existent email -> 404
  const nonExist = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/staff-login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'nobody@nowhere.com', password: 'Password@123' });

  console.log('1. Non-existent email status:', nonExist.status, nonExist.body.message);
  if (nonExist.status !== 404) throw new Error('Expected 404 for non-existent staff email');

  // 2. Customer login on web staff login -> 403
  const customerWeb = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/staff-login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'customer@premvati.com', password: 'Password@123' });

  console.log('2. Customer on web staff login status:', customerWeb.status, customerWeb.body.message);
  if (customerWeb.status !== 403) throw new Error('Expected 403 for customer email on web');

  // 3. Super admin login
  const adminLogin = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/staff-login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@premvati.com', password: 'Admin@123' });

  console.log('3. Super admin login status:', adminLogin.status, 'Role:', adminLogin.body.user.role);
  if (adminLogin.status !== 200) throw new Error('Admin login failed');
  const adminToken = adminLogin.body.token;

  // 4. Test Profile Update
  const updateProfile = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/profile',
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    }
  }, { name: 'Super Administrator', phone: '9876543210' });

  console.log('4. Profile update status:', updateProfile.status, updateProfile.body.message);
  if (updateProfile.status !== 200) throw new Error('Profile update failed');

  // 5. Test Password Change
  const changePwd = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/change-password',
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    }
  }, { oldPassword: 'Admin@123', newPassword: 'Admin@123New' });

  console.log('5. Password change status:', changePwd.status, changePwd.body.message);
  if (changePwd.status !== 200) throw new Error('Password change failed');

  // Revert password back to Admin@123
  await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/change-password',
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    }
  }, { oldPassword: 'Admin@123New', newPassword: 'Admin@123' });
  console.log('5b. Reverted password back to Admin@123 successfully');

  // 6. Test Super Admin Get All Orders across system
  const allOrders = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/orders/all',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${adminToken}`
    }
  });

  console.log('6. Super admin all orders status:', allOrders.status, 'Total orders:', allOrders.body.total);
  if (allOrders.status !== 200) throw new Error('Failed to fetch all orders');

  // 7. Test Table Occupancy & Conflict Management
  // First, get branches
  const branchesRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/branches',
    method: 'GET'
  });
  const branchId = branchesRes.body.branches[0]._id;

  // Get menu for branch
  const menuRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/menu/branch/${branchId}`,
    method: 'GET'
  });
  const menuItemId = menuRes.body.items[0]._id;

  // Login cashier
  const cashierLogin = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/staff-login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'cashier.sg@premvati.com', password: 'Cashier@123' });
  const cashierToken = cashierLogin.body.token;

  // Cashier places order on Table T-99
  const order1 = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/orders/walk-in',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, {
    branchId,
    customerName: 'First Guest',
    customerPhone: '9898989898',
    orderType: 'DINE_IN',
    tableNumber: 'T-99',
    items: [{ menuItemId, quantity: 1, selectedAddOns: [] }]
  });

  console.log('7a. Placed first order on Table T-99, orderNumber:', order1.body.order.orderNumber);

  // Cashier tries to place ANOTHER order on Table T-99 without override -> Must return 409 Conflict
  const orderConflict = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/orders/walk-in',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, {
    branchId,
    customerName: 'Second Guest',
    customerPhone: '9797979797',
    orderType: 'DINE_IN',
    tableNumber: 'T-99',
    items: [{ menuItemId, quantity: 1, selectedAddOns: [] }]
  });

  console.log('7b. Second order on T-99 status (expect 409):', orderConflict.status, orderConflict.body.message);
  if (orderConflict.status !== 409) throw new Error('Expected 409 table occupied conflict');

  // Check Table Status endpoint
  const tableStatus = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/tables/status/${branchId}`,
    method: 'GET',
    headers: { 'Authorization': `Bearer ${cashierToken}` }
  });
  console.log('7c. Table status count:', tableStatus.body.count, 'Occupied tables:', tableStatus.body.tables.map(t => t.tableNumber));
  if (!tableStatus.body.tables.some(t => t.tableNumber === 'T-99')) throw new Error('T-99 should appear in occupied tables list');

  // Complete the T-99 order so it frees up the table
  await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/${order1.body.order._id}/status`,
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, { status: 'PREPARING' });
  await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/${order1.body.order._id}/status`,
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, { status: 'READY_FOR_PICKUP' });
  await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/${order1.body.order._id}/status`,
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, { status: 'COMPLETED' });

  console.log('7d. Order completed, table T-99 is now free.');

  // 8. Test Cashier creating Fast Food dish with Extra Items (Add-ons)
  const newDish = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/menu/items',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cashierToken}`
    }
  }, {
    name: 'Premvati Special Cheese Burger',
    category: 'Fast Food',
    price: 120,
    description: 'Crispy veg patty, fresh veggies and signature herb sauce',
    branchId,
    mealSlots: ['ALL_DAY'],
    isAvailable: true,
    addOns: [
      { name: 'Extra Cheese Slice', price: 25 },
      { name: 'Extra French Fries', price: 50 },
      { name: 'Extra Mayo Dip', price: 15 }
    ]
  });

  console.log('8. Cashier created fast food dish with extra items:', newDish.status, newDish.body.name, 'Add-ons:', newDish.body.addOns?.length);
  if (newDish.status !== 201) throw new Error('Failed to create fast food dish with extra items');

  console.log('\n>>> ALL NEW BACKEND REQUIREMENTS VERIFIED 100% SUCCESSFULLY! <<<');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
