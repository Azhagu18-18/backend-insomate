import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:5000';

async function req(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}

console.log('1. Checking public API & SEO endpoints...');
const health = await req('/api/health');
assert.equal(health.status, 200);
assert.equal(health.data.status, 'ok');

const products = await req('/api/products?limit=50');
assert.equal(products.status, 200);
assert.ok(products.data.products.length >= 8, 'Expected at least 8 products');

// Verify all 17 supplied product photos are referenced across product galleries & exist on disk
const inv = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'seed/assetInventory.json'), 'utf-8'));
assert.equal(inv.length, 17, 'Expected 17 items in asset inventory');
const usedUrls = new Set();
for (const p of products.data.products) {
  for (const img of p.images) {
    usedUrls.add(img.url);
    assert.ok(fs.existsSync(path.resolve(process.cwd(), '../client/public', img.url.slice(1))), `Missing image: ${img.url}`);
  }
}
for (const item of inv) {
  assert.ok(usedUrls.has(item.canonicalJpg), `Unused supplied photo: ${item.canonicalJpg}`);
}
console.log(`   Verified all 17/17 supplied product photos are actively used and exist on disk.`);

// Verify invoice image is NOT exposed in client/public
const publicFiles = fs.readdirSync(path.resolve(process.cwd(), '../client/public/assets/brand'));
assert.ok(!publicFiles.some((f) => f.includes('21.23.56') || f.includes('invoice')), 'Invoice must not be in public');

const categories = await req('/api/categories');
assert.equal(categories.status, 200);
assert.equal(categories.data.categories.length, 6);

const courses = await req('/api/courses');
assert.equal(courses.status, 200);
assert.equal(courses.data.courses.length, 2);

const reviews = await req('/api/reviews');
assert.equal(reviews.status, 200);
assert.equal(reviews.data.isDemoMode, true);
assert.ok(reviews.data.reviews.length >= 6);

const sitemap = await req('/sitemap.xml');
assert.equal(sitemap.status, 200);
assert.ok(sitemap.data.includes('/laptops/dell-latitude-7410-16gb-512gb'));

const robots = await req('/robots.txt');
assert.equal(robots.status, 200);
assert.ok(robots.data.includes('Sitemap:'));

const ssrProd = await req('/laptops/dell-latitude-7410-16gb-512gb');
assert.equal(ssrProd.status, 200);
assert.ok(ssrProd.data.includes('"@type":"Product"'), 'Expected Product JSON-LD in SSR HTML');

console.log('2. Checking RBAC & Security...');
const unauthAdmin = await req('/api/admin/analytics');
assert.equal(unauthAdmin.status, 401);

const custLogin = await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'customer@insomate.com', password: 'Customer#2026' })
});
assert.equal(custLogin.status, 200);
const custAdmin = await req('/api/admin/analytics', {
  headers: { Authorization: `Bearer ${custLogin.data.token}` }
});
assert.equal(custAdmin.status, 403);

const adminLogin = await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'admin@insomate.com', password: 'InsomateAdmin#2026' })
});
assert.equal(adminLogin.status, 200);
const adminAnalytics = await req('/api/admin/analytics', {
  headers: { Authorization: `Bearer ${adminLogin.data.token}` }
});
assert.equal(adminAnalytics.status, 200);
assert.ok(adminAnalytics.data.metrics.totalProducts >= 8);

// Test NoSQL injection sanitization on login
const nosqlAttempt = await req('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: { $ne: null }, password: { $ne: null } })
});
assert.equal(nosqlAttempt.status, 400);

console.log('3. Checking Course Enquiry submission...');
const enqRes = await req('/api/enquiries', {
  method: 'POST',
  body: JSON.stringify({
    type: 'course',
    name: 'Test Student',
    email: 'student.test@example.com',
    phone: '9876543210',
    college: 'PSG College',
    courseSlug: 'seo-training',
    message: 'Interested in evening batch'
  })
});
assert.equal(enqRes.status, 201);

console.log('ALL API, ASSET, SEO & SECURITY CHECKS PASSED!');
