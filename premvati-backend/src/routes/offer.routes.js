const express = require('express');
const router = express.Router();
const Coupon = require('../entities/Coupon');
const MenuItem = require('../entities/MenuItem');

const WEEKLY_SPECIAL_OFFERS = [
  {
    dayIndex: 0,
    dayName: 'Sunday',
    dayLabel: 'Ravivar Swaminarayan Mahotsav',
    tagline: 'Grand Sunday Family Dining Celebration',
    title: 'Ravivar Swaminarayan Mahotsav',
    discountHighlight: '15% OFF',
    couponCode: 'RAVIVAR15',
    description: 'Celebrate Sunday with your family! Enjoy 15% discount on our authentic Premvati Special Gujarati Thali and complete sattvic meals.',
    minOrderAmount: 0,
    discountAmount: 15,
    discountType: 'PERCENTAGE',
    featuredDish: 'Premvati Special Gujarati Thali',
    imageUrl: '/uploads/dishes/gujarati_thali.jpg',
    badge: 'SUNDAY SPECIAL',
    validity: 'Valid all day Sunday on Dine-In & Takeaway'
  },
  {
    dayIndex: 1,
    dayName: 'Monday',
    dayLabel: 'Somvar Mahadev Farali Feast',
    tagline: 'Fasting & Farali Delight',
    title: 'Somvar Mahadev Special',
    discountHighlight: '10% OFF',
    couponCode: 'SOMVAR10',
    description: 'Special 10% discount on Farali delicacies including Sabudana Khichdi, Farali Pattice, and Moraiya Kheer.',
    minOrderAmount: 0,
    discountAmount: 10,
    discountType: 'PERCENTAGE',
    featuredDish: 'Farali Sabudana Khichdi',
    imageUrl: '/uploads/dishes/sabudana_khichdi.jpg',
    badge: 'MONDAY SPECIAL',
    validity: 'Valid on all Farali items today'
  },
  {
    dayIndex: 2,
    dayName: 'Tuesday',
    dayLabel: 'Mangalwar Chilled Chas Treat',
    tagline: 'Cooling Refreshment Combo',
    title: 'Mangalwar Khichdi & Chas Utsav',
    discountHighlight: '5% OFF',
    couponCode: 'MANGAL5',
    description: 'Get 5% discount on our Chilled Masala Chas (Buttermilk), Vagharli Khichdi and kadhi combos today!',
    minOrderAmount: 0,
    discountAmount: 5,
    discountType: 'PERCENTAGE',
    featuredDish: 'Chilled Masala Chas (Buttermilk)',
    imageUrl: '/uploads/dishes/masala_chas.jpg',
    badge: 'TUESDAY SPECIAL',
    validity: 'Valid today on all orders'
  },
  {
    dayIndex: 3,
    dayName: 'Wednesday',
    dayLabel: 'Budhwar Surati Farsan Mela',
    tagline: 'Live Steamed Gujarati Delicacies',
    title: 'Budhwar Surati Farsan Feast',
    discountHighlight: '10% OFF',
    couponCode: 'BUDHWAR10',
    description: '10% discount on freshly steamed Surati Khaman, Dhokla, and Crispy Swaminarayan Handvo platters.',
    minOrderAmount: 0,
    discountAmount: 10,
    discountType: 'PERCENTAGE',
    featuredDish: 'Surati Khaman & Dhokla Combo',
    imageUrl: '/uploads/dishes/khaman_dhokla.jpg',
    badge: 'WEDNESDAY SPECIAL',
    validity: 'Valid on Snacks & Farsan today'
  },
  {
    dayIndex: 4,
    dayName: 'Thursday',
    dayLabel: 'Guruwar Royal Mahaprasad Thali',
    tagline: 'Grand Sattvic Gujarati Feast',
    title: 'Guruwar Royal Thali Day',
    discountHighlight: '15% OFF',
    couponCode: 'GURUWAR15',
    description: 'Experience our signature Premvati Special Gujarati Thali crafted with pure desi ghee at 15% discount.',
    minOrderAmount: 0,
    discountAmount: 15,
    discountType: 'PERCENTAGE',
    featuredDish: 'Premvati Special Gujarati Thali',
    imageUrl: '/uploads/dishes/gujarati_thali.jpg',
    badge: 'THURSDAY SPECIAL',
    validity: 'Valid during Lunch & Dinner hours today'
  },
  {
    dayIndex: 5,
    dayName: 'Friday',
    dayLabel: 'Shukrawar Mohanthal Utsav',
    tagline: 'Pure Desi Ghee Sweet Celebration',
    title: 'Shukrawar Sweet Celebration',
    discountHighlight: '5% OFF',
    couponCode: 'SHUKRA5',
    description: 'Celebrate Friday with 5% discount on traditional Kesar Mohanthal and Moraiya Kheer with any meal order.',
    minOrderAmount: 0,
    discountAmount: 5,
    discountType: 'PERCENTAGE',
    featuredDish: 'Kesar Mohanthal (200g)',
    imageUrl: '/uploads/dishes/mohanthal.jpg',
    badge: 'FRIDAY SPECIAL',
    validity: 'Valid on all Sweets & Desserts today'
  },
  {
    dayIndex: 6,
    dayName: 'Saturday',
    dayLabel: 'Shanivar Shahi Parivar Feast',
    tagline: 'Chef\'s Weekend Curry Special',
    title: 'Shanivar Shahi Kaju Feast',
    discountHighlight: '10% OFF',
    couponCode: 'SHANI10',
    description: 'Enjoy rich Shahi Kaju Curry cooked in cashew cream and butter tawa rotis with 10% discount.',
    minOrderAmount: 0,
    discountAmount: 10,
    discountType: 'PERCENTAGE',
    featuredDish: 'Shahi Kaju Curry with 3 Butter Tawa Roti',
    imageUrl: '/uploads/dishes/kaju_curry.jpg',
    badge: 'SATURDAY SPECIAL',
    validity: 'Valid for Saturday Dine-In & Takeaway'
  }
];

