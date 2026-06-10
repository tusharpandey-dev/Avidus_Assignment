const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const Task = require('../models/Task');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // Also delete all tasks associated with this user
      await Task.deleteMany({ user: user._id });

      // Delete the user
      await User.deleteOne({ _id: user._id });

      // Log activity
      await ActivityLog.create({
        user: req.user._id,
        action: 'User Deleted',
        details: `Deleted user: ${user.name} (${user.email})`,
      });

      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user status
// @route   PUT /api/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.status = req.body.status || user.status;

      const updatedUser = await user.save();

      // Log activity
      await ActivityLog.create({
        user: req.user._id,
        action: 'User Status Updated',
        details: `Updated status of user ${user.name} to ${updatedUser.status}`,
      });

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get system stats
// @route   GET /api/users/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'Completed' });
    const pendingTasks = await Task.countDocuments({ status: 'Pending' });

    res.json({
      totalUsers,
      totalTasks,
      completedTasks,
      pendingTasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = {
  getUsers,
  deleteUser,
  updateUserStatus,
  getStats
};
