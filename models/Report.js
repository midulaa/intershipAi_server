const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  goalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WeeklyGoal',
    required: true
  },
  internId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  projectLink: {
    type: String,
    trim: true
  },
  fileName: {
    type: String,
    trim: true
  },
  filePath: {
    type: String,
    trim: true
  },
  hoursWorked: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'needs_revision'],
    default: 'pending'
  },
  feedback: {
    type: String,
    trim: true
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);