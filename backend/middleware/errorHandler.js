const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV === 'development') console.error(err);

  if (err.name === 'CastError')
    return res.status(400).json({ success: false, message: 'Буруу ID формат' });

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ success: false, message: `${field} аль хэдийн бүртгэлтэй` });
  }

  if (err.name === 'ValidationError') {
    const msgs = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: msgs.join('. ') });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Серверийн алдаа',
  });
};

module.exports = errorHandler;