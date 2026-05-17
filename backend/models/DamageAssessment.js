const mongoose = require('mongoose');

const damageAssessmentSchema = new mongoose.Schema(
  {
    accident: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Accident',
      required: true,
    },
    assessedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    vehicleDamage: {
      description: { type: String },
      amount:      { type: Number, default: 0 },
    },
    medicalExpenses: {
      description: { type: String },
      amount:      { type: Number, default: 0 },
    },
    otherDamages: {
      description: { type: String },
      amount:      { type: Number, default: 0 },
    },
    totalAmount: { type: Number, default: 0 },
    notes:       { type: String },
    assessDate:  { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DamageAssessment', damageAssessmentSchema);