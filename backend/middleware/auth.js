const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token)
      return res.status(401).json({ success: false, message: 'Нэвтрээгүй байна' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findById(decoded.id);

    if (!user || !user.isActive)
      return res.status(401).json({ success: false, message: 'Хэрэглэгч олдсонгүй' });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token буруу эсвэл хугацаа дууссан' });
  }
};

module.exports = { protect };