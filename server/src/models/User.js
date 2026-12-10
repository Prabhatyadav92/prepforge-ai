import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export const TARGET_ROLES = [
  'MERN Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Software Engineer',
];

export const EXPERIENCE_LEVELS = [
  'Student',
  'Fresher',
  '0-1 Years',
  '1-2 Years',
];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
      index: true,
    },
    collegeName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    graduationYear: {
      type: Number,
      min: [2015, 'Graduation year must be 2015 or later'],
      max: [2035, 'Graduation year must be 2035 or earlier'],
      default: 2026,
    },
    targetRole: {
      type: String,
      enum: TARGET_ROLES,
      default: 'MERN Stack Developer',
    },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: 'Student',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpire: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, createdAt: -1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

userSchema.methods.createPasswordResetToken = function createPasswordResetToken() {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');
  this.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  return rawToken;
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    fullName: this.fullName,
    email: this.email,
    role: this.role,
    collegeName: this.collegeName,
    graduationYear: this.graduationYear,
    targetRole: this.targetRole,
    experienceLevel: this.experienceLevel,
    bio: this.bio,
    skills: this.skills,
    avatarUrl: this.avatarUrl,
    isActive: this.isActive,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
