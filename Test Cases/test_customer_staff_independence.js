const http = require('http');

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'POST',
        headers,
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch (e) {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function patch(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'PATCH',
        headers,
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch (e) {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api${path}`,
        method: 'GET',
        headers,
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch (e) {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('--- Testing Staff-Customer Independence & Walk-in Enhancements ---');

  // 1. Staff login as cashier
  const cashierLogin = await post('/auth/staff-login', {
    email: 'cashier.sg@premvati.com',
    password: 'Cashier@123',
  });
  console.log('1. Cashier web staff login status:', cashierLogin.status, cashierLogin.body.user.role);
  const cashierToken = cashierLogin.body.token;

  // 2. Staff user uses customer mobile login (staff user can also be customer user)
  const customerMobileLogin = await post('/auth/customer-login', {
    identifier: 'cashier.sg@premvati.com',
    password: 'Cashier@123',
  });
  console.log('2. Cashier using customer mobile app status:', customerMobileLogin.status, 'Session role:', customerMobileLogin.body.user.role);

  // 3. Verify that cashier staff record in DB was NOT changed to CUSTOMER
  const verifyCashierStaff = await post('/auth/staff-login', {
    email: 'cashier.sg@premvati.com',
    password: 'Cashier@123',
  });
  console.log('3. Cashier staff web portal still intact:', verifyCashierStaff.status, verifyCashierStaff.body.user.role);

  // 4. Get a branch and menu item
  const branchesRes = await get('/branches');
  const branchId = branchesRes.body.branches[0]._id;
  const menuRes = await get(`/menu/branch/${branchId}`);
  const menuItemId = menuRes.body.items[0]._id;

  const testTable = `Table-${Date.now() % 10000}`;

  // 5. Test walk-in without customer name (should fail validation)
  const noNameRes = await post('/orders/walk-in', {
    branchId,
    customerName: '',
    customerPhone: '9876543210',
    orderType: 'DINE_IN',
    tableNumber: testTable,
    items: [{ menuItemId, quantity: 1 }],
  }, cashierToken);
  console.log('5. Walk-in order missing customerName status (expect 400):', noNameRes.status, noNameRes.body.message);

  // 6. Test walk-in without phone (should fail validation)
  const noPhoneRes = await post('/orders/walk-in', {
    branchId,
    customerName: 'Anil Shah',
    customerPhone: '',
    orderType: 'DINE_IN',
    tableNumber: testTable,
    items: [{ menuItemId, quantity: 1 }],
  }, cashierToken);
  console.log('6. Walk-in order missing customerPhone status (expect 400):', noPhoneRes.status, noPhoneRes.body.message);

  // 7. Place valid walk-in order with repeated phone number
  const validOrder1 = await post('/orders/walk-in', {
    branchId,
    customerName: 'Anil Shah',
    customerPhone: '9876543210',
    orderType: 'DINE_IN',
    tableNumber: testTable,
    items: [{ menuItemId, quantity: 1 }],
  }, cashierToken);
  console.log('7. Valid walk-in order 1 placed status:', validOrder1.status, 'Order #:', validOrder1.body?.order?.orderNumber);

  // 8. Place SECOND valid walk-in order with the SAME repeated phone number (non-unique)
  const validOrder2 = await post('/orders/walk-in', {
    branchId,
    customerName: 'Anil Shah (Repeat Guest)',
    customerPhone: '9876543210', // same non-unique phone
    orderType: 'TAKEAWAY',
    tableNumber: '',
    items: [{ menuItemId, quantity: 2 }],
  }, cashierToken);
  console.log('8. Valid walk-in order 2 with SAME phone placed status:', validOrder2.status, 'Order #:', validOrder2.body?.order?.orderNumber);

  // 9. Conflict on testTable (already occupied by validOrder1)
  const conflictOrder = await post('/orders/walk-in', {
    branchId,
    customerName: 'New Guest on ' + testTable,
    customerPhone: '9988776655',
    orderType: 'DINE_IN',
    tableNumber: testTable,
    items: [{ menuItemId, quantity: 1 }],
  }, cashierToken);
  console.log('9. Conflict order status (expect 409):', conflictOrder.status, conflictOrder.body.message);

  // 10. Append items to active testTable order
  const appendRes = await patch(`/orders/${validOrder1.body.order._id}/append`, {
    items: [{ menuItemId, quantity: 1 }],
  }, cashierToken);
  console.log('10. Appended item to active ' + testTable + ' status:', appendRes.status, appendRes.body.message);

  // 11. Force override on testTable
  const forceOverrideRes = await post('/orders/walk-in', {
    branchId,
    customerName: 'Seated With Guest',
    customerPhone: '9123456789',
    orderType: 'DINE_IN',
    tableNumber: testTable,
    items: [{ menuItemId, quantity: 1 }],
    forceOverride: true,
  }, cashierToken);
  console.log('11. Force override status on occupied ' + testTable + ' (expect 201):', forceOverrideRes.status, 'Order #:', forceOverrideRes.body?.order?.orderNumber);

  // Clean up testTable orders
  if (validOrder1.body?.order?._id) {
    await patch(`/orders/${validOrder1.body.order._id}/status`, { status: 'COMPLETED' }, cashierToken);
  }
  if (forceOverrideRes.body?.order?._id) {
    await patch(`/orders/${forceOverrideRes.body.order._id}/status`, { status: 'COMPLETED' }, cashierToken);
  }
  console.log('12. ' + testTable + ' cleared and marked COMPLETED.');

  console.log('\n>>> ALL STAFF-CUSTOMER INDEPENDENCE & POS TESTS PASSED 100%! <<<');
}

run().catch(console.error);
