const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema(
  {
    accident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileType: {
      type: String,
      enum: ['image', 'video', 'document'],
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: { type: String },
    fileName: { type: String },
    fileSize: { type: Number },
    description: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Evidence', evidenceSchema);