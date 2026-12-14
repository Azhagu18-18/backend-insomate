import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import fs from 'fs';

import { mongoSanitizeMiddleware, apiLimiter } from './middleware/security.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { ensureSeeded } from './seed/seedData.js';

import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import orderRoutes from './routes/orders.js';
import courseRoutes from './routes/courses.js';
import enquiryRoutes from './routes/enquiries.js';
import reviewRoutes from './routes/reviews.js';
import contentRoutes from './routes/content.js';
import adminRoutes from './routes/admin.js';
import seoRoutes from './routes/seo.js';
import Product from './models/Product.js';
import Course from './models/Course.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false
  })
);
app.use(compression());

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error('CORS origin not allowed'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(mongoSanitizeMiddleware);

// Static uploaded images (local fallback when Cloudinary is unset)
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'insomate-api',
    dbState: mongoose.connection.readyState
  });
});

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/', seoRoutes);

// Production SSR-SEO Meta Injection + Prerendered Snapshot Serving
const clientDist = path.resolve(process.cwd(), '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));

  app.get('/{*splat}', async (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    try {
      const indexPath = path.join(clientDist, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf-8');
      const baseUrl = process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`;

      let title = 'INSOMATE — Internationally Sourced Enterprise Laptops & Digital Academy';
      let description =
        'INSOMATE delivers multi-stage inspected HP EliteBook, Dell Latitude, and OptiPlex systems alongside practical SEO & Digital Marketing training for college students.';
      let canonical = `${baseUrl}${req.path === '/' ? '' : req.path}`;
      let extraJsonLd = '';

      if (req.path.startsWith('/laptops/')) {
        const slug = req.path.replace('/laptops/', '').split('/')[0];
        const p = await Product.findOne({ slug, isActive: true });
        if (p) {
          title = `${p.title} | INSOMATE`;
          description = p.shortDescription || description;
          const ld = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: p.title,
            sku: p.sku,
            brand: { '@type': 'Brand', name: p.brand },
            description,
            image: p.images?.[0]?.src960 ? `${baseUrl}${p.images[0].src960}` : undefined,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: p.price,
              availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              url: canonical
            }
          };
          extraJsonLd = `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
        }
      } else if (req.path.startsWith('/academy')) {
        title = 'INSOMATE Digital Academy — SEO & Digital Marketing Training for College Students';
        description =
          'Practical SEO and Digital Marketing career courses for college students in Coimbatore & online: Search Console, GA4, Google Ads, Meta Ads, and live audits.';
        const slug = req.path.replace('/academy/', '').split('/')[0];
        const c = slug && slug !== 'academy' ? await Course.findOne({ slug, isActive: true }) : null;
        if (c) {
          title = `${c.title} | INSOMATE Digital Academy`;
          description = c.summary;
        }
      }

      html = html
        .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
        .replace(/<meta name="description" content=".*?"\s*\/>/, `<meta name="description" content="${description.replace(/"/g, '&quot;')}" />`)
        .replace('</head>', `<link rel="canonical" href="${canonical}" />\n${extraJsonLd}\n</head>`);

      res.type('text/html').send(html);
    } catch (err) {
      next(err);
    }
  });
}

app.use('/api', notFoundHandler);
app.use(errorHandler);

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  await ensureSeeded(false);
  console.log('Database seed check complete');
  app.listen(PORT, () => {
    console.log(`INSOMATE API server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
