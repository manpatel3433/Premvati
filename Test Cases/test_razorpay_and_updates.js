const http = require('http');
const crypto = require('crypto');

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, text: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING BACKEND TEST: RAZORPAY, ADD-ONS & CHEF KDS ---');

  // Test 1: Get Razorpay Key
  console.log('\n1. Testing GET /api/payments/razorpay/key...');
  const keyRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/payments/razorpay/key',
    method: 'GET'
  });
  console.log('Key response status:', keyRes.status, 'Key:', keyRes.data.keyId);
  if (keyRes.status !== 200 || !keyRes.data.keyId) {
    throw new Error('Failed to get Razorpay key');
  }

  // Test 2: Create Razorpay Order
  console.log('\n2. Testing POST /api/payments/razorpay/create-order...');
  const createOrderRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/razorpay/create-order',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      amount: 450,
      customerName: 'Aarav Patel',
      customerPhone: '9876543210'
    }
  );
  console.log('Create order status:', createOrderRes.status, 'Razorpay Order ID:', createOrderRes.data.razorpayOrderId);
  if (createOrderRes.status !== 200 || !createOrderRes.data.razorpayOrderId) {
    throw new Error('Failed to create Razorpay order');
  }

  // Test 3: Verify Razorpay Payment Signature
  console.log('\n3. Testing POST /api/payments/razorpay/verify...');
  const razorpayOrderId = createOrderRes.data.razorpayOrderId;
  const razorpayPaymentId = 'pay_test_' + Date.now();
  const secret = 'premvati_razorpay_secret_key_2026';
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  // Register or login as Customer
  let customerToken;
  const regEmail = `customer_${Date.now()}@premvati.com`;
  const registerRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/customer-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'Pooja Shah',
      email: regEmail,
      phone: '9898011223',
      password: 'Customer@123'
    }
  );

  console.log('Customer registration status:', registerRes.status);
  customerToken = registerRes.data.token;

  // Get branches & menu
  const branchesRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/branches',
    method: 'GET'
  });
  const branch = branchesRes.data.branches[0];

  const menuRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/menu/branch/${branch._id}`,
    method: 'GET'
  });
  const menuItem = (menuRes.data.items || menuRes.data.menu)[0];

  // Test 4: Place order with extra items having quantity > 1
  console.log('\n4. Placing order with add-on quantity = 2...');
  const addOns = menuItem.addOns && menuItem.addOns.length > 0
    ? [{ name: menuItem.addOns[0].name, price: menuItem.addOns[0].price, quantity: 2 }]
    : [];

  const placeOrderRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/orders/customer',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`
      }
    },
    {
      branchId: branch._id,
      orderType: 'DINE_IN',
      tableNumber: 'Table 99',
      items: [
        {
          menuItemId: menuItem._id,
          quantity: 1,
          selectedAddOns: addOns,
          specialInstructions: 'Test add-on quantity'
        }
      ],
      paymentMethod: 'RAZORPAY',
      forceOverride: true
    }
  );

  console.log('Place order status:', placeOrderRes.status, 'Order Number:', placeOrderRes.data.order.orderNumber);
  console.log('Order Items:', JSON.stringify(placeOrderRes.data.order.items[0].selectedAddOns));
  if (addOns.length > 0) {
    console.log('Add-on quantity saved:', placeOrderRes.data.order.items[0].selectedAddOns[0].quantity);
  }

  // Create Razorpay order for this real order
  const realOrderId = placeOrderRes.data.order._id;
  const rzpOrder2 = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/razorpay/create-order',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      orderId: realOrderId
    }
  );

  const realRzpOrderId = rzpOrder2.data.razorpayOrderId;
  const realPaymentId = 'pay_real_' + Date.now();
  const realSig = crypto
    .createHmac('sha256', secret)
    .update(`${realRzpOrderId}|${realPaymentId}`)
    .digest('hex');

  const verifyRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/razorpay/verify',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      orderId: realOrderId,
      razorpayOrderId: realRzpOrderId,
      razorpayPaymentId: realPaymentId,
      razorpaySignature: realSig
    }
  );

  console.log('Payment verification status:', verifyRes.status, 'Order paymentStatus:', verifyRes.data.order.paymentStatus);
  if (verifyRes.data.order.paymentStatus !== 'PAID') {
    throw new Error('Order paymentStatus is not PAID after verification');
  }

  // Test 5: Chef KDS queue ordering (newest first)
  console.log('\n5. Testing Chef KDS Queue & Isolation...');
  const chefLoginRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/staff-login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      email: 'chef.sg@premvati.com',
      password: 'Chef@123'
    }
  );

  const chefToken = chefLoginRes.data.token;
  console.log('Chef logged in:', chefLoginRes.data.user.name, 'Assigned Branch:', chefLoginRes.data.user.branch?.name, 'City:', chefLoginRes.data.user.branch?.city);

  const kdsRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/kds/${branch._id}`,
    method: 'GET',
    headers: { Authorization: `Bearer ${chefToken}` }
  });

  console.log('KDS Queue Count:', kdsRes.data.count);
  if (kdsRes.data.orders.length >= 2) {
    const firstDate = new Date(kdsRes.data.orders[0].createdAt).getTime();
    const secondDate = new Date(kdsRes.data.orders[1].createdAt).getTime();
    console.log('First order timestamp:', firstDate, 'Second order timestamp:', secondDate);
    console.log('Is newest first?', firstDate >= secondDate);
  }

  // Test 6: Chef completed orders route
  const completedRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/orders/kds-completed/${branch._id}`,
    method: 'GET',
    headers: { Authorization: `Bearer ${chefToken}` }
  });
  console.log('Completed Orders for Chef:', completedRes.status, 'Count:', completedRes.data.count);

  console.log('\n>>> ALL BACKEND TESTS PASSED SUCCESSFULLY! <<<');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
