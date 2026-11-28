const User = require('../entities/User');
const Branch = require('../entities/Branch');
const Coupon = require('../entities/Coupon');
const { ROLES } = require('../constants');

const ensureEssentialAccounts = async () => {
  try {
    // 1. Ensure at least one primary branch exists
    let primaryBranch = await Branch.findOne({ code: 'PRM-SGH-01' });
    if (!primaryBranch) {
      primaryBranch = await Branch.create({
        name: 'Premvati - SG Highway',
        code: 'PRM-SGH-01',
        city: 'Ahmedabad',
        state: 'Gujarat',
        address: 'BAPS Swaminarayan Complex, SG Highway, Bodakdev, Ahmedabad',
        contactNumber: '+91 79 2685 0001',
        location: {
          type: 'Point',
          coordinates: [72.5074, 23.0338]
        },
        isFastingFaraliActive: false,
        totalTables: 25,
        hasFloors: true,
        floorCount: 2,
        floors: [
          {
            name: '1st Floor',
            floorNumber: 1,
            tableCount: 10,
            defaultCapacity: 4,
            tableStart: 1,
            tableEnd: 10,
            tables: [
              { tableNumber: 'Table 1', capacity: 4 },
              { tableNumber: 'Table 2', capacity: 4 },
              { tableNumber: 'Table 3', capacity: 4 },
              { tableNumber: 'Table 4', capacity: 4 },
              { tableNumber: 'Table 5', capacity: 4 },
              { tableNumber: 'Table 6', capacity: 6 },
              { tableNumber: 'Table 7', capacity: 6 },
              { tableNumber: 'Table 8', capacity: 6 },
              { tableNumber: 'Table 9', capacity: 12 },
              { tableNumber: 'Table 10', capacity: 12 }
            ]
          },
          {
            name: '2nd Floor',
            floorNumber: 2,
            tableCount: 15,
            defaultCapacity: 6,
            tableStart: 11,
            tableEnd: 25,
            tables: [
              { tableNumber: 'Table 11', capacity: 4 },
              { tableNumber: 'Table 12', capacity: 4 },
              { tableNumber: 'Table 13', capacity: 4 },
              { tableNumber: 'Table 14', capacity: 4 },
              { tableNumber: 'Table 15', capacity: 4 },
              { tableNumber: 'Table 16', capacity: 4 },
              { tableNumber: 'Table 17', capacity: 4 },
              { tableNumber: 'Table 18', capacity: 4 },
              { tableNumber: 'Table 19', capacity: 6 },
              { tableNumber: 'Table 20', capacity: 6 },
              { tableNumber: 'Table 21', capacity: 6 },
              { tableNumber: 'Table 22', capacity: 6 },
              { tableNumber: 'Table 23', capacity: 12 },
              { tableNumber: 'Table 24', capacity: 12 },
              { tableNumber: 'Table 25', capacity: 12 }
            ]
          }
        ],
        isActive: true
      });
      console.log('✅ [AutoSeed] Primary branch (PRM-SGH-01) initialized.');
    }

    // 2. Ensure Super Admin
    const adminExists = await User.findOne({ email: 'admin@premvati.com' });
    if (!adminExists) {
      await User.create({
        name: 'Pramukh Admin',
        email: 'admin@premvati.com',
        password: 'Admin@123',
        phone: '+91 9898000001',
        role: ROLES.SUPER_ADMIN,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Super Admin (admin@premvati.com) initialized.');
    } else if (!adminExists.isEmailVerified) {
      adminExists.isEmailVerified = true;
      await adminExists.save();
    }

    // 3. Ensure Cashier SG
    const cashierSgExists = await User.findOne({ email: 'cashier.sg@premvati.com' });
    if (!cashierSgExists) {
      await User.create({
        name: 'Ramesh Patel (Cashier SG)',
        email: 'cashier.sg@premvati.com',
        password: 'Cashier@123',
        phone: '+91 9898000002',
        role: ROLES.CASHIER,
        branchId: primaryBranch._id,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Cashier SG (cashier.sg@premvati.com) initialized.');
    } else if (!cashierSgExists.isEmailVerified) {
      cashierSgExists.isEmailVerified = true;
      await cashierSgExists.save();
    }

    // 4. Ensure Generic Cashier
    const cashierGenericExists = await User.findOne({ email: 'cashier@premvati.com' });
    if (!cashierGenericExists) {
      await User.create({
        name: 'Premvati Cashier (General)',
        email: 'cashier@premvati.com',
        password: 'Cashier@123',
        phone: '+91 9898000010',
        role: ROLES.CASHIER,
        branchId: primaryBranch._id,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Generic Cashier (cashier@premvati.com) initialized.');
    } else if (!cashierGenericExists.isEmailVerified) {
      cashierGenericExists.isEmailVerified = true;
      await cashierGenericExists.save();
    }

    // 5. Ensure Chef SG
    const chefSgExists = await User.findOne({ email: 'chef.sg@premvati.com' });
    if (!chefSgExists) {
      await User.create({
        name: 'Chef Bhavesh Maharaj',
        email: 'chef.sg@premvati.com',
        password: 'Chef@123',
        phone: '+91 9898000003',
        role: ROLES.CHEF,
        branchId: primaryBranch._id,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Chef SG (chef.sg@premvati.com) initialized.');
    } else if (!chefSgExists.isEmailVerified) {
      chefSgExists.isEmailVerified = true;
      await chefSgExists.save();
    }

    // 6. Ensure Generic Chef
    const chefGenericExists = await User.findOne({ email: 'chef@premvati.com' });
    if (!chefGenericExists) {
      await User.create({
        name: 'Premvati Head Chef',
        email: 'chef@premvati.com',
        password: 'Chef@123',
        phone: '+91 9898000011',
        role: ROLES.CHEF,
        branchId: primaryBranch._id,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Generic Chef (chef@premvati.com) initialized.');
    } else if (!chefGenericExists.isEmailVerified) {
      chefGenericExists.isEmailVerified = true;
      await chefGenericExists.save();
    }

    // Always ensure all staff accounts have isEmailVerified = true
    await User.updateMany(
      { role: { $in: [ROLES.SUPER_ADMIN, ROLES.CASHIER, ROLES.CHEF] } },
      { $set: { isEmailVerified: true } }
    );

    // 7. Ensure Demo Customer
    const customerExists = await User.findOne({ email: 'customer@premvati.com' });
    if (!customerExists) {
      await User.create({
        name: 'Harshil Mehta',
        email: 'customer@premvati.com',
        phone: '+91 9825012345',
        password: 'Password@123',
        role: ROLES.CUSTOMER,
        isEmailVerified: true
      });
      console.log('✅ [AutoSeed] Demo Customer (customer@premvati.com) initialized.');
    } else {
      customerExists.password = 'Password@123';
      customerExists.isEmailVerified = true;
      await customerExists.save();
    }

    // 8. Ensure All 7-Day Daily Special Promo Coupons Exist (STRICTLY 5%, 10%, and 15% OFF only)
    const essentialCoupons = [
      { code: 'RAVIVAR15', description: 'Sunday Special: 15% OFF on Family Sattvic Feasts', discountType: 'PERCENTAGE', discountValue: 15, minOrderAmount: 0, maxDiscountAmount: 150 },
      { code: 'SOMVAR10', description: 'Monday Mahadev Special: 10% OFF on all Farali Delights', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0, maxDiscountAmount: 100 },
      { code: 'MANGAL5', description: 'Tuesday Special: 5% OFF on Khichdi, Kadhi & Chas Combos', discountType: 'PERCENTAGE', discountValue: 5, minOrderAmount: 0, maxDiscountAmount: 50 },
      { code: 'BUDHWAR10', description: 'Wednesday Special: 10% OFF on Surati Khaman, Dhokla & Handvo', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0, maxDiscountAmount: 100 },
      { code: 'GURUWAR15', description: 'Thursday Special: 15% OFF on Premvati Special Gujarati Thalis', discountType: 'PERCENTAGE', discountValue: 15, minOrderAmount: 0, maxDiscountAmount: 150 },
      { code: 'SHUKRA5', description: 'Friday Special: 5% OFF on Kesar Mohanthal & Sweets', discountType: 'PERCENTAGE', discountValue: 5, minOrderAmount: 0, maxDiscountAmount: 50 },
      { code: 'SHANI10', description: 'Saturday Special: 10% OFF on Shahi Kaju Curry Feast', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0, maxDiscountAmount: 100 },
      { code: 'PREMVATI15', description: 'Premvati Special: 15% OFF on your meal order', discountType: 'PERCENTAGE', discountValue: 15, minOrderAmount: 0, maxDiscountAmount: 150 },
      { code: 'PREMVATI10', description: 'Premvati Special: 10% OFF on your meal order', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0, maxDiscountAmount: 100 },
      { code: 'PREMVATI5', description: 'Premvati Special: 5% OFF on your meal order', discountType: 'PERCENTAGE', discountValue: 5, minOrderAmount: 0, maxDiscountAmount: 50 }
    ];

    // Deactivate non-compliant or obsolete coupon codes
    await Coupon.updateMany(
      { code: { $in: ['RAVIVAR100', 'WELCOME100', 'FARSAN50', 'SHAHI25', 'MANGALCHAS', 'SWEETFRIDAY', 'PREMVATI50', 'SOMVAR20', 'FARALI20'] } },
      { $set: { isActive: false } }
    );

    for (const c of essentialCoupons) {
      const exists = await Coupon.findOne({ code: c.code });
      if (!exists) {
        await Coupon.create({ ...c, isActive: true });
      } else {
        exists.discountType = c.discountType;
        exists.discountValue = c.discountValue;
        exists.minOrderAmount = 0;
        exists.isActive = true;
        await exists.save();
      }
    }
    console.log('✅ [AutoSeed] Daily Special Coupons & Promotional Codes verified in MongoDB (5%, 10%, 15% only).');
  } catch (err) {
    console.warn('[AutoSeed Warning] Non-fatal check during startup:', err.message);
  }
};

module.exports = ensureEssentialAccounts;
