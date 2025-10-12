import mongoose, { Document, Schema } from 'mongoose';

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  template: string;
  content: {
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
      linkedin?: string;
      portfolio?: string;
    };
    summary: string;
    experience: Array<{
      title: string;
      company: string;
      location: string;
      startDate: string;
      endDate: string;
      current: boolean;
      description: string;
    }>;
    education: Array<{
      degree: string;
      school: string;
      location: string;
      graduationDate: string;
      gpa?: string;
    }>;
    skills: string[];
    certifications?: Array<{
      name: string;
      issuer: string;
      date: string;
    }>;
  };
  atsScore: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Resume title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  template: {
    type: String,
    required: true,
    default: 'modern'
  },
  content: {
    personalInfo: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      location: { type: String, required: true },
      linkedin: { type: String },
      portfolio: { type: String }
    },
    summary: {
      type: String,
      maxlength: [500, 'Summary cannot be more than 500 characters']
    },
    experience: [{
      title: { type: String, required: true },
      company: { type: String, required: true },
      location: { type: String, required: true },
      startDate: { type: String, required: true },
      endDate: { type: String },
      current: { type: Boolean, default: false },
      description: { type: String, required: true }
    }],
    education: [{
      degree: { type: String, required: true },
      school: { type: String, required: true },
      location: { type: String, required: true },
      graduationDate: { type: String, required: true },
      gpa: { type: String }
    }],
    skills: [{
      type: String,
      trim: true
    }],
    certifications: [{
      name: { type: String, required: true },
      issuer: { type: String, required: true },
      date: { type: String, required: true }
    }]
  },
  atsScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for faster queries
ResumeSchema.index({ userId: 1, createdAt: -1 });
ResumeSchema.index({ isPublic: 1 });

export default mongoose.models.Resume || mongoose.model<IResume>('Resume', ResumeSchema);
