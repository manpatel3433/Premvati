const paymentService = require('../services/payment.service');

class PaymentController {
  async getPublicKey(req, res, next) {
    try {
      const info = paymentService.getPublicKey();
      res.status(200).json({
        success: true,
        ...info
      });
    } catch (err) {
      next(err);
    }
  }

  async createRazorpayOrder(req, res, next) {
    try {
      const { orderId, amount, customerName, customerPhone } = req.body;
      const order = await paymentService.createRazorpayOrder({
        orderId,
        amount,
        customerName: customerName || (req.user ? req.user.name : undefined),
        customerPhone: customerPhone || (req.user ? req.user.phone : undefined)
      });

      res.status(200).json({
        success: true,
        message: 'Razorpay order created successfully.',
        ...order
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyPayment(req, res, next) {
    try {
      const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
      const result = await paymentService.verifyPayment({
        orderId,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      });

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully. Order marked as PAID.',
        ...result
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new PaymentController();
