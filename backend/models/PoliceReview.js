const mongoose = require('mongoose');

const policeReviewSchema = new mongoose.Schema(
  {
    accident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
      required: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isMinorAccident: {
      type: Boolean,
      required: true,
    },
    faultParty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    faultPercentage: { type: Number, min: 0, max: 100 },
    findings:        { type: String, required: true },
    violationCode:   { type: String },
    reviewDate:      { type: Date, default: Date.now },
    protocolNumber:  { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PoliceReview', policeReviewSchema);