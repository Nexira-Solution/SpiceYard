import mongoose from 'mongoose';

const NewsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    source: { type: String, default: 'homepage' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.Newsletter) {
  delete mongoose.models.Newsletter;
}

export default mongoose.models.Newsletter || mongoose.model('Newsletter', NewsletterSchema);
