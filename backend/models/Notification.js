const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'accident_registered',
        'police_assigned',
        'police_reviewed',
        'claim_submitted',
        'claim_approved',
        'claim_rejected',
        'status_updated',
        'general',
      ],
      default: 'general',
    },
    accident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);