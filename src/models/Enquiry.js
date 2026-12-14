import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['course', 'contact', 'stock_alert'],
      default: 'contact'
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    college: { type: String, trim: true, default: '' },
    courseSlug: { type: String, trim: true, default: '' },
    preferredBatch: { type: String, trim: true, default: '' },
    subject: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'enrolled', 'closed'],
      default: 'new'
    },
    adminNotes: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
