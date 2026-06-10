const ActivityLog = require('../models/ActivityLog');

// @desc    Get all activity logs
// @route   GET /api/activities
// @access  Private/Admin
const getActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getActivities,
};
