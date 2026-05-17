const DamageAssessment = require('../models/DamageAssessment');
const Accident         = require('../models/Accident');
const { createNotification } = require('../utils/notificationHelper');

// POST /api/assessment/:accidentId
exports.createAssessment = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });

    if (accident.status !== 'police_reviewed')
      return res.status(400).json({
        success: false,
        message: 'Цагдаагийн шалгалт дуусаагүй байна',
      });

    if (accident.damageAssessment)
      return res.status(400).json({
        success: false,
        message: 'Үнэлгээ аль хэдийн хийгдсэн байна',
      });

    const { vehicleDamage, medicalExpenses, otherDamages, notes } = req.body;

    const vAmount = Number(vehicleDamage?.amount   || 0);
    const mAmount = Number(medicalExpenses?.amount  || 0);
    const oAmount = Number(otherDamages?.amount     || 0);
    const total   = vAmount + mAmount + oAmount;

    const assessment = await DamageAssessment.create({
      accident:        accident._id,
      assessedBy:      req.user._id,
      vehicleDamage:   { ...vehicleDamage,   amount: vAmount },
      medicalExpenses: { ...medicalExpenses, amount: mAmount },
      otherDamages:    { ...otherDamages,    amount: oAmount },
      totalAmount:     total,
      notes,
    });

    await Accident.findByIdAndUpdate(accident._id, {
      damageAssessment: assessment._id,
      status:           'assessed',
    });

    await createNotification(
      accident.reportedBy,
      'Хохирлын үнэлгээ дууслаа',
      `Таны ${accident.accidentNumber} ослын хохирлын үнэлгээ дууслаа. Нийт дүн: ${total.toLocaleString()}₮`,
      'status_updated',
      accident._id
    );

    res.status(201).json({
      success: true,
      message: 'Үнэлгээ амжилттай бүртгэгдлээ',
      assessment,
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/assessment — Үнэлгээ хүлээж буй ослууд
exports.getAssessments = async (req, res) => {
  try {
    const accidents = await Accident.find({ status: 'police_reviewed' })
      .populate('reportedBy', 'firstName lastName phone')
      .populate('policeReview')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: accidents.length, accidents });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/assessment/:accidentId — Нэг ослын үнэлгээ
exports.getAssessmentByAccident = async (req, res) => {
  try {
    const assessment = await DamageAssessment.findOne({
      accident: req.params.accidentId,
    }).populate('assessedBy', 'firstName lastName');

    if (!assessment)
      return res.status(404).json({ success: false, message: 'Үнэлгээ олдсонгүй' });

    res.json({ success: true, assessment });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};