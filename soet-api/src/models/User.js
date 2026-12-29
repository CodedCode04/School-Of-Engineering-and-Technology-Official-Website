import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'hod', 'teacher', 'student', 'tpo', 'alumni'],
    required: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: function() {
      // Branch is required for everyone except admin and tpo
      return !['admin', 'tpo'].includes(this.role);
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'blocked'],
    default: 'pending'
  },
  // Google account linked to this user, which also proves the email address.
  googleSub: { type: String, select: false },
  // false: registered but not confirmed yet, so no login. true: proven by the emailed
  // link or Google. Missing: older accounts, and accounts an admin vouched for.
  emailVerified: { type: Boolean },
  confirmationSentAt: { type: Date },
  // False while the password is a random one the person has never seen.
  passwordSet: { type: Boolean, default: true },
  // Set after an admin handed out a temporary password.
  mustChangePassword: { type: Boolean, default: false },
  // Raised to end every open session, for example after a password change.
  tokenVersion: { type: Number, default: 0, select: false },
  // Faculty and HOD: what the admin needs to check who is registering.
  employeeId: { type: String },
  designation: { type: String },
  phone: { type: String },
  canVerifyAllBranches: {
    type: Boolean,
    default: false
  },
  chatBlock: {
    blocked: { type: Boolean, default: false },
    until: { type: Date },
    reason: { type: String }
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
