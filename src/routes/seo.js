import express from 'express';
import Product from '../models/Product.js';
import Course from '../models/Course.js';

const router = express.Router();

router.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /checkout',
      'Disallow: /api/',
      `Sitemap: ${baseUrl}/sitemap.xml`
    ].join('\n')
  );
});

router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const baseUrl = process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`;
    const [products, courses] = await Promise.all([
      Product.find({ isActive: true }).select('slug updatedAt'),
      Course.find({ isActive: true }).select('slug updatedAt')
    ]);

    const staticUrls = [
      { loc: '/', priority: '1.0', changefreq: 'daily' },
      { loc: '/laptops', priority: '0.9', changefreq: 'daily' },
      { loc: '/categories', priority: '0.8', changefreq: 'weekly' },
      { loc: '/academy', priority: '0.9', changefreq: 'weekly' },
      { loc: '/about', priority: '0.7', changefreq: 'monthly' },
      { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
      { loc: '/compare', priority: '0.6', changefreq: 'weekly' }
    ];

    const dynamicUrls = [
      ...products.map((p) => ({
        loc: `/laptops/${p.slug}`,
        priority: '0.85',
        changefreq: 'weekly',
        lastmod: p.updatedAt?.toISOString()
      })),
      ...courses.map((c) => ({
        loc: `/academy/${c.slug}`,
        priority: '0.85',
        changefreq: 'weekly',
        lastmod: c.updatedAt?.toISOString()
      }))
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...dynamicUrls]
  .map(
    (u) => `  <url>
    <loc>${baseUrl}${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    next(err);
  }
});

export default router;
