import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ROOT = 'c:/Users/USER/Downloads/InsoMate';
const RAW_LAPTOPS = path.join(ROOT, 'supplied_assets/laptops');
const RAW_BRAND = path.join(ROOT, 'supplied_assets/brand');
const OUT_PRODUCTS = path.join(ROOT, 'client/public/assets/products');
const OUT_BRAND = path.join(ROOT, 'client/public/assets/brand');
const SEED_DIR = path.join(ROOT, 'server/seed');

fs.mkdirSync(OUT_PRODUCTS, { recursive: true });
fs.mkdirSync(OUT_BRAND, { recursive: true });
fs.mkdirSync(SEED_DIR, { recursive: true });

const PRODUCT_MAP = [
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.00.jpeg',
    slug: 'dell-latitude-5290-keyboard',
    productGroup: 'dell-latitude-5290',
    brand: 'Dell',
    role: 'Keyboard Deck & Intel Core i5 8th Gen Badge',
    alt: 'Dell Latitude 5290 keyboard deck with Intel Core i5 8th Gen badge and precision touchpad'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.03.jpeg',
    slug: 'hp-elitebook-chassis-hinge',
    productGroup: 'hp-elitebook-840',
    brand: 'HP',
    role: 'Rear Vent Grille & Silver Lid Detail',
    alt: 'HP EliteBook brushed aluminum chassis underside vent grille and modern HP lid emblem'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.04.jpeg',
    slug: 'hp-elitebook-keyboard-lid',
    productGroup: 'hp-elitebook-840',
    brand: 'HP',
    role: 'Bang & Olufsen Keyboard Deck & Lid Pair',
    alt: 'HP EliteBook silver keyboard deck with Bang and Olufsen audio, fingerprint reader, and Core i5 badge'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.05.jpeg',
    slug: 'hp-elitebook-open-front',
    productGroup: 'hp-elitebook-840',
    brand: 'HP',
    role: 'Primary Open Front Display View',
    alt: 'HP EliteBook open front angle showing thin-bezel anti-glare display and backlit keyboard'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.06.jpeg',
    slug: 'hp-elitebook-top-lid',
    productGroup: 'hp-elitebook-840',
    brand: 'HP',
    role: 'Closed Silver Top Lid',
    alt: 'HP EliteBook closed anodized silver lid with minimalist HP logo'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.06 (1).jpeg',
    slug: 'dell-optiplex-micro-stack',
    productGroup: 'dell-optiplex-micro',
    brand: 'Dell',
    role: 'Batch Inventory Stack on Shelf',
    alt: 'Inspected batch of Dell OptiPlex 3020 and 9020 Micro compact desktop computers'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.07.jpeg',
    slug: 'dell-optiplex-micro-front-row',
    productGroup: 'dell-optiplex-micro',
    brand: 'Dell',
    role: 'Upright Front Bezel & USB 3.0 View',
    alt: 'Dell OptiPlex 9020 and 3020 Micro desktops standing upright showing front USB 3.0 and audio ports'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.07 (1).jpeg',
    slug: 'dell-optiplex-micro-with-mouse',
    productGroup: 'dell-optiplex-micro',
    brand: 'Dell',
    role: 'Desktop Units with Dell MS116 Mouse',
    alt: 'Dell OptiPlex Micro business desktops paired with boxed Dell MS116 wired optical mouse'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.08.jpeg',
    slug: 'dell-optiplex-9020-micro-ports',
    productGroup: 'dell-optiplex-micro',
    brand: 'Dell',
    role: 'Front & Rear I/O Port Inspection',
    alt: 'Dell OptiPlex 9020 Micro front and rear ports showing Wi-Fi antenna jack, RJ-45, USB 3.0, VGA, and DisplayPort'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.08 (1).jpeg',
    slug: 'dell-latitude-7410-stack',
    productGroup: 'dell-latitude-7410',
    brand: 'Dell',
    role: 'Primary Carbon-Weave Lid & Batch View',
    alt: 'Dell Latitude 7410 carbon-fiber weave lid business ultrabook resting on inspected inventory stack'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.09.jpeg',
    slug: 'dell-latitude-7410-ports',
    productGroup: 'dell-latitude-7410',
    brand: 'Dell',
    role: 'Thunderbolt USB-C & HDMI Side Ports',
    alt: 'Dell Latitude 7410 side profile displaying HDMI, dual USB-C Thunderbolt, microSD, and SmartCard ports'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.11.jpeg',
    slug: 'dell-latitude-7410-keyboard',
    productGroup: 'dell-latitude-7410',
    brand: 'Dell',
    role: 'Keyboard Deck & Intel Core i5 vPro Badge',
    alt: 'Dell Latitude 7410 matte keyboard deck with Intel Core i5 vPro badge and precision touchpad'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.11 (1).jpeg',
    slug: 'dell-latitude-7410-bottom-spec',
    productGroup: 'dell-latitude-7410',
    brand: 'Dell',
    role: 'Bottom Chassis Label & Windows Pro COA',
    alt: 'Dell Latitude 7410 bottom panel showing Latitude 7410 model stamp, cooling vents, and Windows Pro license badge'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.12.jpeg',
    slug: 'dell-optiplex-3050-sff-front-rear',
    productGroup: 'dell-optiplex-3050-sff',
    brand: 'Dell',
    role: 'OptiPlex 3050 SFF Front & Rear I/O',
    alt: 'Dell OptiPlex 3050 Small Form Factor desktop front Intel Core i3 7th Gen badge and rear HDMI, DisplayPort, USB 3.0 ports'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.12 (1).jpeg',
    slug: 'dell-latitude-5290-open-display',
    productGroup: 'dell-latitude-5290',
    brand: 'Dell',
    role: 'Primary Powered-On Open Laptop View',
    alt: 'Dell Latitude 5290 powered on displaying desktop screen with Intel Core i5 8th Gen badge'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.13.jpeg',
    slug: 'dell-latitude-5290-bottom-spec',
    productGroup: 'dell-latitude-5290',
    brand: 'Dell',
    role: 'Bottom Chassis Stamp Latitude 5290',
    alt: 'Dell Latitude 5290 bottom chassis clearly showing Latitude 5290 model stamp and thermal intake vents'
  },
  {
    src: 'WhatsApp Image 2026-12-04 at 21.20.13 (1).jpeg',
    slug: 'dell-latitude-5290-top-lid',
    productGroup: 'dell-latitude-5290',
    brand: 'Dell',
    role: 'Closed Matte Black Top Lid',
    alt: 'Dell Latitude 5290 closed matte black lid with centered Dell emblem'
  }
];

