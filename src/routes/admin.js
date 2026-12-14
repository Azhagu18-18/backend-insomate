import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Enquiry from '../models/Enquiry.js';
import Course from '../models/Course.js';
import { protect, requireRole } from '../middleware/auth.js';
import { uploadSingleImage, storeUploadedImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/analytics', protect, requireRole('admin', 'superadmin', 'editor'), async (_req, res, next) => {
  try {
    const [
      orders,
      totalCustomers,
      totalProducts,
      totalCourses,
      courseEnquiriesCount,
      contactEnquiriesCount,
      lowStockProducts
    ] = await Promise.all([
      Order.find().sort({ createdAt: -1 }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Course.countDocuments(),
      Enquiry.countDocuments({ type: 'course' }),
      Enquiry.countDocuments({ type: 'contact' }),
      Product.find({ stock: { $lte: 5 } }).select('title sku stock brand')
    ]);

    const nonCancelled = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const totalSalesUnits = nonCancelled.reduce(
      (sum, o) => sum + (o.items || []).reduce((acc, i) => acc + (i.qty || 0), 0),
      0
    );

    const statusBreakdown = orders.reduce((acc, o) => {
      acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1;
      return acc;
    }, {});

    res.json({
      metrics: {
        totalSales: totalSalesUnits,
        totalOrders: orders.length,
        totalCustomers,
        totalProducts,
        totalCourses,
        totalRevenue,
        courseEnquiries: courseEnquiriesCount,
        contactEnquiries: contactEnquiriesCount
      },
      statusBreakdown,
      lowStockProducts,
      recentOrders: orders.slice(0, 8)
    });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', protect, requireRole('admin', 'superadmin'), async (_req, res, next) => {
  try {
    const [users, orders] = await Promise.all([
      User.find().select('-passwordHash').sort({ createdAt: -1 }),
      Order.find().select('userId customer.email grandTotal')
    ]);

    const enriched = users.map((u) => {
      const userOrders = orders.filter(
        (o) => String(o.userId) === String(u._id) || o.customer?.email === u.email
      );
      const totalSpent = userOrders.reduce((s, o) => s + (o.grandTotal || 0), 0);
      return {
        ...u.toObject(),
        orderCount: userOrders.length,
        totalSpent
      };
    });

    res.json({ users: enriched });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/role', protect, requireRole('superadmin', 'admin'), async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const allowedRoles = ['customer', 'editor', 'admin'];
    const update = {};
    if (role && allowedRoles.includes(role)) update.role = role;
    if (typeof isActive === 'boolean') update.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post('/upload', protect, requireRole('admin', 'superadmin', 'editor'), uploadSingleImage, async (req, res, next) => {
  try {
    const uploaded = await storeUploadedImage(req.file);
    res.status(201).json(uploaded);
  } catch (err) {
    next(err);
  }
});

export default router;
