import mongoose, { Document, Schema } from 'mongoose';

export type TemplateTier = 'free' | 'professional' | 'enterprise';

export interface ITemplate extends Document {
  name: string;
  description: string;
  tier: TemplateTier;
  templateId: string;
  features: string[];
  atsScore: number;
  category: 'professional' | 'creative' | 'technical' | 'executive' | 'minimal';
  previewImage?: string;
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>({
  name: {
    type: String,
    required: [true, 'Template name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  tier: {
    type: String,
    enum: ['free', 'professional', 'enterprise'],
    required: true,
    default: 'free'
  },
  templateId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  features: [{
    type: String,
    trim: true
  }],
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 90
  },
  category: {
    type: String,
    enum: ['professional', 'creative', 'technical', 'executive', 'minimal'],
    required: true
  },
  previewImage: {
    type: String,
    default: null
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for faster queries
TemplateSchema.index({ tier: 1, isActive: 1 });
TemplateSchema.index({ templateId: 1 });
TemplateSchema.index({ category: 1, isActive: 1 });

export default mongoose.models.Template || mongoose.model<ITemplate>('Template', TemplateSchema);

