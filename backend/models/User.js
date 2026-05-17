const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName:   { type: String, required: true, trim: true },
    lastName:    { type: String, required: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true },
    phone:       { type: String, required: true, unique: true },
    password:    { type: String, required: true, minlength: 6, select: false },
    role: {
      type:    String,
      enum:    ['driver', 'police', 'assessor', 'insurance', 'admin'],
      default: 'driver',
    },
    nationalId:  { type: String, sparse: true },
    isActive:    { type: Boolean, default: true },
    badgeNumber: { type: String, sparse: true },
    companyName: { type: String },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return await bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);