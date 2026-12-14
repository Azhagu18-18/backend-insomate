import mongoose from 'mongoose';

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    hero: {
      eyebrow: String,
      headline: String,
      subheadline: String,
      primaryCtaText: String,
      secondaryCtaText: String,
      heroImage: String
    },
    banners: [
      {
        title: String,
        subtitle: String,
        badge: String,
        ctaText: String,
        ctaLink: String,
        active: { type: Boolean, default: true }
      }
    ],
    contactInfo: {
      email: String,
      phone: String,
      whatsapp: String,
      address: String,
      mapEmbedUrl: String
    },
    faq: [
      {
        q: String,
        a: String
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model('SiteContent', siteContentSchema);
