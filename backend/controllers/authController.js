const User = require('../models/User');
const jwt  = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, role, nationalId, badgeNumber, companyName } = req.body;
    const exists = await User.findOne({ $or: [{ email }, { phone }] });
    if (exists)
      return res.status(400).json({ success: false, message: 'И-мэйл эсвэл утас аль хэдийн бүртгэлтэй' });
    const user  = await User.create({
      firstName, lastName, email, phone, password,
      role: role || 'driver',
      nationalId, badgeNumber, companyName
    });
    const token = generateToken(user._id);
    res.status(201).json({
      success: true, token,
      user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role }
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'И-мэйл, нууц үг оруулна уу' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'И-мэйл эсвэл нууц үг буруу байна' });
    if (!user.isActive)
      return res.status(401).json({ success: false, message: 'Бүртгэл идэвхгүй болсон байна' });
    const token = generateToken(user._id);
    res.json({
      success: true, token,
      user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role }
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword)))
      return res.status(400).json({ success: false, message: 'Одоогийн нууц үг буруу байна' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Нууц үг амжилттай солигдлоо' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/auth/check-email
exports.checkEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ success: false, message: 'Энэ и-мэйлтэй хэрэглэгч олдсонгүй' });
    res.json({ success: true, message: 'И-мэйл олдлоо' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ success: false, message: 'Нууц үг хамгийн багадаа 6 тэмдэгт байна' });
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ success: false, message: 'Хэрэглэгч олдсонгүй' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Нууц үг амжилттай сэргээгдлээ' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};