const mongoose = require('mongoose');

const collaborationRequestSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  message: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes
collaborationRequestSchema.index({ projectId: 1, requesterId: 1 });
collaborationRequestSchema.index({ ownerId: 1, status: 1 });
collaborationRequestSchema.index({ requesterId: 1, status: 1 });

module.exports = mongoose.model('CollaborationRequest', collaborationRequestSchema);

