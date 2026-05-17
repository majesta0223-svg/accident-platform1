const PoliceReview = require('../models/PoliceReview');
const Accident     = require('../models/Accident');
const { createNotification } = require('../utils/notificationHelper');

// POST /api/police/review/:accidentId
exports.createPoliceReview = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });
    if (accident.policeReview)
      return res.status(400).json({ success: false, message: 'Аль хэдийн шалгагдсан' });

    const { isMinorAccident, faultParty, faultPercentage, findings, violationCode, protocolNumber } = req.body;

    const review = await PoliceReview.create({
      accident:        accident._id,
      reviewedBy:      req.user._id,
      isMinorAccident,
      faultParty,
      faultPercentage,
      findings,
      violationCode,
      protocolNumber,
    });

    await Accident.findByIdAndUpdate(accident._id, {
      policeReview:    review._id,
      isMinorAccident,
      status:          'police_reviewed',
    });

    await createNotification(
      accident.reportedBy,
      'Цагдаагийн шалгалт дууслаа',
      `${accident.accidentNumber} — ${isMinorAccident ? 'Хөнгөн осол' : 'Хүнд осол'} гэж тогтоолоо`,
      'police_reviewed',
      accident._id
    );

    res.status(201).json({ success: true, review });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/police/accidents
exports.getPoliceAccidents = async (req, res) => {
  try {
    const query = req.query.status ? { status: req.query.status } : {};
    const accidents = await Accident.find(query)
      .populate('reportedBy', 'firstName lastName phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: accidents.length, accidents });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/police/review/:accidentId
exports.getPoliceReview = async (req, res) => {
  try {
    const review = await PoliceReview.findOne({ accident: req.params.accidentId })
      .populate('reviewedBy', 'firstName lastName badgeNumber')
      .populate('faultParty', 'firstName lastName');
    if (!review)
      return res.status(404).json({ success: false, message: 'Шалгалт олдсонгүй' });
    res.json({ success: true, review });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};