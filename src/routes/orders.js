import express from 'express';
import crypto from 'crypto';
import { body } from 'express-validator';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { optionalAuth, protect, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { sendMailSafe } from '../utils/mailer.js';

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('customer.name').trim().isLength({ min: 2 }).withMessage('Customer name is required'),
    body('customer.email').isEmail().normalizeEmail().withMessage('Valid customer email is required'),
    body('customer.phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required'),
    body('shippingAddress.line1').trim().notEmpty().withMessage('Street address is required'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
    body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one product is required'),
    body('paymentMethod').isIn(['upi', 'card', 'netbanking', 'cod']).withMessage('Valid payment method required')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { customer, shippingAddress, items, paymentMethod, notes } = req.body;

      // Always verify prices & stock on server
      const productIds = items.map((i) => i.productId);
      const dbProducts = await Product.find({ _id: { $in: productIds }, isActive: true });
      const byId = new Map(dbProducts.map((p) => [p._id.toString(), p]));

      const verifiedItems = [];
      let subtotal = 0;

      for (const reqItem of items) {
        const prod = byId.get(String(reqItem.productId));
        const qty = Math.max(1, Math.min(10, Number(reqItem.qty) || 1));
        if (!prod) {
          return res.status(400).json({ message: 'One or more products are no longer available' });
        }
        if (prod.stock < qty) {
          return res.status(400).json({ message: `Insufficient stock for ${prod.title}` });
        }
        verifiedItems.push({
          productId: prod._id,
          title: prod.title,
          sku: prod.sku,
          price: prod.price,
          qty,
          image: prod.images?.[0]?.src480 || prod.images?.[0]?.url || ''
        });
        subtotal += prod.price * qty;
      }

      const shippingCharge = subtotal >= 25000 ? 0 : 350;
      const grandTotal = subtotal + shippingCharge;
      const dateCode = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const orderNumber = `INS-${dateCode}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      // Atomically decrement stock
      for (const item of verifiedItems) {
        await Product.updateOne({ _id: item.productId, stock: { $gte: item.qty } }, { $inc: { stock: -item.qty } });
      }

      const order = await Order.create({
        orderNumber,
        userId: req.user?._id || null,
        customer,
        shippingAddress,
        items: verifiedItems,
        subtotal,
        shippingCharge,
        discount: 0,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        orderStatus: 'placed',
        notes: notes || ''
      });

      await sendMailSafe({
        to: customer.email,
        subject: `INSOMATE Order Confirmed: ${orderNumber}`,
        text: `Thank you ${customer.name} for ordering with INSOMATE. Order ${orderNumber} total: INR ${grandTotal}.`,
        html: `<p>Thank you <strong>${customer.name}</strong> for ordering with INSOMATE.</p><p>Order ID: <strong>${orderNumber}</strong><br/>Grand Total: <strong>₹${grandTotal.toLocaleString('en-IN')}</strong></p>`
      });

      res.status(201).json({ order });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ userId: req.user._id }, { 'customer.email': req.user.email }]
    }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, requireRole('admin', 'superadmin', 'editor'), async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const update = {};
    if (orderStatus) update.orderStatus = orderStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

export default router;
