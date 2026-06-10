const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['Login', 'Task Created', 'Task Updated', 'Task Deleted', 'User Deleted', 'User Status Updated'],
  },
  details: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
