const InsuranceClaim = require('../models/InsuranceClaim');
const Accident       = require('../models/Accident');
const { createNotification } = require('../utils/notificationHelper');

// POST /api/claims/:accidentId
exports.submitClaim = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });
    if (['pending', 'police_reviewing'].includes(accident.status))
      return res.status(400).json({ success: false, message: 'Цагдаагийн шалгалт дуусаагүй' });
    if (accident.insuranceClaim)
      return res.status(400).json({ success: false, message: 'Нэхэмжлэл аль хэдийн гаргасан' });

    const { damageAssessment, notes } = req.body;

    const claim = await InsuranceClaim.create({
      accident:         accident._id,
      claimant:         req.user._id,
      damageAssessment: damageAssessment ? JSON.parse(damageAssessment) : {},
      notes,
    });

    await Accident.findByIdAndUpdate(accident._id, {
      insuranceClaim: claim._id,
      status:         'claim_submitted',
    });

    res.status(201).json({ success: true, message: 'Нэхэмжлэл гаргагдлаа', claim });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/claims
exports.getClaims = async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'driver') query.claimant = req.user._id;
    if (req.query.status) query.status = req.query.status;

    const claims = await InsuranceClaim.find(query)
      .populate('accident', 'accidentNumber accidentDate status')
      .populate('claimant', 'firstName lastName phone')
      .populate('processedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, claims });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/claims/:claimId/decision
exports.makeDecision = async (req, res) => {
  try {
    const { decision, approvedAmount, rejectionReason, notes } = req.body;

    const claim = await InsuranceClaim.findById(req.params.claimId).populate('accident');
    if (!claim)
      return res.status(404).json({ success: false, message: 'Нэхэмжлэл олдсонгүй' });

    const update = {
      status:      decision === 'approved' ? 'approved' : 'rejected',
      processedBy: req.user._id,
      notes,
      ...(decision === 'approved' ? { approvedAmount } : { rejectionReason }),
    };

    await InsuranceClaim.findByIdAndUpdate(claim._id, update);
    await Accident.findByIdAndUpdate(claim.accident._id, {
      status: decision === 'approved' ? 'claim_approved' : 'claim_rejected',
    });

    await createNotification(
      claim.claimant,
      decision === 'approved' ? 'Нөхөн төлбөр зөвшөөрөгдлөө' : 'Нөхөн төлбөр татгалзлаа',
      decision === 'approved'
        ? `Нөхөн төлбөрийн дүн: ${approvedAmount}₮`
        : `Татгалзсан шалтгаан: ${rejectionReason}`,
      decision === 'approved' ? 'claim_approved' : 'claim_rejected',
      claim.accident._id
    );

    res.json({ success: true, message: decision === 'approved' ? 'Зөвшөөрөгдлөө' : 'Татгалзлаа' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};