import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 120 },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, trim: true, maxlength: 40 },
    company: { type: String, trim: true, maxlength: 160 },
    interest: { type: String, trim: true, maxlength: 240 },
    status: { type: String, enum: ['New', 'Contacted', 'Converted', 'Lost'], default: 'New' },
    nextFollowUp: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 5000, default: '' }
  },
  { timestamps: true }
);

customerSchema.index({ name: 'text', email: 'text', company: 'text', phone: 'text', interest: 'text' });

export default mongoose.model('Customer', customerSchema);
