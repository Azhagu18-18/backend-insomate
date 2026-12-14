import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    webpUrl: { type: String, default: '' },
    src480: { type: String, default: '' },
    src960: { type: String, default: '' },
    src1440: { type: String, default: '' },
    avif960: { type: String, default: '' },
    alt: { type: String, required: true },
    role: { type: String, default: 'Product View' }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    brand: {
      type: String,
      required: true,
      enum: ['HP', 'Dell', 'Lenovo', 'Acer', 'ASUS', 'Desktop Computers']
    },
    categories: [{ type: String, trim: true }],
    deviceType: { type: String, enum: ['laptop', 'desktop'], default: 'laptop' },
    processor: { type: String, required: true, trim: true },
    processorFamily: { type: String, default: 'Intel Core i5', trim: true },
    ram: { type: String, required: true, trim: true },
    ramGb: { type: Number, default: 8 },
    storage: { type: String, required: true, trim: true },
    storageGb: { type: Number, default: 256 },
    display: { type: String, default: '14" Full HD Anti-Glare' },
    graphics: { type: String, default: 'Intel Integrated Graphics' },
    os: { type: String, default: 'Windows 11 Pro Ready' },
    conditionGrade: {
      type: String,
      enum: ['Grade A+', 'Grade A', 'Grade B+'],
      default: 'Grade A+'
    },
    conditionNotes: { type: String, default: '' },
    batteryHealth: { type: String, default: '85%+ Verified Health' },
    inspectionChecklist: [{ type: String }],
    ports: [{ type: String }],
    warrantyMonths: { type: Number, default: 6 },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 1 },
    featured: { type: Boolean, default: false },
    bestDeal: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    images: [productImageSchema]
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', brand: 'text', processor: 'text', shortDescription: 'text' });

export default mongoose.model('Product', productSchema);
