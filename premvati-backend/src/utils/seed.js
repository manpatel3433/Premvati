const mongoose = require('mongoose');
const env = require('../../config/environment');
const User = require('../entities/User');
const Branch = require('../entities/Branch');
const MenuItem = require('../entities/MenuItem');
const Order = require('../entities/Order');
const Coupon = require('../entities/Coupon');
const TableBooking = require('../entities/TableBooking');
const { ROLES, ORDER_STATUS, ORDER_TYPE, PAYMENT_STATUS, PAYMENT_METHOD, MEAL_SLOTS } = require('../constants');

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(env.mongoUri);
    console.log('[Seed] Clearing existing Premvati test data...');

    await Promise.all([
      User.deleteMany({}),
      Branch.deleteMany({}),
      MenuItem.deleteMany({}),
      Order.deleteMany({}),
      Coupon.deleteMany({}),
      TableBooking.deleteMany({})
    ]);

    console.log('[Seed] Inserting Branches...');
    const branches = await Branch.create([
      {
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
        isFastingFaraliActive: false, // Regular menu active by default
        mealSlots: {
          breakfast: { start: '07:00', end: '11:00', enabled: true },
          lunch: { start: '11:30', end: '15:30', enabled: true },
          snacks: { start: '16:00', end: '18:30', enabled: true },
          dinner: { start: '19:00', end: '22:30', enabled: true }
        },
        activeVisitorsCount: 14,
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
            tables: Array.from({ length: 10 }, (_, i) => ({
              tableNumber: `Table ${i + 1}`,
              capacity: 4
            }))
          },
          {
            name: '2nd Floor',
            floorNumber: 2,
            tableCount: 15,
            defaultCapacity: 6,
            tableStart: 11,
            tableEnd: 25,
            tables: Array.from({ length: 15 }, (_, i) => ({
              tableNumber: `Table ${i + 11}`,
              capacity: 6
            }))
          }
        ],
        isActive: true
      },
      {
        name: 'Premvati - Shahibaug Mandir',
        code: 'PRM-SHB-02',
        city: 'Ahmedabad',
        state: 'Gujarat',
        address: 'Near Swaminarayan Temple, Shahibaug, Ahmedabad',
        contactNumber: '+91 79 2562 0002',
        location: {
          type: 'Point',
          coordinates: [72.5931, 23.0583]
        },
        isFastingFaraliActive: true, // Farali active today for Ekadashi demo!
        mealSlots: {
          breakfast: { start: '07:00', end: '11:00', enabled: true },
          lunch: { start: '11:30', end: '15:30', enabled: true },
          snacks: { start: '16:00', end: '18:30', enabled: true },
          dinner: { start: '19:00', end: '22:30', enabled: true }
        },
        activeVisitorsCount: 22,
        totalTables: 30,
        isActive: true
      },
      {
        name: 'Premvati - Adajan',
        code: 'PRM-ADJ-01',
        city: 'Surat',
        state: 'Gujarat',
        address: 'BAPS Sankul, Prime Road, Adajan, Surat',
        contactNumber: '+91 261 278 0003',
        location: {
          type: 'Point',
          coordinates: [72.7933, 21.1959]
        },
        isFastingFaraliActive: false,
        totalTables: 20,
        isActive: true
      },
      {
        name: 'Premvati - Kalawad Road',
        code: 'PRM-KLW-01',
        city: 'Rajkot',
        state: 'Gujarat',
        address: 'Opposite BAPS Swaminarayan Mandir, Kalawad Road, Rajkot',
        contactNumber: '+91 281 245 0004',
        location: {
          type: 'Point',
          coordinates: [70.7677, 22.2812]
        },
        isFastingFaraliActive: false,
        totalTables: 18,
        isActive: true
      }
    ]);

    const sghBranch = branches[0];
    const shbBranch = branches[1];
    const suratBranch = branches[2];

    console.log('[Seed] Inserting Administrative and Staff Users...');
    const superAdmin = await User.create({
      name: 'Pramukh Admin',
      email: 'admin@premvati.com',
      password: 'Admin@123',
      phone: '+91 9898000001',
      role: ROLES.SUPER_ADMIN
    });

    const cashierSGH = await User.create({
      name: 'Ramesh Patel (Cashier SG)',
      email: 'cashier.sg@premvati.com',
      password: 'Cashier@123',
      phone: '+91 9898000002',
      role: ROLES.CASHIER,
      branchId: sghBranch._id
    });

    const cashierGeneric = await User.create({
      name: 'Premvati Cashier (General)',
      email: 'cashier@premvati.com',
      password: 'Cashier@123',
      phone: '+91 9898000010',
      role: ROLES.CASHIER,
      branchId: sghBranch._id
    });

    const chefSGH = await User.create({
      name: 'Chef Bhavesh Maharaj',
      email: 'chef.sg@premvati.com',
      password: 'Chef@123',
      phone: '+91 9898000003',
      role: ROLES.CHEF,
      branchId: sghBranch._id
    });

    const chefGeneric = await User.create({
      name: 'Premvati Head Chef',
      email: 'chef@premvati.com',
      password: 'Chef@123',
      phone: '+91 9898000011',
      role: ROLES.CHEF,
      branchId: sghBranch._id
    });

    const cashierSurat = await User.create({
      name: 'Jignesh Shah (Cashier Surat)',
      email: 'cashier.surat@premvati.com',
      password: 'Cashier@123',
      phone: '+91 9898000004',
      role: ROLES.CASHIER,
      branchId: suratBranch._id
    });

    const demoCustomer = await User.create({
      name: 'Harshil Mehta',
      email: 'customer@premvati.com',
      phone: '+91 9825012345',
      password: 'Password@123',
      role: ROLES.CUSTOMER,
      isEmailVerified: true
    });

    console.log('[Seed] Inserting Sattvic & Farali Menu Items...');
    const menuItems = await MenuItem.create([
      // Regular Dishes
      {
        name: 'Premvati Special Gujarati Thali',
        description: 'Complete sattvic platter: 2 Seasonal Shaak, Kathor, Gujarati Dal, Kadhi, 4 Phulka Rotli, Basmati Rice, Farsan, Sweet Shrikhand, Pickle & Papad.',
        category: 'Thali & Platters',
        price: 220,
        branchId: null, // Global
        isFarali: false,
        mealSlots: [MEAL_SLOTS.LUNCH, MEAL_SLOTS.DINNER],
        isAvailable: true,
        imageUrl: '/uploads/dishes/gujarati_thali.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 12,
        addOns: [
          { name: 'Extra Pure Desi Ghee', price: 30, isRequired: false },
          { name: 'Extra Shrikhand Katori', price: 40, isRequired: false },
          { name: 'Extra Phulka Roti (2 pcs)', price: 25, isRequired: false }
        ],
        rating: 4.9
      },
      {
        name: 'Kathiyawadi Vagharli Khichdi & Kadhi',
        description: 'Comforting, aromatic slow-cooked rice and moong dal tempered with cumin, cloves, and whole spices. Served with sweet-tangy hot kadhi.',
        category: 'Rice & Khichdi',
        price: 160,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/vagharli_khichdi_kadhi.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 10,
        addOns: [
          { name: 'Extra Desi Ghee Drizzle', price: 25, isRequired: false },
          { name: 'Roasted Masala Papad', price: 20, isRequired: false },
          { name: 'Garlic-free Athano Pickle', price: 15, isRequired: false }
        ],
        rating: 4.8
      },
      {
        name: 'Surati Khaman & Dhokla Combo',
        description: 'Mouth-watering steamed gram flour delicacy, soft & spongy, seasoned with mustard seeds, green chilies, and fresh coriander leaves.',
        category: 'Snacks & Farsan',
        price: 120,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.BREAKFAST, MEAL_SLOTS.SNACKS, MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/khaman_dhokla.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 8,
        addOns: [
          { name: 'Extra Papaya Sambharo', price: 15, isRequired: false },
          { name: 'Spicy Kadhi Dip', price: 20, isRequired: false }
        ],
        rating: 4.7
      },
      {
        name: 'Crispy Swaminarayan Handvo',
        description: 'Traditional Gujarati baked savory cake made from mixed lentils, sesame seeds, and bottle gourd with golden crunchy crust.',
        category: 'Snacks & Farsan',
        price: 140,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.BREAKFAST, MEAL_SLOTS.SNACKS],
        isAvailable: true,
        imageUrl: '/uploads/dishes/handvo.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 15,
        addOns: [
          { name: 'Extra Green Mint Chutney', price: 15, isRequired: false },
          { name: 'Dollop of White Butter (Makhan)', price: 30, isRequired: false }
        ],
        rating: 4.8
      },
      {
        name: 'Shahi Kaju Curry with 3 Butter Tawa Roti',
        description: 'Roasted cashew nuts simmered in rich creamy mawa and tomato-melon seed sattvic gravy without onion or garlic.',
        category: 'Curries & Breads',
        price: 260,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.LUNCH, MEAL_SLOTS.DINNER],
        isAvailable: true,
        imageUrl: '/uploads/dishes/kaju_curry.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 16,
        addOns: [
          { name: 'Extra Roasted Kaju (50g)', price: 60, isRequired: false },
          { name: 'Extra Butter Tawa Roti (2 pcs)', price: 30, isRequired: false }
        ],
        rating: 4.9
      },
      {
        name: 'Kesar Mohanthal (200g)',
        description: 'Authentic royal Gujarati sweet made with roasted coarse besan, generous amounts of desi ghee, infused with saffron and pistachios.',
        category: 'Sweets & Desserts',
        price: 140,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/mohanthal.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 5,
        addOns: [],
        rating: 5.0
      },
      {
        name: 'Chilled Masala Chas (Buttermilk)',
        description: 'Fresh churned cooling spiced buttermilk infused with dry roasted cumin powder and rock salt.',
        category: 'Beverages',
        price: 30,
        branchId: null,
        isFarali: false,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/masala_chas.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 3,
        addOns: [],
        rating: 4.8
      },

      // Farali (Fasting / Ekadashi) Dishes
      {
        name: 'Farali Sabudana Khichdi',
        description: 'Delicately soaked sago pearls gently tossed with roasted crushed peanuts, cumin, ginger, green chilies, and sendha namak in pure ghee.',
        category: 'Farali Specials',
        price: 130,
        branchId: null,
        isFarali: true, // STRICTLY FARALI
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/sabudana_khichdi.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 10,
        addOns: [
          { name: 'Sweet Farali Dahi / Curd', price: 25, isRequired: false },
          { name: 'Extra Crushed Peanuts (Singdana)', price: 20, isRequired: false },
          { name: 'Green Farali Chutney', price: 15, isRequired: false }
        ],
        rating: 4.9
      },
      {
        name: 'Golden Farali Pattice (3 Pcs)',
        description: 'Crisp golden patties with mashed potato outer crust, stuffed with seasoned fresh grated coconut, raisins, cashews, and dates.',
        category: 'Farali Specials',
        price: 110,
        branchId: null,
        isFarali: true,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/farali_pattice.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 12,
        addOns: [
          { name: 'Sweet Date-Tamarind Farali Chutney', price: 15, isRequired: false },
          { name: 'Spicy Green Coconut Dip', price: 15, isRequired: false }
        ],
        rating: 4.9
      },
      {
        name: 'Moraiyo & Farali Kadhi Combo',
        description: 'Wholesome barnyard millet (Samo rice) cooked to fluffy perfection, served with sweet-savory singhare ki kadhi made with fresh curd and rock salt.',
        category: 'Farali Specials',
        price: 150,
        branchId: null,
        isFarali: true,
        mealSlots: [MEAL_SLOTS.LUNCH, MEAL_SLOTS.DINNER],
        isAvailable: true,
        imageUrl: '/uploads/dishes/moraiyo_kadhi.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 10,
        addOns: [
          { name: 'Extra Desi Ghee', price: 30, isRequired: false },
          { name: 'Farali Potato Sukhi Bhaji', price: 35, isRequired: false }
        ],
        rating: 4.8
      },
      {
        name: 'Crunchy Farali Sabudana Vada (4 Pcs)',
        description: 'Golden fried deep-brown sago and potato cutlets with crunchy peanut coating, served with sweet curd and coriander dip.',
        category: 'Farali Specials',
        price: 120,
        branchId: null,
        isFarali: true,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/sabudana_vada.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 12,
        addOns: [
          { name: 'Sweet Curd Bowl', price: 25, isRequired: false }
        ],
        rating: 4.8
      },
      {
        name: 'Creamy Moraiya Kheer',
        description: 'Festive fasting dessert made with slow-simmered barnyard millet in whole milk, flavored with cardamom, saffron, and slivered almonds.',
        category: 'Farali Specials',
        price: 90,
        branchId: null,
        isFarali: true,
        mealSlots: [MEAL_SLOTS.ALL_DAY],
        isAvailable: true,
        imageUrl: '/uploads/dishes/moraiya_kheer.jpg',
        dietaryType: 'VEG',
        preparationTimeMinutes: 5,
        addOns: [],
        rating: 5.0
      }
    ]);

    console.log('[Seed] Inserting Promotional Coupons...');
    await Coupon.create([
      {
        code: 'PREMVATI50',
        description: '50% OFF up to ₹150 on your sattvic meal feast',
        discountType: 'PERCENTAGE',
        discountValue: 50,
        minOrderAmount: 200,
        maxDiscountAmount: 150,
        isActive: true
      },
      {
        code: 'FARALI20',
        description: 'Special 20% OFF on all Ekadashi & Farali items',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        minOrderAmount: 150,
        maxDiscountAmount: 100,
        isActive: true
      },
      {
        code: 'WELCOME100',
        description: 'Flat ₹100 discount on first order above ₹300',
        discountType: 'FLAT',
        discountValue: 100,
        minOrderAmount: 300,
        maxDiscountAmount: 100,
        isActive: true
      }
    ]);

    console.log('[Seed] Inserting Sample Live Orders for KDS, Cashier & Analytics...');
    const thaliItem = menuItems[0];
    const khichdiItem = menuItems[1];
    const khamanItem = menuItems[2];
    const kajuCurryItem = menuItems[4];

    // Order 1: RECEIVED (Kitchen ticket queue)
    await Order.create({
      orderNumber: 'PRM-SGH-20261019-1001',
      branchId: sghBranch._id,
      customerId: demoCustomer._id,
      customerName: 'Harshil Mehta',
      customerPhone: '+91 9825012345',
      orderType: ORDER_TYPE.DINE_IN,
      tableNumber: 'Table 4',
      items: [
        {
          menuItemId: thaliItem._id,
          name: thaliItem.name,
          price: thaliItem.price,
          quantity: 2,
          selectedAddOns: [{ name: 'Extra Pure Desi Ghee', price: 30 }],
          itemTotal: 500,
          specialInstructions: 'Please make dal sweet, typical Kathiyawadi style.',
          isAppended: false
        },
        {
          menuItemId: khamanItem._id,
          name: khamanItem.name,
          price: khamanItem.price,
          quantity: 1,
          selectedAddOns: [],
          itemTotal: 120,
          specialInstructions: 'Extra mustard seed tadka if possible.'
        }
      ],
      subtotal: 620,
      discountAmount: 100,
      taxAmount: 26,
      deliveryFee: 0,
      totalAmount: 546,
      couponCode: 'WELCOME100',
      status: ORDER_STATUS.RECEIVED,
      paymentStatus: PAYMENT_STATUS.PAID,
      paymentMethod: PAYMENT_METHOD.UPI,
      statusTimeline: [
        {
          status: ORDER_STATUS.RECEIVED,
          timestamp: new Date(Date.now() - 6 * 60 * 1000),
          note: 'Order placed by customer via mobile app'
        }
      ]
    });

    // Order 2: PREPARING (In kitchen queue)
    await Order.create({
      orderNumber: 'PRM-SGH-20261019-1002',
      branchId: sghBranch._id,
      cashierId: cashierSGH._id,
      customerName: 'Sanjaybhai Vora',
      customerPhone: '+91 9426011122',
      orderType: ORDER_TYPE.DINE_IN,
      tableNumber: 'Table 7',
      items: [
        {
          menuItemId: kajuCurryItem._id,
          name: kajuCurryItem.name,
          price: kajuCurryItem.price,
          quantity: 1,
          selectedAddOns: [{ name: 'Extra Roasted Kaju (50g)', price: 60 }],
          itemTotal: 320,
          specialInstructions: 'Mild spices, extra cream'
        },
        {
          menuItemId: khichdiItem._id,
          name: khichdiItem.name,
          price: khichdiItem.price,
          quantity: 1,
          selectedAddOns: [{ name: 'Extra Desi Ghee Drizzle', price: 25 }],
          itemTotal: 185
        }
      ],
      subtotal: 505,
      taxAmount: 25.25,
      totalAmount: 530.25,
      status: ORDER_STATUS.PREPARING,
      paymentStatus: PAYMENT_STATUS.PAID,
      paymentMethod: PAYMENT_METHOD.CASH,
      isWalkIn: true,
      statusTimeline: [
        {
          status: ORDER_STATUS.RECEIVED,
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          note: 'Walk-in order created by Cashier'
        },
        {
          status: ORDER_STATUS.PREPARING,
          timestamp: new Date(Date.now() - 10 * 60 * 1000),
          note: 'Chef started preparation'
        }
      ]
    });

    // Order 3: READY_FOR_PICKUP (Waiting for service/pickup)
    await Order.create({
      orderNumber: 'PRM-SGH-20261019-1003',
      branchId: sghBranch._id,
      customerName: 'Pritiben Trivedi',
      orderType: ORDER_TYPE.TAKEAWAY,
      items: [
        {
          menuItemId: thaliItem._id,
          name: thaliItem.name,
          price: thaliItem.price,
          quantity: 1,
          selectedAddOns: [],
          itemTotal: 220
        }
      ],
      subtotal: 220,
      taxAmount: 11,
      totalAmount: 231,
      status: ORDER_STATUS.READY_FOR_PICKUP,
      paymentStatus: PAYMENT_STATUS.PAID,
      paymentMethod: PAYMENT_METHOD.UPI,
      statusTimeline: [
        {
          status: ORDER_STATUS.RECEIVED,
          timestamp: new Date(Date.now() - 25 * 60 * 1000)
        },
        {
          status: ORDER_STATUS.PREPARING,
          timestamp: new Date(Date.now() - 20 * 60 * 1000)
        },
        {
          status: ORDER_STATUS.READY_FOR_PICKUP,
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          note: 'Packed and waiting at takeaway counter'
        }
      ]
    });

    // Sample Table Booking
    await TableBooking.create({
      branchId: sghBranch._id,
      customerId: demoCustomer._id,
      customerName: 'Harshil Mehta',
      customerPhone: '+91 9825012345',
      customerEmail: 'customer@premvati.com',
      guestCount: 6,
      bookingDate: new Date().toISOString().slice(0, 10),
      timeSlot: '20:00',
      tableNumber: 'Table 12',
      specialRequests: 'Family gathering, please keep high chair ready.'
    });

    console.log('\n=============================================================');
    console.log('✅ PREMVATI DATABASE SEEDED SUCCESSFULLY! ✅');
    console.log('=============================================================');
    console.log('🔑 SUPER ADMIN LOGIN:');
    console.log('   Email:    admin@premvati.com');
    console.log('   Password: Admin@123');
    console.log('-------------------------------------------------------------');
    console.log('👨‍💼 CASHIER LOGIN (SG Highway):');
    console.log('   Email:    cashier.sg@premvati.com');
    console.log('   Password: Cashier@123');
    console.log('-------------------------------------------------------------');
    console.log('👨‍🍳 CHEF LOGIN (SG Highway):');
    console.log('   Email:    chef.sg@premvati.com');
    console.log('   Password: Chef@123');
    console.log('-------------------------------------------------------------');
    console.log('📱 CUSTOMER OTP LOGIN:');
    console.log('   Email:    customer@premvati.com');
    console.log('   OTP Code: 123456 (or dynamic OTP logged in terminal)');
    console.log('=============================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error] Failed to populate seed data:', err);
    process.exit(1);
  }
};

seedData();
