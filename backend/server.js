const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const morgan   = require('morgan');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config();
const app = express();

app.use(cors({
  origin:      'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/accidents',   require('./routes/accidentRoutes'));
app.use('/api/vehicles',    require('./routes/vehicleRoutes'));
app.use('/api/evidence',    require('./routes/evidenceRoutes'));
app.use('/api/claims',      require('./routes/claimRoutes'));
app.use('/api/police',      require('./routes/policeRoutes'));
app.use('/api/assessment',  require('./routes/assessmentRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin',       require('./routes/adminRoutes'));

app.get('/', (req, res) => res.json({ message: 'API ажиллаж байна ✅' }));

app.use(require('./middleware/errorHandler'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB холбогдлоо');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 Server http://localhost:${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => {
    console.error('❌ MongoDB алдаа:', err.message);
    process.exit(1);
  });