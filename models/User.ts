import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  plan: 'free' | 'professional' | 'enterprise';
  isActive: boolean;
  stripeCustomerId?: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  subscriptionId?: string;
  paymentDate?: Date;
  resumes: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  plan: {
    type: String,
    enum: ['free', 'professional', 'enterprise'],
    default: 'free'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  stripeCustomerId: {
    type: String,
    default: null
  },
  stripeSessionId: {
    type: String,
    default: null
  },
  stripePaymentIntentId: {
    type: String,
    default: null
  },
  subscriptionId: {
    type: String,
    default: null
  },
  paymentDate: {
    type: Date,
    default: null
  },
  resumes: [{
    type: Schema.Types.ObjectId,
    ref: 'Resume'
  }]
}, {
  timestamps: true
});

// Index for faster queries (email index is handled by unique: true)
UserSchema.index({ createdAt: -1 });

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
