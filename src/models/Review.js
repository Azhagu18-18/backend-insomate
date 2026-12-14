import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true, trim: true },
    initials: { type: String, required: true, trim: true, maxlength: 3 },
    avatarColor: { type: String, default: '#087BFF' },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    reviewDateLabel: { type: String, required: true },
    text: { type: String, required: true },
    source: {
      type: String,
      enum: ['demo_template', 'google_business_profile'],
      default: 'demo_template'
    },
    isDemo: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
