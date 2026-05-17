const Accident = require('../models/Accident');
const User     = require('../models/User');
const { createNotification, createBulkNotifications } = require('../utils/notificationHelper');

// POST /api/accidents
exports.createAccident = async (req, res) => {
  try {
    const {
      description, longitude, latitude, address,
      weatherCondition, roadCondition,
      injuries, propertyDamage, involvedParties,
    } = req.body;

    const accident = await Accident.create({
      reportedBy:      req.user._id,
      description,
      location: {
        type:        'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        address,
      },
      weatherCondition,
      roadCondition,
      injuries:        injuries        ? JSON.parse(injuries)        : {},
      propertyDamage:  propertyDamage  ? JSON.parse(propertyDamage)  : {},
      involvedParties: involvedParties ? JSON.parse(involvedParties) : [],
    });

    // Цагдаа нарт мэдэгдэл явуулах
    const police = await User.find({ role: 'police', isActive: true });
    if (police.length) {
      await createBulkNotifications(
        police.map((p) => p._id),
        'Шинэ осол бүртгэгдлээ',
        `${accident.accidentNumber} — ${address || 'Байршил тодорхойгүй'}`,
        'accident_registered',
        accident._id
      );
    }

    // Жолоочид мэдэгдэл
    await createNotification(
      req.user._id,
      'Ослын бүртгэл амжилттай',
      `Таны осол ${accident.accidentNumber} дугаартайгаар бүртгэгдлээ`,
      'accident_registered',
      accident._id
    );

    res.status(201).json({ success: true, message: 'Осол бүртгэгдлээ', accident });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/accidents
exports.getAccidents = async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'driver') query.reportedBy = req.user._id;
    if (req.query.status) query.status = req.query.status;

    const accidents = await Accident.find(query)
      .populate('reportedBy', 'firstName lastName phone')
      .populate('involvedParties.user', 'firstName lastName')
      .populate('involvedParties.vehicle', 'plateNumber make model')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: accidents.length, accidents });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/accidents/:id
exports.getAccidentById = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.id)
      .populate('reportedBy', 'firstName lastName phone email')
      .populate('involvedParties.user', 'firstName lastName phone')
      .populate('involvedParties.vehicle', 'plateNumber make model year')
      .populate('evidence')
      .populate('policeReview')
      .populate('insuranceClaim');

    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });

    if (
      req.user.role === 'driver' &&
      accident.reportedBy._id.toString() !== req.user._id.toString()
    )
      return res.status(403).json({ success: false, message: 'Хандах эрхгүй' });

    res.json({ success: true, accident });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/accidents/:id
exports.updateAccident = async (req, res) => {
  try {
    let accident = await Accident.findById(req.params.id);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });
    if (accident.status !== 'pending')
      return res.status(400).json({ success: false, message: 'Засах боломжгүй' });

    accident = await Accident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, accident });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/accidents/:id/status
exports.updateAccidentStatus = async (req, res) => {
  try {
    const accident = await Accident.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('reportedBy');

    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });

    await createNotification(
      accident.reportedBy._id,
      'Ослын төлөв өөрчлөгдлөө',
      `${accident.accidentNumber} ослын төлөв "${req.body.status}" болов`,
      'status_updated',
      accident._id
    );

    res.json({ success: true, accident });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};