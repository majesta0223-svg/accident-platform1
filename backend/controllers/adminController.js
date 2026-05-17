const User           = require('../models/User');
const Accident       = require('../models/Accident');
const InsuranceClaim = require('../models/InsuranceClaim');

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/admin/users/:id/toggle-status
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ success: false, message: 'Хэрэглэгч олдсонгүй' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalAccidents, pendingAccidents, totalClaims, approvedClaims] =
      await Promise.all([
        User.countDocuments(),
        Accident.countDocuments(),
        Accident.countDocuments({ status: 'pending' }),
        InsuranceClaim.countDocuments(),
        InsuranceClaim.countDocuments({ status: 'approved' }),
      ]);

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const accidentsByStatus = await Accident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalAccidents,
        pendingAccidents,
        totalClaims,
        approvedClaims,
        usersByRole,
        accidentsByStatus,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/admin/accidents
exports.getAllAccidents = async (req, res) => {
  try {
    const accidents = await Accident.find()
      .populate('reportedBy', 'firstName lastName phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: accidents.length, accidents });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};