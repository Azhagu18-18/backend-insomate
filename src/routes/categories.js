import express from 'express';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const [categories, products] = await Promise.all([
      Category.find().sort({ sortOrder: 1, name: 1 }),
      Product.find({ isActive: true }).select('brand deviceType categories')
    ]);

    const enriched = categories.map((cat) => {
      const count = products.filter(
        (p) =>
          p.brand === cat.name ||
          (cat.name === 'Desktop Computers' && p.deviceType === 'desktop') ||
          (p.categories || []).includes(cat.name)
      ).length;
      return { ...cat.toObject(), productCount: count };
    });

    res.json({ categories: enriched });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, requireRole('admin', 'superadmin'), async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
