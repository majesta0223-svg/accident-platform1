const mongoose = require('mongoose');

const accidentSchema = new mongoose.Schema(
  {
    accidentNumber: { type: String, unique: true },

    reportedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    involvedParties: [
      {
        user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
        role:    { type: String, enum: ['driver', 'passenger', 'pedestrian'], default: 'driver' },
      },
    ],

    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
      address:     { type: String },
    },

    description:      { type: String, required: true },
    accidentDate:     { type: Date, default: Date.now },
    weatherCondition: { type: String, enum: ['clear', 'rainy', 'foggy', 'snowy', 'icy', 'other'] },
    roadCondition:    { type: String, enum: ['dry', 'wet', 'icy', 'unpaved', 'other'] },

    injuries: {
      hasInjury:   { type: Boolean, default: false },
      count:       { type: Number, default: 0 },
      description: String,
    },

    propertyDamage: {
      estimated:   { type: Number, default: 0 },
      description: String,
    },

    status: {
      type: String,
      enum: [
        'pending',
        'police_reviewing',
        'police_reviewed',
        'assessing',
        'assessed',
        'claim_submitted',
        'claim_processing',
        'claim_approved',
        'claim_rejected',
        'closed',
      ],
      default: 'pending',
    },

    isMinorAccident:  { type: Boolean, default: null },
    evidence:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' }],
    policeReview:     { type: mongoose.Schema.Types.ObjectId, ref: 'PoliceReview' },
    damageAssessment: { type: mongoose.Schema.Types.ObjectId, ref: 'DamageAssessment' },
    insuranceClaim:   { type: mongoose.Schema.Types.ObjectId, ref: 'InsuranceClaim' },
  },
  { timestamps: true }
);

accidentSchema.index({ location: '2dsphere' });

accidentSchema.pre('save', async function (next) {
  if (!this.accidentNumber) {
    const count = await mongoose.model('Accident').countDocuments();
    const year  = new Date().getFullYear();
    this.accidentNumber = `ACC-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Accident', accidentSchema);