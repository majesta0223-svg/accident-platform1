const mongoose = require('mongoose');

const insuranceClaimSchema = new mongoose.Schema(
  {
    accident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
      required: true,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    damageAssessment: {
      vehicleDamage:   { type: Number, default: 0 },
      medicalExpenses: { type: Number, default: 0 },
      otherDamages:    { type: Number, default: 0 },
      totalEstimated:  { type: Number, default: 0 },
    },
    approvedAmount:  { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'approved', 'rejected', 'paid'],
      default: 'submitted',
    },
    rejectionReason: { type: String },
    notes:           { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InsuranceClaim', insuranceClaimSchema);