const axios = require('d:/Premvati/premvati-backend/node_modules/axios');

const BASE_URL = 'http://localhost:5000/api';

async function runVerification() {
  console.log('====================================================');
  console.log('🚀 TESTING NEW FEATURES & BUG FIXES');
  console.log('====================================================\n');

  try {
    // 1. Health check
    const healthRes = await axios.get(`${BASE_URL}/health`);
    console.log('✅ 1. Backend Health Check:', healthRes.data.status);

    // 2. Login Super Admin
    const adminLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
      email: 'admin@premvati.com',
      password: 'Admin@123'
    });
    const adminToken = adminLogin.data.token;
    console.log('✅ 2. Super Admin Login: Success');

    // 3. Login Cashier
    const cashierLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
      email: 'cashier.sg@premvati.com',
      password: 'Cashier@123'
    });
    const cashierToken = cashierLogin.data.token;
    const branchId = (cashierLogin.data.user.branch?._id || cashierLogin.data.user.branch || cashierLogin.data.user.branchId).toString();
    console.log(`✅ 3. Cashier Login: Branch = ${branchId}`);

    // 4. Login Chef
    const chefLogin = await axios.post(`${BASE_URL}/auth/staff-login`, {
      email: 'chef.sg@premvati.com',
      password: 'Chef@123'
    });
    const chefToken = chefLogin.data.token;
    console.log('✅ 4. Chef Login: Success');

    // 5. Test Super Admin: Cannot Delete Branch (Blocked with 403 Forbidden)
    console.log('\n--- TEST SUITE 1: BRANCH MANAGEMENT (NO DELETE, DEACTIVATE, EDIT) ---');
    try {
      await axios.delete(`${BASE_URL}/branches/${branchId}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.error('❌ FAILED: Branch deletion was allowed!');
      process.exit(1);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        console.log('✅ 5. Branch Delete Blocked: HTTP 403 Forbidden -', err.response.data.message);
      } else {
        console.error('❌ Unexpected error when testing delete branch:', err.response?.status, err.message);
        process.exit(1);
      }
    }

    // 6. Test Super Admin: Deactivate & Reactivate Branch
    const deactRes = await axios.put(`${BASE_URL}/branches/${branchId}`, { isActive: false }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ 6a. Branch Deactivated: isActive =', deactRes.data.branch.isActive);

    const reactRes = await axios.put(`${BASE_URL}/branches/${branchId}`, { isActive: true }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ 6b. Branch Reactivated: isActive =', reactRes.data.branch.isActive);

    // 7. Test Super Admin: Edit Branch Details
    const editRes = await axios.put(`${BASE_URL}/branches/${branchId}`, {
      contactNumber: '079-99887766'
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ 7. Branch Details Edited: contactNumber =', editRes.data.branch.contactNumber);

    // 8. Test Floor & Person Capacity Configuration
    console.log('\n--- TEST SUITE 2: MULTI-FLOOR & TABLE CAPACITY MANAGEMENT ---');
    const floorPayload = {
      hasFloors: true,
      floorCount: 2,
      floors: [
        {
          name: '1st Floor',
          floorNumber: 1,
          tableCount: 10,
          defaultCapacity: 4
        },
        {
          name: '2nd Floor',
          floorNumber: 2,
          tableCount: 15,
          defaultCapacity: 6
        }
      ]
    };
    const floorRes = await axios.patch(`${BASE_URL}/branches/${branchId}/floor-settings`, floorPayload, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const updatedBranch = floorRes.data.branch;
    console.log(`✅ 8. Floor Configuration Updated: totalTables = ${updatedBranch.totalTables}, floors = ${updatedBranch.floors.length}`);
    console.log(`   Floor 1: ${updatedBranch.floors[0].name} - ${updatedBranch.floors[0].tableCount} tables (Cap: ${updatedBranch.floors[0].defaultCapacity})`);
    console.log(`   Floor 2: ${updatedBranch.floors[1].name} - ${updatedBranch.floors[1].tableCount} tables (Cap: ${updatedBranch.floors[1].defaultCapacity})`);

    // 9. Test Smart Table Booking with Capacity Matching
    console.log('\n--- TEST SUITE 3: SMART TABLE BOOKING ---');
    const todayStr = new Date().toISOString().split('T')[0];
    const bookingRes = await axios.post(`${BASE_URL}/orders/table-bookings`, {
      branchId,
      customerName: 'Shri Hariprasad',
      customerPhone: '9876543210',
      guestCount: 6,
      bookingDate: todayStr,
      timeSlot: '19:30'
    }, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const booking = bookingRes.data.booking;
    console.log(`✅ 9. Table Booking for 6 guests created: Reserved ${booking.tableNumber} for ${booking.customerName}`);

    // 10. Test Table Vacating & Chef Order Completion Flow
    console.log('\n--- TEST SUITE 4: CHEF COMPLETE DOES NOT VACATE TABLE & 1ST-CLICK VACATE ---');
    // Fetch a menu item to place an order
    const menuRes = await axios.get(`${BASE_URL}/menu/branch/${branchId}?all=true`);
    const testItem = menuRes.data.items[0];

    // Place Dine-In order for Table 5
    const testTable = 'Table 5';
    // Clear any previous active order on testTable
    try {
      await axios.post(`${BASE_URL}/orders/tables/vacate`, {
        branchId,
        tableNumber: testTable
      }, {
        headers: { Authorization: `Bearer ${cashierToken}` }
      });
    } catch (_) {}

    const orderRes = await axios.post(`${BASE_URL}/orders/walk-in`, {
      branchId,
      customerName: 'Ramesh Patel',
      customerPhone: '9123456780',
      orderType: 'DINE_IN',
      tableNumber: testTable,
      paymentMethod: 'CASH',
      items: [
        {
          menuItemId: testItem._id,
          quantity: 2
        }
      ]
    }, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const activeOrder = orderRes.data.order;
    console.log(`✅ 10a. Cashier Placed Dine-In Order: #${activeOrder.orderNumber} for ${testTable} (Status: ${activeOrder.status}, tableVacated: ${activeOrder.tableVacated})`);

    // Verify Table is Occupied
    const tableStatus1 = await axios.get(`${BASE_URL}/orders/branch/${branchId}/tables`, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const isOccupied1 = tableStatus1.data.tables.some(t => t.tableNumber === testTable);
    console.log(`✅ 10b. Table Status: ${testTable} occupied = ${isOccupied1}`);
    if (!isOccupied1) {
      console.error('❌ Table should be occupied after placing Dine-In order!');
      process.exit(1);
    }

    // Chef marks order as PREPARING
    await axios.patch(`${BASE_URL}/orders/${activeOrder._id}/status`, {
      status: 'PREPARING',
      note: 'Chef started food preparation'
    }, {
      headers: { Authorization: `Bearer ${chefToken}` }
    });

    // Chef marks order as READY_FOR_PICKUP
    await axios.patch(`${BASE_URL}/orders/${activeOrder._id}/status`, {
      status: 'READY_FOR_PICKUP',
      note: 'Food is prepared and plated'
    }, {
      headers: { Authorization: `Bearer ${chefToken}` }
    });

    // Chef marks order as COMPLETED (food served / ready to eat)
    const chefCompleteRes = await axios.patch(`${BASE_URL}/orders/${activeOrder._id}/status`, {
      status: 'COMPLETED',
      note: 'Food served to customer table'
    }, {
      headers: { Authorization: `Bearer ${chefToken}` }
    });
    console.log(`✅ 10c. Chef Marked Order as COMPLETED: #${chefCompleteRes.data.order.orderNumber} (Status: ${chefCompleteRes.data.order.status}, tableVacated: ${chefCompleteRes.data.order.tableVacated})`);

    // Verify Table REMAINS OCCUPIED even after Chef marked order COMPLETED!
    const tableStatus2 = await axios.get(`${BASE_URL}/orders/branch/${branchId}/tables`, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const occupiedTableEntry = tableStatus2.data.tables.find(t => t.tableNumber === testTable);
    console.log(`✅ 10d. Table Status after Chef completion: ${testTable} occupied = ${!!occupiedTableEntry} (Order Status: ${occupiedTableEntry?.status})`);
    if (!occupiedTableEntry) {
      console.error('❌ BUG: Table became vacant when Chef marked order COMPLETED! Table must remain occupied while customer is eating.');
      process.exit(1);
    }
    console.log('   🎉 Confirmed: Table correctly remains OCCUPIED while customer is dining!');

    // Cashier vacates table manually when customer leaves
    console.log('\n--- 1ST ATTEMPT TABLE VACATE TEST ---');
    const vacateRes1 = await axios.post(`${BASE_URL}/orders/tables/vacate`, {
      branchId,
      tableNumber: testTable
    }, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    console.log(`✅ 10e. Cashier 1st Attempt to Vacate Table: HTTP ${vacateRes1.status} - success: ${vacateRes1.data.success}`);
    if (!vacateRes1.data.success) {
      console.error('❌ 1st attempt to vacate table failed!');
      process.exit(1);
    }

    // Verify Table is now VACANT
    const tableStatus3 = await axios.get(`${BASE_URL}/orders/branch/${branchId}/tables`, {
      headers: { Authorization: `Bearer ${cashierToken}` }
    });
    const isOccupied3 = tableStatus3.data.tables.some(t => t.tableNumber === testTable);
    console.log(`✅ 10f. Table Status after Cashier Vacate: ${testTable} occupied = ${isOccupied3}`);
    if (isOccupied3) {
      console.error('❌ Table should be vacant after Cashier manually vacated it!');
      process.exit(1);
    }
    console.log('   🎉 Confirmed: Table vacated IMMEDIATELY on 1st attempt without errors!\n');

    console.log('====================================================');
    console.log('✨ ALL 4 TEST SUITES PASSED FLAWLESSLY!');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed with error:', err.response?.data || err.message);
    process.exit(1);
  }
}

runVerification();
