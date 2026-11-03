import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  program: {
    type: String,
    enum: ['B.Tech', 'M.Tech', 'M.Tech (Working Professionals)', 'Diploma', 'Other'],
    default: 'B.Tech'
  },
  intake: {
    type: Number,
    default: 30
  },
  duration: {
    type: String,
    default: '4 Years'
  }
}, { timestamps: true });

export default mongoose.model('Branch', branchSchema);
