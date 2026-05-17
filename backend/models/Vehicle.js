const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    plateNumber: {
      type: String,
      required: [true, 'Улсын дугаар оруулна уу'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    make: {
      type: String,
      required: [true, 'Маркийг оруулна уу'], // Toyota, Hyundai...
    },
    model: {
      type: String,
      required: [true, 'Загварыг оруулна уу'], // Camry, Tucson...
    },
    year: {
      type: Number,
      required: [true, 'Үйлдвэрлэсэн оныг оруулна уу'],
    },
    color: {
      type: String,
    },
    vinNumber: {
      type: String,
      unique: true,
      sparse: true, // null байхыг зөвшөөрнө
    },
    insuranceNumber: {
      type: String,
    },
    insuranceExpiry: {
      type: Date,
    },
    type: {
      type: String,
      enum: ['car', 'truck', 'motorcycle', 'bus', 'other'],
      default: 'car',
    },
  },
  {
    timestamps: true, // createdAt, updatedAt автоматаар нэмнэ
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);