/**
 * GET /api/offers/today
 * Returns today's active daily special offer for Premvati customers
 */
router.get('/today', async (req, res) => {
  try {
    const todayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const offer = WEEKLY_SPECIAL_OFFERS.find(o => o.dayIndex === todayIndex) || WEEKLY_SPECIAL_OFFERS[0];

    // Check if the coupon exists in database to verify active status
    const dbCoupon = await Coupon.findOne({ code: offer.couponCode, isActive: true });

    // Look up the actual dish from database (as added/updated in Cashier Dashboard)
    let dynamicImageUrl = offer.imageUrl;
    try {
      const dbDish = await MenuItem.findOne({
        name: { $regex: new RegExp(offer.featuredDish, 'i') }
      });
      if (dbDish && dbDish.imageUrl && dbDish.imageUrl.trim().length > 0) {
        dynamicImageUrl = dbDish.imageUrl.trim();
      }
    } catch (_) {}

    res.status(200).json({
      success: true,
      offer: {
        ...offer,
        imageUrl: dynamicImageUrl,
        isDbVerified: !!dbCoupon,
        dbCouponDetails: dbCoupon ? {
          minOrderAmount: dbCoupon.minOrderAmount,
          maxDiscountAmount: dbCoupon.maxDiscountAmount,
          discountValue: dbCoupon.discountValue
        } : null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch today\'s special offer: ' + err.message });
  }
});

/**
 * GET /api/offers/daily
 * Returns the complete 7-day weekly special offers schedule
 */
router.get('/daily', (req, res) => {
  res.status(200).json({
    success: true,
    totalOffers: WEEKLY_SPECIAL_OFFERS.length,
    offers: WEEKLY_SPECIAL_OFFERS
  });
});

module.exports = router;

