import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, enum: ['SEO', 'Digital Marketing'], required: true },
    badge: { type: String, default: 'Career Track' },
    duration: { type: String, required: true },
    mode: { type: String, default: 'Hybrid (Classroom + Live Projects)' },
    fee: { type: Number, required: true },
    summary: { type: String, required: true },
    outcomes: [{ type: String }],
    practicalProjects: [{ type: String }],
    curriculum: [
      {
        moduleTitle: String,
        topics: [String]
      }
    ],
    faq: [
      {
        q: String,
        a: String
      }
    ],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);