const WIDTHS = [480, 960, 1440];
const inventory = [];

console.log('Processing 17 product photographs...');
for (const item of PRODUCT_MAP) {
  const inputPath = path.join(RAW_LAPTOPS, item.src);
  const meta = await sharp(inputPath).metadata();
  const variants = { webp: {}, avif: {}, jpg: {} };

  for (const w of WIDTHS) {
    const targetW = Math.min(w, meta.width);
    const base = sharp(inputPath).rotate().resize({ width: targetW, withoutEnlargement: true });

    const webpName = `${item.slug}-${w}w.webp`;
    const avifName = `${item.slug}-${w}w.avif`;
    await base.clone().webp({ quality: 84 }).toFile(path.join(OUT_PRODUCTS, webpName));
    await base.clone().avif({ quality: 68 }).toFile(path.join(OUT_PRODUCTS, avifName));
    variants.webp[w] = `/assets/products/${webpName}`;
    variants.avif[w] = `/assets/products/${avifName}`;

    if (w === 960) {
      const jpgName = `${item.slug}-${w}w.jpg`;
      await base.clone().jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT_PRODUCTS, jpgName));
      variants.jpg[w] = `/assets/products/${jpgName}`;
    }
  }

  // Also save canonical high-res WebP & JPG preserving exact original dimensions
  await sharp(inputPath).rotate().webp({ quality: 86 }).toFile(path.join(OUT_PRODUCTS, `${item.slug}.webp`));
  await sharp(inputPath).rotate().jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT_PRODUCTS, `${item.slug}.jpg`));

  inventory.push({
    originalFile: item.src,
    slug: item.slug,
    productGroup: item.productGroup,
    brand: item.brand,
    role: item.role,
    alt: item.alt,
    originalDimensions: `${meta.width}x${meta.height}`,
    aspectRatio: Number((meta.width / meta.height).toFixed(3)),
    canonicalWebp: `/assets/products/${item.slug}.webp`,
    canonicalJpg: `/assets/products/${item.slug}.jpg`,
    variants
  });
}

console.log('Processing INSOMATE brand assets (excluding invoice sheet from public output)...');
// 1. Dark logo (21.23.57.jpeg)
const darkLogoSrc = path.join(RAW_BRAND, 'WhatsApp Image 2026-12-04 at 21.23.57.jpeg');
await sharp(darkLogoSrc).webp({ quality: 92 }).toFile(path.join(OUT_BRAND, 'insomate-logo-dark.webp'));
await sharp(darkLogoSrc).jpeg({ quality: 92 }).toFile(path.join(OUT_BRAND, 'insomate-logo-dark.jpg'));
// Tight central crop of dark logo (clean mark + wordmark + tagline, omitting outer corner lines)
await sharp(darkLogoSrc)
  .extract({ left: 190, top: 85, width: 1156, height: 840 })
  .webp({ quality: 92 })
  .toFile(path.join(OUT_BRAND, 'insomate-logo-dark-card.webp'));

// 2. Light logo (21.23.57 (1).jpeg)
const lightLogoSrc = path.join(RAW_BRAND, 'WhatsApp Image 2026-12-04 at 21.23.57 (1).jpeg');
await sharp(lightLogoSrc).webp({ quality: 92 }).toFile(path.join(OUT_BRAND, 'insomate-logo-light.webp'));
await sharp(lightLogoSrc).jpeg({ quality: 92 }).toFile(path.join(OUT_BRAND, 'insomate-logo-light.jpg'));

