import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['bulk', 'contact'], default: 'bulk' },
    businessName: { type: String, default: '', trim: true },
    contactPerson: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    businessType: { type: String, default: '', trim: true },
    productRequirements: { type: String, default: '', trim: true },
    estimatedQuantity: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true },
    status: { type: String, enum: ['new', 'contacted', 'quoted', 'closed'], default: 'new' },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.Enquiry) {
  delete mongoose.models.Enquiry;
}

export default mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
