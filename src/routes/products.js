import express from 'express';
import { body } from 'express-validator';
import Product from '../models/Product.js';
import { protect, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      brand,
      category,
      minPrice,
      maxPrice,
      processor,
      ram,
      storage,
      condition,
      featured,
      bestDeal,
      includeInactive,
      sort = 'featured',
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }
    if (search) {
      const rx = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { brand: rx }, { processor: rx }, { shortDescription: rx }, { sku: rx }];
    }
    if (brand && brand !== 'All') {
      if (brand === 'Desktop Computers') {
        filter.$or = [{ brand: 'Desktop Computers' }, { deviceType: 'desktop' }];
      } else {
        filter.brand = brand;
      }
    }
    if (category && category !== 'All') {
      filter.categories = category;
    }
    if (processor && processor !== 'All') {
      filter.processorFamily = processor;
    }
    if (ram && ram !== 'All') {
      filter.ramGb = Number(ram);
    }
    if (storage && storage !== 'All') {
      filter.storageGb = Number(storage);
    }
    if (condition && condition !== 'All') {
      filter.conditionGrade = condition;
    }
    if (featured === 'true') filter.featured = true;
    if (bestDeal === 'true') filter.bestDeal = true;

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const sortMap = {
      featured: { featured: -1, createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 }
    };
    const sortBy = sortMap[sort] || sortMap.featured;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, allActive] = await Promise.all([
      Product.find(filter).sort(sortBy).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
      Product.find({ isActive: true }).select('brand processorFamily ramGb storageGb conditionGrade price')
    ]);

    const facets = {
      brands: ['HP', 'Dell', 'Lenovo', 'Acer', 'ASUS', 'Desktop Computers'],
      processors: [...new Set(allActive.map((p) => p.processorFamily))].sort(),
      rams: [...new Set(allActive.map((p) => p.ramGb))].sort((a, b) => a - b),
      storages: [...new Set(allActive.map((p) => p.storageGb))].sort((a, b) => a - b),
      conditions: ['Grade A+', 'Grade A', 'Grade B+'],
      maxCatalogPrice: Math.max(...allActive.map((p) => p.price), 50000)
    };

    res.json({
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1
      },
      facets
    });
  } catch (err) {
    next(err);
  }
});

router.get('/compare', async (req, res, next) => {
  try {
    const ids = String(req.query.ids || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (!ids.length) return res.json({ products: [] });
    const products = await Product.find({ _id: { $in: ids }, isActive: true });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const related = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
      $or: [{ brand: product.brand }, { deviceType: product.deviceType }]
    }).limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  requireRole('admin', 'superadmin', 'editor'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('slug').trim().notEmpty().withMessage('Slug is required'),
    body('sku').trim().notEmpty().withMessage('SKU is required'),
    body('brand').isIn(['HP', 'Dell', 'Lenovo', 'Acer', 'ASUS', 'Desktop Computers']),
    body('processor').trim().notEmpty(),
    body('ram').trim().notEmpty(),
    body('storage').trim().notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('originalPrice').isFloat({ min: 0 }),
    body('stock').isInt({ min: 0 })
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const product = await Product.create(req.body);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id', protect, requireRole('admin', 'superadmin', 'editor'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, requireRole('admin', 'superadmin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
