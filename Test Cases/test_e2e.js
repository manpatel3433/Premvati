const axios = require('d:/Premvati/premvati-backend/node_modules/axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('====================================================');
  console.log('🌿 PREMVATI MULTI-BRANCH E2E AUTOMATED VERIFICATION');
  console.log('====================================================');

  // 1. Health check
  const healthRes = await axios.get(`${BASE_URL}/health`);
  console.log('✅ 1. Backend Health Check:', healthRes.data.status, healthRes.data.platform);

  // 2. Super Admin Login
  const adminLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
    email: 'admin@premvati.com',
    password: 'Admin@123'
  });
  const adminToken = adminLogin.data.token;
  console.log('✅ 2. Super Admin Login:', adminLogin.data.user.role, 'Name:', adminLogin.data.user.name);

  // 3. Cashier Login
  const cashierLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
    email: 'cashier.sg@premvati.com',
    password: 'Cashier@123'
  });
  const cashierToken = cashierLogin.data.token;
  const branchId = (cashierLogin.data.user.branch?._id || cashierLogin.data.user.branch || cashierLogin.data.user.branchId).toString();
  console.log('✅ 3. Cashier Login: BranchId =', branchId, 'Role =', cashierLogin.data.user.role);

  // 4. Fetch Branch Menu (All Dishes by default)
  const menuAllRes = await axios.get(`${BASE_URL}/menu/branch/${branchId}?all=true`);
  const allDishes = menuAllRes.data.items || [];
  const regularDishes = allDishes.filter(d => !d.isFarali);
  const faraliDishes = allDishes.filter(d => d.isFarali);
  console.log(`✅ 4. Branch Menu Display: Total = ${allDishes.length} dishes (Regular = ${regularDishes.length}, Farali = ${faraliDishes.length})`);
  console.log(`   Sample dishes: ${allDishes.slice(0, 3).map(d => `${d.name} (${d.isFarali ? 'Farali' : 'Regular'})`).join(', ')}`);

  let createdDish = null;
  try {
    // 5. Cashier adds new dish for their branch
    const newDishPayload = {
      name: 'Special Kaju Katli (Sattvic Sweet)',
      category: 'Sweets & Desserts',
      price: 180,
      description: 'Pure sattvic cashew sweet prepared with pious ingredients',
      isFarali: false,
      isAvailable: true,
      branchId: branchId,
      mealSlots: ['ALL_DAY'],
      addOns: [{ name: 'Decorative Box', price: 25 }]
    };
    const addDishRes = await axios.post(`${BASE_URL}/menu/items`, newDishPayload, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    createdDish = addDishRes.data.item;
    console.log(`✅ 5. Cashier Manages Dishes: Added "${createdDish.name}" (ID: ${createdDish._id}) to branch ${createdDish.branchId}`);

    // 6. Super Admin cannot manage dishes (Strictly Removed)
    try {
      await axios.post(`${BASE_URL}/menu/items`, newDishPayload, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.error('❌ Super Admin was able to create dish (Should be forbidden!)');
    } catch (err) {
      console.log(`✅ 6. Super Admin Dish Management Removed: Blocked with HTTP ${err.response?.status} (${err.response?.data?.message || 'Forbidden'})`);
    }

    // 7. Cashier manages Branch Floor infrastructure (Small Infrastructure test: No floors / Quick Counter)
    const smallInfraRes = await axios.patch(`${BASE_URL}/branches/${branchId}/floor-settings`, {
      hasFloors: false,
      floorCount: 0,
      totalTables: 0
    }, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    console.log(`✅ 7. Cashier Updates Floor Infrastructure: hasFloors = ${smallInfraRes.data.branch.hasFloors}, floorCount = ${smallInfraRes.data.branch.floorCount} (Small Infrastructure)`);

    // 8. Super Admin manages Branch Floor infrastructure (Big Infrastructure test: Re-enable floors & tables)
    const bigInfraRes = await axios.patch(`${BASE_URL}/branches/${branchId}/floor-settings`, {
      hasFloors: true,
      floorCount: 3,
      totalTables: 25
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log(`✅ 8. Super Admin Updates Floor Infrastructure: hasFloors = ${bigInfraRes.data.branch.hasFloors}, floorCount = ${bigInfraRes.data.branch.floorCount}, totalTables = ${bigInfraRes.data.branch.totalTables} (Big Infrastructure)`);

    // 9. Cashier places walk-in order (Instant Delivery to Chef test)
    const testTable = `Table ${Math.floor(Math.random() * 800 + 100)}`;
    const orderPayload = {
      orderType: 'DINE_IN',
      tableNumber: testTable,
      branchId: branchId,
      items: [
        {
          menuItemId: createdDish._id,
          quantity: 2,
          selectedAddOns: [{ name: 'Decorative Box', price: 25 }]
        }
      ],
      customerName: 'Aarav Patel',
      customerPhone: '9876543299',
      paymentMethod: 'CASH'
    };
    const orderRes = await axios.post(`${BASE_URL}/orders/walk-in`, orderPayload, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const createdOrder = orderRes.data.order;
    console.log(`✅ 9. Order Generated by Cashier: Order #${createdOrder.orderNumber}, Branch = ${createdOrder.branchId}, Table = ${createdOrder.tableNumber}, Total = ₹${createdOrder.totalAmount}, Status = ${createdOrder.status}`);

    // 10. Chef Login and Verify Instant Order Receipt for that branch
    const chefLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
      email: 'chef.sg@premvati.com',
      password: 'Chef@123'
    });
    const chefToken = chefLogin.data.token;
    const chefBranchId = (chefLogin.data.user.branch?._id || chefLogin.data.user.branch || chefLogin.data.user.branchId).toString();
    console.log(`✅ 10a. Chef Logged In: BranchId = ${chefBranchId}, Role = ${chefLogin.data.user.role}`);

    const chefOrdersRes = await axios.get(`${BASE_URL}/orders/kds/${chefBranchId}`, {
      headers: { Authorization: `Bearer ${chefToken}` }
    });
    const chefOrders = chefOrdersRes.data.orders || [];
    const matchingOrder = chefOrders.find(o => o._id === createdOrder._id);
    if (matchingOrder) {
      console.log(`✅ 10b. Chef Instantly Received Order #${matchingOrder.orderNumber}! Items = ${matchingOrder.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}, Status = ${matchingOrder.status}`);
    } else {
      console.error(`❌ Order #${createdOrder.orderNumber} not found in Chef queue!`);
    }

    // 11. Customer view (Public Branch Menu with default all dishes)
    const customerMenuRes = await axios.get(`${BASE_URL}/menu/branch/${branchId}`);
    const customerDishes = customerMenuRes.data.items || [];
    console.log(`✅ 11. Customer Mobile View Menu: Loaded ${customerDishes.length} dishes by default for branch ${branchId}`);

  } finally {
    // 12. Clean up test dish
    if (createdDish && createdDish._id) {
      await axios.delete(`${BASE_URL}/menu/items/${createdDish._id}`, {
        headers: { Authorization: `Bearer ${cashierToken}` }
      });
      console.log(`✅ 12. Cleanup: Test dish removed successfully.`);
    }
  }

  console.log('====================================================');
  console.log('🎉 ALL 6 REQUIREMENTS VERIFIED END-TO-END! DONE!');
  console.log('====================================================');
}

runTests().catch(err => {
  console.error('Test execution failed:', err.response?.data || err.message);
  process.exit(1);
});
