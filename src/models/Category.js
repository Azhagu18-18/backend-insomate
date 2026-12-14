import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    badge: { type: String, default: '' },
    isFeatured: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    incomingNotice: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Category', categorySchema);