// 3. Extract transparent logo version from light logo (keying near-white background cleanly)
const { data: lightData, info: lightInfo } = await sharp(lightLogoSrc)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const rgba = Buffer.from(lightData);
for (let i = 0; i < rgba.length; i += 4) {
  const r = rgba[i];
  const g = rgba[i + 1];
  const b = rgba[i + 2];
  // Check near-neutral bright background pixels (#F4F5F7 area)
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC - minC;
  if (r > 232 && g > 234 && b > 236 && sat < 14) {
    rgba[i + 3] = 0;
  } else if (r > 215 && g > 218 && b > 222 && sat < 16) {
    // Soft feather edge
    const factor = (236 - ((r + g + b) / 3)) / 21;
    rgba[i + 3] = Math.max(0, Math.min(255, Math.round(factor * 255)));
  }
}
await sharp(rgba, { raw: { width: lightInfo.width, height: lightInfo.height, channels: 4 } })
  .png()
  .toFile(path.join(OUT_BRAND, 'insomate-logo-transparent.png'));
await sharp(rgba, { raw: { width: lightInfo.width, height: lightInfo.height, channels: 4 } })
  .webp({ quality: 92 })
  .toFile(path.join(OUT_BRAND, 'insomate-logo-transparent.webp'));

// 4. Extract Favicon ONLY from the right side of 21.23.56.jpeg (never expose the invoice half!)
const sheetSrc = path.join(RAW_BRAND, 'WhatsApp Image 2026-12-04 at 21.23.56.jpeg');
// Right-side rounded square icon bounding area: crop and apply clean rounded-corner alpha mask
const svgMask = Buffer.from('<svg width="512" height="512"><rect x="2" y="2" width="508" height="508" rx="92" ry="92" fill="white"/></svg>');
const rawFaviconBuf = await sharp(sheetSrc)
  .extract({ left: 868, top: 194, width: 468, height: 468 })
  .resize(512, 512)
  .ensureAlpha()
  .composite([{ input: svgMask, blend: 'dest-in' }])
  .png()
  .toBuffer();

await sharp(rawFaviconBuf).png().toFile(path.join(OUT_BRAND, 'favicon-512x512.png'));

const faviconMaster = path.join(OUT_BRAND, 'favicon-512x512.png');
for (const size of [16, 32, 64, 128, 180, 192]) {
  const fname = size === 180 ? 'apple-touch-icon.png' : `favicon-${size}x${size}.png`;
  await sharp(faviconMaster).resize(size, size).png().toFile(path.join(OUT_BRAND, fname));
}
await sharp(faviconMaster).resize(128, 128).webp({ quality: 92 }).toFile(path.join(OUT_BRAND, 'insomate-mark.webp'));

// Save seed JSON & markdown Asset Inventory
fs.writeFileSync(path.join(SEED_DIR, 'assetInventory.json'), JSON.stringify(inventory, null, 2));

const mdLines = [
  '# INSOMATE Asset Inventory',
  '',
  '## 1. Product Photographs (17/17 Verified & Optimized)',
  '',
  '| # | Original File | Group | Brand | Dimensions | Aspect | Role |',
  '|---|---|---|---|---|---|---|',
  ...inventory.map((item, idx) =>
    `| ${idx + 1} | \`${item.originalFile}\` | \`${item.productGroup}\` | ${item.brand} | ${item.originalDimensions} | ${item.aspectRatio} | ${item.role} |`
  ),
  '',
  '## 2. Brand Assets (4 Supplied Files)',
  '',
  '- `WhatsApp Image 2026-12-04 at 21.23.57.jpeg` (1536x1024) -> Primary Dark Navy INSOMATE Logo (`insomate-logo-dark.webp`, `insomate-logo-dark-card.webp`)',
  '- `WhatsApp Image 2026-12-04 at 21.23.57 (1).jpeg` (1600x731) -> Light Background INSOMATE Logo (`insomate-logo-light.webp`) & Alpha-Extracted Transparent Logo (`insomate-logo-transparent.png` / `.webp`)',
  '- `WhatsApp Image 2026-12-04 at 21.23.57 (2).jpeg` (1536x1024) -> Exact duplicate of primary dark logo',
  '- `WhatsApp Image 2026-12-04 at 21.23.56.jpeg` (1402x1122) -> Internal Invoice & Favicon Sheet. **SECURITY/PRIVACY RULE: Invoice document is NEVER exposed publicly.** Only the right-side INSOMATE brand-mark icon was cropped to derive `favicon-16x16.png`, `favicon-32x32.png`, `favicon-64x64.png`, `favicon-128x128.png`, `apple-touch-icon.png`, `favicon-512x512.png`, and `insomate-mark.webp`.'
];

fs.writeFileSync(path.join(ROOT, 'ASSET_INVENTORY.md'), mdLines.join('\n'));
console.log('Done! Generated ASSET_INVENTORY.md and all optimized assets.');
