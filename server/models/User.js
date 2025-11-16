const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  avatar: {
    type: String,
    default: '👤'
  },
  profilePicture: {
    type: String,
    default: null
  },
  role: {
    type: String,
    default: 'Member'
  },
  points: {
    type: Number,
    default: 0
  },
  password: {
    type: String,
    // Optional: for future auth
  }
}, {
  timestamps: true
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ points: -1 });

module.exports = mongoose.model('User', userSchema);

