import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Course from '../models/Course.js';
import Review from '../models/Review.js';
import SiteContent from '../models/SiteContent.js';

function loadInventoryMap() {
  const invPath = path.resolve(process.cwd(), 'seed/assetInventory.json');
  const raw = JSON.parse(fs.readFileSync(invPath, 'utf-8'));
  const bySlug = {};
  for (const item of raw) {
    bySlug[item.slug] = {
      url: item.canonicalJpg,
      webpUrl: item.canonicalWebp,
      src480: item.variants.webp['480'] || item.canonicalWebp,
      src960: item.variants.webp['960'] || item.canonicalWebp,
      src1440: item.variants.webp['1440'] || item.canonicalWebp,
      avif960: item.variants.avif['960'] || '',
      alt: item.alt,
      role: item.role
    };
  }
  return bySlug;
}

export async function ensureSeeded(force = false) {
  const img = loadInventoryMap();

  // 1. Seed Users
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@insomate.com';
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'InsomateAdmin#2026';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'INSOMATE Administrator',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPass, 12),
      phone: '+91 98765 43210',
      role: 'superadmin'
    });
  } else if (force) {
    existingAdmin.passwordHash = await bcrypt.hash(adminPass, 12);
    await existingAdmin.save();
  }

  const existingEditor = await User.findOne({ email: 'editor@insomate.com' });
  if (!existingEditor) {
    await User.create({
      name: 'INSOMATE Content Manager',
      email: 'editor@insomate.com',
      passwordHash: await bcrypt.hash('InsomateEditor#2026', 12),
      phone: '+91 98765 43211',
      role: 'editor'
    });
  }

  const existingCustomer = await User.findOne({ email: 'customer@insomate.com' });
  if (!existingCustomer) {
    await User.create({
      name: 'Karthik Rajan',
      email: 'customer@insomate.com',
      passwordHash: await bcrypt.hash('Customer#2026', 12),
      phone: '+91 98765 11223',
      role: 'customer'
    });
  }

  // 2. Seed Categories
  if (force) {
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Course.deleteMany({});
    await Review.deleteMany({});
    await SiteContent.deleteMany({});
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany([
      {
        name: 'HP',
        slug: 'hp',
        description: 'Internationally sourced HP EliteBook business systems with aluminum chassis and Bang & Olufsen audio.',
        image: img['hp-elitebook-open-front'].src960,
        badge: 'In Stock',
        isFeatured: true,
        sortOrder: 1
      },
      {
        name: 'Dell',
        slug: 'dell',
        description: 'Dell Latitude 7410 & 5290 enterprise ultrabooks verified for reliability, portability, and performance.',
        image: img['dell-latitude-7410-stack'].src960,
        badge: 'Popular',
        isFeatured: true,
        sortOrder: 2
      },
      {
        name: 'Lenovo',
        slug: 'lenovo',
        description: 'ThinkPad & IdeaPad business systems undergoing international sourcing & incoming QA inspection.',
        image: '',
        badge: 'Incoming Batch',
        isFeatured: true,
        sortOrder: 3,
        incomingNotice: 'New international Lenovo ThinkPad shipment is currently in customs & hardware QA inspection. Request an instant stock alert below.'
      },
      {
        name: 'Acer',
        slug: 'acer',
        description: 'Acer TravelMate & Swift enterprise notebooks scheduled in our upcoming international procurement cycle.',
        image: '',
        badge: 'Restocking',
        isFeatured: true,
        sortOrder: 4,
        incomingNotice: 'Acer business laptops are scheduled in our next inspected international arrival. Submit your requirement to reserve priority allocation.'
      },
      {
        name: 'ASUS',
        slug: 'asus',
        description: 'ASUS ExpertBook & ZenBook ultrabooks evaluated for corporate and developer workflows.',
        image: '',
        badge: 'Restocking',
        isFeatured: true,
        sortOrder: 5,
        incomingNotice: 'ASUS ExpertBook series units are queued for hardware grading. Leave your email for immediate release notification.'
      },
      {
        name: 'Desktop Computers',
        slug: 'desktop-computers',
        description: 'Space-saving Dell OptiPlex 9020/3020 Micro & 3050 SFF desktops engineered for offices, labs, and POS.',
        image: img['dell-optiplex-micro-front-row'].src960,
        badge: 'Bulk Ready',
        isFeatured: true,
        sortOrder: 6
      }
    ]);
  }

  // 3. Seed Products (using all 17 supplied product photographs across real verified hardware)
  const prodCount = await Product.countDocuments();
  if (prodCount === 0) {
    await Product.insertMany([
      {
        title: 'Dell Latitude 7410 Carbon-Weave Business Ultrabook (16GB / 512GB)',
        slug: 'dell-latitude-7410-16gb-512gb',
        sku: 'INS-DL-7410-16',
        brand: 'Dell',
        categories: ['All Laptops', 'Business Laptops', 'Professional Laptops', 'Refurbished Laptops', 'Best Deals', 'Dell'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 vPro (10th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '16GB DDR4',
        ramGb: 16,
        storage: '512GB NVMe SSD',
        storageGb: 512,
        display: '14" Full HD Anti-Glare Enterprise Panel',
        graphics: 'Intel UHD Graphics',
        os: 'Windows 11 Pro (Licensed COA)',
        conditionGrade: 'Grade A+',
        conditionNotes: 'Clean carbon-fiber weave lid, crisp matte keyboard deck, zero dead pixels, verified hinges and USB-C Thunderbolt ports.',
        batteryHealth: '90%+ Verified Battery Health',
        inspectionChecklist: [
          'Thermal stress & fan acoustics test passed',
          'Dual USB-C Thunderbolt & HDMI output verified',
          'NVMe SSD SMART health 98%+ verified',
          'Full keyboard, trackpad & Wi-Fi diagnostics passed'
        ],
        ports: ['HDMI', '2x USB-C Thunderbolt', 'USB-A 3.2', 'microSD Reader', 'SmartCard Slot', 'Audio Combo'],
        warrantyMonths: 6,
        price: 31500,
        originalPrice: 38900,
        stock: 11,
        featured: true,
        bestDeal: true,
        shortDescription: 'Executive carbon-weave Dell Latitude 7410 with Intel Core i5 vPro, dual Thunderbolt ports, and 16GB RAM.',
        description:
          'Internationally sourced corporate fleet Dell Latitude 7410 finished in a woven carbon-fiber shell. Every unit undergoes our 6-stage hardware inspection covering thermal stability, NVMe SSD health, port integrity (HDMI, dual USB-C Thunderbolt, microSD, SmartCard), and battery retention before graded dispatch.',
        images: [
          img['dell-latitude-7410-stack'],
          img['dell-latitude-7410-keyboard'],
          img['dell-latitude-7410-ports'],
          img['dell-latitude-7410-bottom-spec']
        ]
      },
      {
        title: 'Dell Latitude 7410 Carbon-Weave Ultrabook (8GB / 256GB)',
        slug: 'dell-latitude-7410-8gb-256gb',
        sku: 'INS-DL-7410-08',
        brand: 'Dell',
        categories: ['All Laptops', 'Business Laptops', 'Student Laptops', 'Refurbished Laptops', 'Dell'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 vPro (10th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '8GB DDR4',
        ramGb: 8,
        storage: '256GB NVMe SSD',
        storageGb: 256,
        display: '14" Full HD Anti-Glare Enterprise Panel',
        graphics: 'Intel UHD Graphics',
        os: 'Windows 11 Pro (Licensed COA)',
        conditionGrade: 'Grade A',
        conditionNotes: 'Minimal fleet handling marks on lid, clean keycaps, verified Thunderbolt charging and display output.',
        batteryHealth: '86%+ Verified Battery Health',
        inspectionChecklist: [
          '24-hour burn-in stability verification',
          'Dual USB-C charging & HDMI output checked',
          'NVMe SSD health & speed benchmarked',
          'Webcam, mic array & speakers tested'
        ],
        ports: ['HDMI', '2x USB-C Thunderbolt', 'USB-A 3.2', 'microSD Reader', 'SmartCard Slot'],
        warrantyMonths: 6,
        price: 26900,
        originalPrice: 33500,
        stock: 9,
        featured: false,
        bestDeal: false,
        shortDescription: 'Reliable enterprise Latitude 7410 configuration built for college coding, office productivity, and travel.',
        description:
          'Engineered for mobile professionals and university students who want corporate build durability without flagship pricing. Features the verified Latitude 7410 chassis, Windows Pro COA, and responsive NVMe storage.',
        images: [
          img['dell-latitude-7410-keyboard'],
          img['dell-latitude-7410-stack'],
          img['dell-latitude-7410-ports'],
          img['dell-latitude-7410-bottom-spec']
        ]
      },
      {
        title: 'HP EliteBook Business Series (Intel Core i5, 16GB / 512GB)',
        slug: 'hp-elitebook-business-i5-16gb-512gb',
        sku: 'INS-HP-EB-16',
        brand: 'HP',
        categories: ['All Laptops', 'Business Laptops', 'Professional Laptops', 'Refurbished Laptops', 'Best Deals', 'HP'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 (11th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '16GB DDR4',
        ramGb: 16,
        storage: '512GB NVMe SSD',
        storageGb: 512,
        display: '14" Full HD IPS Micro-Edge Display',
        graphics: 'Intel Iris Xe Graphics',
        os: 'Windows 11 Pro Ready',
        conditionGrade: 'Grade A+',
        conditionNotes: 'Pristine brushed silver aluminum lid and deck, Bang & Olufsen top-firing speaker grilles, integrated fingerprint sensor.',
        batteryHealth: '91%+ Verified Battery Health',
        inspectionChecklist: [
          'Bang & Olufsen dual speaker & mic clarity verified',
          'Fingerprint scanner & pointing stick tested',
          'Brushed aluminum chassis & hinge torque verified',
          'Thermal & memory stress tests passed'
        ],
        ports: ['USB-C', '2x USB-A', 'HDMI', '3.5mm Audio Jack', 'SmartCard'],
        warrantyMonths: 6,
        price: 33900,
        originalPrice: 41900,
        stock: 7,
        featured: true,
        bestDeal: true,
        shortDescription: 'Precision CNC-style silver HP EliteBook with Bang & Olufsen audio, fingerprint reader, and 16GB RAM.',
        description:
          'An internationally procured HP EliteBook featuring an anodized silver chassis, Bang & Olufsen tuned audio, dual-point navigation, and hardware fingerprint security. Inspected in-house for display uniformity, cooling efficiency, and battery longevity.',
        images: [
          img['hp-elitebook-open-front'],
          img['hp-elitebook-keyboard-lid'],
          img['hp-elitebook-top-lid'],
          img['hp-elitebook-chassis-hinge']
        ]
      },
      {
        title: 'HP EliteBook Business Series (Intel Core i5, 8GB / 256GB)',
        slug: 'hp-elitebook-business-i5-8gb-256gb',
        sku: 'INS-HP-EB-08',
        brand: 'HP',
        categories: ['All Laptops', 'Student Laptops', 'Business Laptops', 'Refurbished Laptops', 'HP'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 (11th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '8GB DDR4',
        ramGb: 8,
        storage: '256GB NVMe SSD',
        storageGb: 256,
        display: '14" Full HD IPS Micro-Edge Display',
        graphics: 'Intel Iris Xe Graphics',
        os: 'Windows 11 Pro Ready',
        conditionGrade: 'Grade A',
        conditionNotes: 'Clean aluminum chassis with minimal surface wear; all ports, backlit keys, and hinges tested.',
        batteryHealth: '88%+ Verified Battery Health',
        inspectionChecklist: [
          'Full display dead-pixel & brightness check',
          'Keyboard backlight & trackpad button verification',
          'Battery discharge curve & adapter wattage check',
          'BIOS unlocked & clean OS installation'
        ],
        ports: ['USB-C', '2x USB-A', 'HDMI', '3.5mm Audio Jack'],
        warrantyMonths: 6,
        price: 28900,
        originalPrice: 35900,
        stock: 6,
        featured: false,
        bestDeal: false,
        shortDescription: 'Slim silver HP EliteBook tailored for college students, analysts, and remote professionals.',
        description:
          'Balanced performance and portability in an enterprise-grade silver aluminum enclosure. Verified for clean acoustics, fast NVMe responsiveness, and reliable daily battery endurance.',
        images: [
          img['hp-elitebook-keyboard-lid'],
          img['hp-elitebook-open-front'],
          img['hp-elitebook-top-lid'],
          img['hp-elitebook-chassis-hinge']
        ]
      },
      {
        title: 'Dell Latitude 5290 Compact Ultrabook (Core i5 8th Gen, 8GB / 256GB)',
        slug: 'dell-latitude-5290-8gb-256gb',
        sku: 'INS-DL-5290-08',
        brand: 'Dell',
        categories: ['All Laptops', 'Student Laptops', 'Refurbished Laptops', 'Best Deals', 'Dell'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 (8th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '8GB DDR4',
        ramGb: 8,
        storage: '256GB SSD',
        storageGb: 256,
        display: '12.5" Anti-Glare Compact HD/FHD Panel',
        graphics: 'Intel UHD Graphics 620',
        os: 'Windows 11 / 10 Pro Ready',
        conditionGrade: 'Grade A',
        conditionNotes: 'Clean matte black exterior, responsive dual-button trackpad, verified chassis label and hinges.',
        batteryHealth: '85%+ Verified Battery Health',
        inspectionChecklist: [
          '8th Gen quad-core thermal & CPU stress tested',
          'Keyboard keys, dual trackpad buttons & hinge tested',
          'Ethernet, USB-C, USB-A & display output verified',
          'Fresh OS setup & driver validation completed'
        ],
        ports: ['USB-C', '2x USB-A 3.1', 'RJ-45 Ethernet', 'VGA / DisplayPort', 'Audio Combo'],
        warrantyMonths: 6,
        price: 18900,
        originalPrice: 24500,
        stock: 12,
        featured: true,
        bestDeal: true,
        shortDescription: 'Ultra-portable 12.5" Dell Latitude 5290 with Core i5 8th Gen—ideal for students, SEO learners, and fieldwork.',
        description:
          'Compact, lightweight, and easy to carry across campus or client meetings. Every Latitude 5290 undergoes full hardware diagnostics covering storage health, keyboard actuation, battery retention, and port connectivity.',
        images: [
          img['dell-latitude-5290-open-display'],
          img['dell-latitude-5290-keyboard'],
          img['dell-latitude-5290-top-lid'],
          img['dell-latitude-5290-bottom-spec']
        ]
      },
      {
        title: 'Dell Latitude 5290 Pro Edition (Core i5 8th Gen, 16GB / 512GB)',
        slug: 'dell-latitude-5290-16gb-512gb',
        sku: 'INS-DL-5290-16',
        brand: 'Dell',
        categories: ['All Laptops', 'Business Laptops', 'Professional Laptops', 'Refurbished Laptops', 'Dell'],
        deviceType: 'laptop',
        processor: 'Intel Core i5 (8th Gen)',
        processorFamily: 'Intel Core i5',
        ram: '16GB DDR4',
        ramGb: 16,
        storage: '512GB NVMe SSD',
        storageGb: 512,
        display: '12.5" Anti-Glare Compact Panel',
        graphics: 'Intel UHD Graphics 620',
        os: 'Windows 11 Pro Ready',
        conditionGrade: 'Grade A+',
        conditionNotes: 'Upgraded memory & fast SSD configuration; clean matte finish and verified battery endurance.',
        batteryHealth: '88%+ Verified Battery Health',
        inspectionChecklist: [
          '16GB dual-channel memory stress tested',
          '512GB SSD read/write benchmark verified',
          'Wi-Fi, Bluetooth & webcam verified',
          'Original-grade power adapter included'
        ],
        ports: ['USB-C', '2x USB-A 3.1', 'RJ-45 Ethernet', 'Audio Combo'],
        warrantyMonths: 6,
        price: 22400,
        originalPrice: 27900,
        stock: 5,
        featured: false,
        bestDeal: false,
        shortDescription: 'Upgraded 16GB RAM / 512GB SSD Dell Latitude 5290 built for multitasking, analytics tools, and dev workflows.',
        description:
          'All the portability of the 12.5-inch Latitude 5290 upgraded with 16GB RAM and 512GB SSD for heavy browser tabs, spreadsheets, and development environments.',
        images: [
          img['dell-latitude-5290-keyboard'],
          img['dell-latitude-5290-open-display'],
          img['dell-latitude-5290-top-lid'],
          img['dell-latitude-5290-bottom-spec']
        ]
      },
      {
        title: 'Dell OptiPlex 9020 / 3020 Micro Tiny Desktop Computer',
        slug: 'dell-optiplex-9020-3020-micro-desktop',
        sku: 'INS-DT-9020M',
        brand: 'Desktop Computers',
        categories: ['Desktop Computers', 'Dell', 'Best Deals', 'Refurbished Laptops'],
        deviceType: 'desktop',
        processor: 'Intel Core i5 (4th Gen Enterprise)',
        processorFamily: 'Intel Core i5',
        ram: '8GB DDR3L',
        ramGb: 8,
        storage: '256GB SSD',
        storageGb: 256,
        display: 'Supports Dual External Monitors (DisplayPort + VGA)',
        graphics: 'Intel HD Graphics',
        os: 'Windows 10 Pro Ready',
        conditionGrade: 'Grade A',
        conditionNotes: 'Tested corporate batch units; clean front perforated grille, verified Wi-Fi SMA port, DisplayPort, VGA, and 6x USB ports.',
        batteryHealth: 'Desktop AC Power Supply Included',
        inspectionChecklist: [
          'All 6 USB ports (4 rear + 2 front USB 3.0) tested',
          'DisplayPort & VGA dual-display output verified',
          'Gigabit RJ-45 Ethernet & Wi-Fi SMA jack inspected',
          'Silent fan & heatsink cleaned and stress tested'
        ],
        ports: ['DisplayPort', 'VGA', '6x USB (USB 3.0 SS)', 'RJ-45 Gigabit Ethernet', 'Wi-Fi Antenna SMA', 'Audio In/Out'],
        warrantyMonths: 6,
        price: 11900,
        originalPrice: 15500,
        stock: 18,
        featured: true,
        bestDeal: true,
        shortDescription: 'Ultra-compact Dell OptiPlex 9020/3020 Micro PC—ideal for offices, billing counters, digital labs, and study desks.',
        description:
          'Palm-sized enterprise desktop units built for continuous 24/7 commercial workloads. Features front USB 3.0 access, rear DisplayPort + VGA output, Gigabit LAN, and optional Dell MS116 wired optical mouse pairing.',
        images: [
          img['dell-optiplex-9020-micro-ports'],
          img['dell-optiplex-micro-front-row'],
          img['dell-optiplex-micro-stack'],
          img['dell-optiplex-micro-with-mouse']
        ]
      },
      {
        title: 'Dell OptiPlex 3050 SFF Desktop (Intel Core i3 7th Gen)',
        slug: 'dell-optiplex-3050-sff-i3-7th',
        sku: 'INS-DT-3050SFF',
        brand: 'Desktop Computers',
        categories: ['Desktop Computers', 'Dell', 'Refurbished Laptops'],
        deviceType: 'desktop',
        processor: 'Intel Core i3 (7th Gen)',
        processorFamily: 'Intel Core i3',
        ram: '8GB DDR4',
        ramGb: 8,
        storage: '256GB SSD',
        storageGb: 256,
        display: 'Supports HDMI + DisplayPort Dual Monitors',
        graphics: 'Intel HD Graphics 630',
        os: 'Windows 10 Pro (Licensed COA)',
        conditionGrade: 'Grade A',
        conditionNotes: 'Small Form Factor tower with clean chassis, verified Intel Core i3 7th Gen processor, native HDMI and DisplayPort.',
        batteryHealth: 'Internal Dell PSU Verified',
        inspectionChecklist: [
          'Native HDMI & DisplayPort outputs verified',
          'Front & rear USB 3.0 / 2.0 ports tested',
          'Internal PSU voltage & thermal load checked',
          'SSD speed & DDR4 memory diagnostics passed'
        ],
        ports: ['HDMI', 'DisplayPort', '4x USB 3.0', '4x USB 2.0', 'RJ-45 Ethernet', 'Audio'],
        warrantyMonths: 6,
        price: 13500,
        originalPrice: 17200,
        stock: 8,
        featured: false,
        bestDeal: false,
        shortDescription: 'Expandable Dell OptiPlex 3050 SFF powered by Intel Core i3 7th Gen with native HDMI, DisplayPort, and DDR4 memory.',
        description:
          'Small Form Factor enterprise workstation offering native HDMI + DisplayPort output, PCIe expansion headroom, and verified Windows Pro COA for training labs, offices, and home workstations.',
        images: [
          img['dell-optiplex-3050-sff-front-rear'],
          img['dell-optiplex-micro-with-mouse']
        ]
      }
    ]);
  }

  // 4. Seed Digital Academy Courses
  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany([
      {
        title: 'Search Engine Optimization (SEO) Career Mastery',
        slug: 'seo-training',
        category: 'SEO',
        badge: 'College Placement Track',
        duration: '8 Weeks (Live Practicals)',
        mode: 'Classroom (Coimbatore) + Live Online Mentorship',
        fee: 14500,
        summary:
          'Hands-on SEO training built specifically for college students and fresh graduates—covering keyword intelligence, technical site auditing, Search Console, Analytics, and real ranking projects.',
        outcomes: [
          'Perform full technical, on-page, and off-page SEO audits on live websites',
          'Master keyword intent mapping, topical clusters, and SERP competitor analysis',
          'Configure Google Search Console, GA4 event tracking, and schema markup',
          'Build a verifiable SEO portfolio project ready for agency and startup interviews'
        ],
        practicalProjects: [
          'Live E-Commerce Category & Product Schema Optimization',
          'Complete 50-Point Technical SEO Audit Report on a Production Domain',
          'Local SEO & Google Business Profile Ranking Blueprint'
        ],
        curriculum: [
          {
            moduleTitle: 'Module 1: Keyword Research & Search Intent',
            topics: ['Keyword Research', 'Commercial vs Informational Intent', 'Competitor Gap Discovery', 'Topical Clustering']
          },
          {
            moduleTitle: 'Module 2: On-Page & Technical SEO',
            topics: ['On-Page SEO', 'Technical SEO', 'Core Web Vitals & Crawl Budget', 'Schema.org Structured Data & XML Sitemaps']
          },
          {
            moduleTitle: 'Module 3: Off-Page & Local SEO',
            topics: ['Off-Page SEO', 'Digital PR & Authority Link Building', 'Local SEO', 'Google Business Profile Optimization']
          },
          {
            moduleTitle: 'Module 4: Measurement & Auditing',
            topics: ['Google Search Console', 'Google Analytics', 'SEO Auditing', 'Client Reporting Dashboards']
          }
        ],
        faq: [
          {
            q: 'Do I need coding knowledge to join the SEO Training?',
            a: 'No prior coding background is required. We teach HTML/meta fundamentals and technical SEO step-by-step from scratch.'
          },
          {
            q: 'Will college students get hands-on tool access?',
            a: 'Yes, students work directly inside Google Search Console, GA4, Screaming Frog workflows, and live practice domains.'
          }
        ]
      },
      {
        title: 'Digital Marketing & Performance Campaigns Program',
        slug: 'digital-marketing',
        category: 'Digital Marketing',
        badge: 'Live Campaign Lab',
        duration: '10 Weeks (Portfolio + Certification)',
        mode: 'Classroom (Coimbatore) + Live Online Mentorship',
        fee: 18500,
        summary:
          'Master full-funnel digital marketing including Meta Ads, Google Ads, Social Media strategy, Content Marketing, Email automation, and ROI analytics tailored for ambitious college students.',
        outcomes: [
          'Plan, launch, and optimize paid campaigns across Google Ads and Meta Ads Manager',
          'Design conversion-focused social media calendars and content funnels',
          'Build automated email nurture sequences and track CAC, ROAS, and CTR',
          'Present real campaign performance case studies to hiring managers'
        ],
        practicalProjects: [
          'Google Search & Display Campaign Funnel Blueprint',
          'Meta Ads Audience Testing & Creative Matrix Lab',
          'Cross-Channel Attribution & Campaign Analytics Dashboard'
        ],
        curriculum: [
          {
            moduleTitle: 'Module 1: Social Media & Content Strategy',
            topics: ['Social Media Marketing', 'Content Marketing', 'Short-Form & Brand Storytelling', 'Editorial Calendars']
          },
          {
            moduleTitle: 'Module 2: Paid Acquisition (Google & Meta)',
            topics: ['Google Ads', 'Meta Ads', 'Pixel & Conversion API Fundamentals', 'Bid Strategies & Ad Copywriting']
          },
          {
            moduleTitle: 'Module 3: Retention & Campaign Analytics',
            topics: ['Email Marketing', 'Campaign Analytics', 'UTM Tracking & Funnel Diagnostics', 'ROI & ROAS Optimization']
          }
        ],
        faq: [
          {
            q: 'Can final-year or second-year college students attend alongside classes?',
            a: 'Yes! We offer flexible evening and weekend batches built specifically around college schedules.'
          },
          {
            q: 'Does the course include internship or placement guidance?',
            a: 'Yes, students receive portfolio reviews, mock interviews, and internship referrals through our partner network.'
          }
        ]
      }
    ]);
  }

  // 5. Seed Sample/Demo Google-Style Reviews (STRICTLY marked isDemo: true per prompt guidelines)
  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany([
      {
        authorName: 'Sample Customer A',
        initials: 'SC',
        avatarColor: '#087BFF',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 2 weeks ago',
        text: 'Transparent grading and hardware diagnostics were shared before dispatch. The Latitude 7410 arrived well-packed with healthy battery performance.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 1
      },
      {
        authorName: 'Sample Customer B',
        initials: 'SB',
        avatarColor: '#0E5FD8',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 1 month ago',
        text: 'Picked up an HP EliteBook for final-year engineering coursework. Clean chassis, zero hidden issues, and responsive technical support.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 2
      },
      {
        authorName: 'Sample Customer C',
        initials: 'SC',
        avatarColor: '#1D4ED8',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 1 month ago',
        text: 'Ordered five Dell OptiPlex Micro desktops for our office setup. Uniform condition across all units and smooth DisplayPort connectivity.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 3
      },
      {
        authorName: 'Sample Student D',
        initials: 'SD',
        avatarColor: '#087BFF',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 2 months ago',
        text: 'The Digital Academy SEO curriculum gave me real practice with Search Console and technical audits while I was still in college.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 4
      },
      {
        authorName: 'Sample Customer E',
        initials: 'SE',
        avatarColor: '#2563EB',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 2 months ago',
        text: 'Clear explanation of battery health and port checks on the Dell Latitude 5290. Great value compared to buying entry-level plastic laptops.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 5
      },
      {
        authorName: 'Sample Student F',
        initials: 'SF',
        avatarColor: '#0284C7',
        rating: 5,
        reviewDateLabel: 'Sample Preview • 3 months ago',
        text: 'Practical Meta Ads and Google Ads workshops made campaign analytics easy to apply during my internship interviews.',
        source: 'demo_template',
        isDemo: true,
        isPublished: true,
        sortOrder: 6
      }
    ]);
  }

  // 6. Seed SiteContent
  const contentCount = await SiteContent.countDocuments();
  if (contentCount === 0) {
    await SiteContent.create({
      key: 'main',
      hero: {
        eyebrow: 'INTERNATIONALLY SOURCED • MULTI-STAGE INSPECTED',
        headline: 'Enterprise Laptops Engineered for Growth & Performance',
        subheadline:
          'Discover internationally sourced Dell Latitude, HP EliteBook, and compact OptiPlex workstations—rigorously hardware-tested, transparently graded, and backed by warranty.',
        primaryCtaText: 'Explore Laptops',
        secondaryCtaText: 'Shop Now',
        heroImage: img['hp-elitebook-open-front'].src1440
      },
      banners: [
        {
          title: 'Corporate Fleet Dell Latitude 7410 — Grade A+ Batch',
          subtitle: 'Carbon-weave chassis, Intel Core i5 vPro, dual Thunderbolt USB-C ports, and 90%+ battery health.',
          badge: 'Best Deal',
          ctaText: 'View Latitude 7410',
          ctaLink: '/laptops/dell-latitude-7410-16gb-512gb',
          active: true
        },
        {
          title: 'Compact Dell OptiPlex Micro Systems for Offices & Labs',
          subtitle: 'Space-saving business desktops tested for continuous 24/7 operation.',
          badge: 'Desktop Series',
          ctaText: 'Explore Desktops',
          ctaLink: '/laptops?brand=Desktop+Computers',
          active: true
        }
      ],
      contactInfo: {
        email: 'support@insomate.com',
        phone: '+91 98765 43210',
        whatsapp: '919876543210',
        address: 'Coimbatore - 641 001, Tamil Nadu, India',
        mapEmbedUrl: 'https://www.google.com/maps?q=Coimbatore,Tamil+Nadu,India&output=embed'
      },
      faq: [
        {
          q: 'How does INSOMATE inspect internationally sourced laptops?',
          a: 'Every device goes through a 6-stage process: international corporate procurement, physical chassis inspection, automated CPU/RAM/SSD/thermal stress testing, transparent condition grading (Grade A+ / A / B+), protective anti-static packaging, and insured delivery.'
        },
        {
          q: 'What do your Condition Grades (Grade A+ and Grade A) mean?',
          a: 'Grade A+ units show minimal to no cosmetic wear with 90%+ verified battery health. Grade A units may show light fleet handling marks with zero functional defects and 85%+ verified battery health.'
        },
        {
          q: 'Do INSOMATE laptops include warranty and invoice support?',
          a: 'Yes, all laptops and desktops include our 6-month hardware warranty, GST-compliant invoicing, and dedicated support from our Coimbatore operations desk.'
        },
        {
          q: 'How can college students enroll in the INSOMATE Digital Academy?',
          a: 'Visit our Digital Academy section to review the SEO and Digital Marketing syllabi, then submit the Student Enquiry or Registration form to book a free counseling session and batch slot.'
        }
      ]
    });
  }
}

// Allow standalone CLI execution: node src/seed/seedData.js [--force]
const isMain = process.argv[1] && process.argv[1].endsWith('seedData.js');
if (isMain) {
  import('dotenv/config').then(async () => {
    const mongoose = (await import('mongoose')).default;
    await mongoose.connect(process.env.MONGO_URI);
    await ensureSeeded(process.argv.includes('--force'));
    console.log('INSOMATE seed completed.');
    await mongoose.disconnect();
  });
}
