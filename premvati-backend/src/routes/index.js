const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const branchRoutes = require('./branch.routes');
const menuRoutes = require('./menu.routes');
const orderRoutes = require('./order.routes');
const analyticsRoutes = require('./analytics.routes');
const paymentRoutes = require('./payment.routes');
const offerRoutes = require('./offer.routes');

const fs = require('fs');
const path = require('path');

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    platform: 'Premvati Multi-Branch Food Ordering & Management System',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Image Upload Endpoint (Dish photos, branch photos)
router.post('/upload', (req, res) => {
  try {
    const { imageBase64, filename } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ success: false, message: 'Image base64 data is required.' });
    }
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    const safeName = `dish_${Date.now()}_${(filename || 'image.jpg').replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, safeName), buffer);
    const host = req.get('host') || 'localhost:5000';
    const protocol = req.protocol || 'http';
    const fullUrl = `${protocol}://${host}/uploads/${safeName}`;
    res.status(201).json({
      success: true,
      url: fullUrl,
      relativePath: `/uploads/${safeName}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save uploaded image: ' + err.message });
  }
});

router.use('/auth', authRoutes);
router.use('/branches', branchRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/payments', paymentRoutes);
router.use('/offers', offerRoutes);

module.exports = router;
