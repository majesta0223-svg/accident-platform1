const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({
      success: false,
      message: `Хандах эрхгүй. Шаардлагатай үүрэг: ${roles.join(', ')}`,
    });
  next();
};

module.exports = { authorize };