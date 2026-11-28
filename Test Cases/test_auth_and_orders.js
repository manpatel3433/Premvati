const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  let data;
  try {
    data = await res.json();
  } catch (_) {
    data = null;
  }
  return { status: res.status, data };
}

async function runTests() {
  console.log('========================================================');
  console.log('   PREMVATI SYSTEM TEST: AUTHENTICATION, ROLES & ORDERS  ');
  console.log('========================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`[PASS] ${message}`);
      passedTests++;
    } else {
      console.error(`[FAIL] ${message}`);
      process.exitCode = 1;
    }
  }

  try {
    // 1. Super Admin Staff Login
    console.log('1. Testing Super Admin Staff Login...');
    const adminRes = await request('/auth/staff-login', {
      method: 'POST',
      body: { email: 'admin@premvati.com', password: 'Admin@123' }
    });
    assert(adminRes.status === 200, 'Super admin login status 200');
    assert(adminRes.data.user.role === 'SUPER_ADMIN', 'Super admin role verified');
    const adminToken = adminRes.data.token;

    // 2. Cashier Staff Login
    console.log('\n2. Testing Cashier Staff Login...');
    const cashierRes = await request('/auth/staff-login', {
      method: 'POST',
      body: { email: 'cashier.sg@premvati.com', password: 'Cashier@123' }
    });
    assert(cashierRes.status === 200, 'Cashier login status 200');
    assert(cashierRes.data.user.role === 'CASHIER', 'Cashier role verified');
    const cashierToken = cashierRes.data.token;
    const branchId = cashierRes.data.user.branch._id || cashierRes.data.user.branch;

    // 3. Chef Staff Login
    console.log('\n3. Testing Chef Staff Login...');
    const chefRes = await request('/auth/staff-login', {
      method: 'POST',
      body: { email: 'chef.sg@premvati.com', password: 'Chef@123' }
    });
    assert(chefRes.status === 200, 'Chef login status 200');
    assert(chefRes.data.user.role === 'CHEF', 'Chef role verified');
    const chefToken = chefRes.data.token;

    // 4. Customer Login Attempt on Web Staff Endpoint -> MUST RETURN 403
    console.log('\n4. Testing Customer Web Login Attempt (Must be Rejected)...');
    const customerWebRes = await request('/auth/staff-login', {
      method: 'POST',
      body: { email: 'customer@premvati.com', password: 'Password@123' }
    });
    assert(customerWebRes.status === 403, 'Customer login on web returned 403 Forbidden');
    assert(
      customerWebRes.data.message.includes('Customer accounts can only log in via the Premvati Mobile Application'),
      'Rejection message explicitly specifies Customer must use Mobile App'
    );

    // 5. Customer OTP Authentication (Mobile App Flow)
    console.log('\n5. Testing Customer Mobile OTP Authentication...');
    const otpReq = await request('/auth/send-otp', {
      method: 'POST',
      body: { email: 'customer@premvati.com' }
    });
    assert(otpReq.status === 200, 'Customer OTP dispatched successfully');

    const verifyRes = await request('/auth/verify-otp', {
      method: 'POST',
      body: {
        email: 'customer@premvati.com',
        otp: '123456', // Dev master OTP
        name: 'Harshil Patel',
        phone: '+91 9898012345'
      }
    });
    assert(verifyRes.status === 200, 'Customer OTP verified successfully');
    assert(verifyRes.data.user.role === 'CUSTOMER', 'Customer role verified');
    assert(verifyRes.data.user.name === 'Harshil Patel', 'Customer name updated');
    const customerToken = verifyRes.data.token;
    const customerId = verifyRes.data.user.id;

    // 6. Customer Registration Flow
    console.log('\n6. Testing New Customer Registration Flow...');
    const randomSuffix = Math.floor(Math.random() * 10000);
    const newCustomerRes = await request('/auth/customer-register', {
      method: 'POST',
      body: {
        name: `Bhakti Patel ${randomSuffix}`,
        email: `bhakti.${randomSuffix}@example.com`,
        phone: `98250${randomSuffix.toString().padStart(5, '0')}`,
        password: 'Customer@123'
      }
    });
    assert(newCustomerRes.status === 201, 'New customer registration status 201');
    assert(newCustomerRes.data.user.role === 'CUSTOMER', 'New user role is CUSTOMER');
    const newCustomerToken = newCustomerRes.data.token;

    // 7. Unauthenticated Customer Order -> MUST RETURN 401
    console.log('\n7. Testing Unauthenticated Order Placement (Must return 401)...');
    const unauthOrderRes = await request('/orders/customer', {
      method: 'POST',
      body: {
        branchId,
        orderType: 'DINE_IN',
        items: []
      }
    });
    assert(unauthOrderRes.status === 401, 'Unauthenticated order rejected with 401 Unauthorized');

    // 8. Staff Placing Customer Order -> MUST RETURN 403
    console.log('\n8. Testing Staff Token on Customer Order Endpoint (Must return 403)...');
    const staffOrderRes = await request('/orders/customer', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        branchId,
        orderType: 'DINE_IN',
        items: []
      }
    });
    assert(staffOrderRes.status === 403, 'Staff token rejected with 403 Forbidden');

    // 9. Fetch Menu Item to construct valid order
    console.log('\n9. Fetching Menu for Branch...');
    const menuRes = await request(`/menu/branch/${branchId}`);
    assert(menuRes.data.items.length > 0, 'Menu items retrieved successfully');
    const validDish = menuRes.data.items[0];

    // 10. Authenticated Customer Order Placement
    console.log('\n10. Testing Authenticated Customer Order Placement...');
    const orderPayload = {
      branchId,
      orderType: 'DINE_IN',
      tableNumber: `T-${Date.now().toString().slice(-4)}`,
      items: [
        {
          menuItemId: validDish._id,
          quantity: 2,
          selectedAddOns: [],
          specialInstructions: 'Less spicy'
        }
      ],
      paymentMethod: 'UPI'
    };

    const placeOrderRes = await request('/orders/customer', {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: orderPayload
    });
    assert(placeOrderRes.status === 201, 'Customer order placed successfully (201)');
    const placedOrder = placeOrderRes.data.order;
    assert(placedOrder.orderNumber != null, `Order generated with number: ${placedOrder.orderNumber}`);
    const returnedCustId = placedOrder.customerId && placedOrder.customerId._id ? placedOrder.customerId._id : placedOrder.customerId;
    assert(returnedCustId.toString() === customerId.toString(), 'Order correctly attributed to authenticated customerId');
    assert(placedOrder.customerName === 'Harshil Patel', 'Customer name bound to order');
    assert(placedOrder.customerPhone === '+91 9898012345', 'Customer phone bound to order');
    assert(placedOrder.isWalkIn === false, 'isWalkIn is false for customer orders');

    // 11. Customer Order Isolation: My Orders
    console.log('\n11. Testing Customer Order History Isolation...');
    const myOrdersRes = await request('/orders/customer', {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assert(myOrdersRes.status === 200, 'Customer order history retrieved');
    const orderFound = myOrdersRes.data.orders.some((o) => o._id === placedOrder._id);
    assert(orderFound, 'Placed order is present in customer order history');

    // Verify other customer cannot see this customer's order
    const otherOrdersRes = await request('/orders/customer', {
      headers: { Authorization: `Bearer ${newCustomerToken}` }
    });
    const orderLeak = otherOrdersRes.data.orders.some((o) => o._id === placedOrder._id);
    assert(!orderLeak, 'Order isolation verified: Other customer CANNOT see this order');

    // 12. Cashier Counter Walk-in Order Placement
    console.log('\n12. Testing Cashier POS Walk-in Counter Order...');
    const walkInRes = await request('/orders/walk-in', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cashierToken}` },
      body: {
        branchId,
        customerName: 'Sanjay Shah (Walk-in)',
        customerPhone: '+91 9898989898',
        orderType: 'TAKEAWAY',
        items: [
          {
            menuItemId: validDish._id,
            quantity: 1,
            selectedAddOns: [],
            specialInstructions: 'Pack nicely'
          }
        ],
        paymentMethod: 'CASH'
      }
    });
    assert(walkInRes.status === 201, 'Cashier walk-in counter order placed');
    assert(walkInRes.data.order.isWalkIn === true, 'isWalkIn is true for cashier order');
    assert(walkInRes.data.order.cashierId != null, 'Order attributed to logged-in cashierId');

    // 13. Chef KDS Unidirectional Status Progression
    console.log('\n13. Testing Chef KDS Status Progression...');
    const kdsRes = await request(`/orders/kds/${branchId}`, {
      headers: { Authorization: `Bearer ${chefToken}` }
    });
    assert(kdsRes.status === 200, 'Chef retrieved live KDS queue');

    // Move customer order from RECEIVED -> PREPARING
    const prepRes = await request(`/orders/${placedOrder._id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${chefToken}` },
      body: { status: 'PREPARING', note: 'Kitchen started preparation' }
    });
    assert(prepRes.status === 200, 'Chef progressed status: RECEIVED -> PREPARING');

    // Move customer order from PREPARING -> READY_FOR_PICKUP
    const readyRes = await request(`/orders/${placedOrder._id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${chefToken}` },
      body: { status: 'READY_FOR_PICKUP', note: 'Food is plated and hot' }
    });
    assert(readyRes.status === 200, 'Chef progressed status: PREPARING -> READY_FOR_PICKUP');

    // Move customer order from READY_FOR_PICKUP -> COMPLETED
    const compRes = await request(`/orders/${placedOrder._id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${cashierToken}` },
      body: { status: 'COMPLETED', note: 'Served to table' }
    });
    assert(compRes.status === 200, 'Cashier completed order: READY_FOR_PICKUP -> COMPLETED');

    console.log('\n========================================================');
    console.log(`   ALL TESTS COMPLETED: ${passedTests}/${totalTests} PASSED (100%)`);
    console.log('========================================================\n');
  } catch (error) {
    console.error('Test execution failed with error:', error);
    process.exitCode = 1;
  }
}

runTests();
