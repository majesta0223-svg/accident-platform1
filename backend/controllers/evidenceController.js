const Evidence = require('../models/Evidence');
const Accident = require('../models/Accident');

// POST /api/evidence/upload/:accidentId
exports.uploadEvidence = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });
    if (!req.file)
      return res.status(400).json({ success: false, message: 'Файл оруулна уу' });

    let fileType = 'document';
    if (req.file.mimetype.startsWith('image/')) fileType = 'image';
    if (req.file.mimetype.startsWith('video/')) fileType = 'video';

    const evidence = await Evidence.create({
      accident:    accident._id,
      uploadedBy:  req.user._id,
      fileType,
      fileUrl:     `/uploads/${req.file.filename}`,
      publicId:    req.file.filename,
      fileName:    req.file.originalname,
      fileSize:    req.file.size,
      description: req.body.description,
    });

    await Accident.findByIdAndUpdate(accident._id, {
      $push: { evidence: evidence._id },
    });

    res.status(201).json({ success: true, message: 'Файл хуулагдлаа', evidence });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/evidence/upload-multiple/:accidentId
exports.uploadMultipleEvidence = async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident)
      return res.status(404).json({ success: false, message: 'Осол олдсонгүй' });
    if (!req.files?.length)
      return res.status(400).json({ success: false, message: 'Файл оруулна уу' });

    const list = await Promise.all(
      req.files.map((file) => {
        let fileType = 'document';
        if (file.mimetype.startsWith('image/')) fileType = 'image';
        if (file.mimetype.startsWith('video/')) fileType = 'video';
        return Evidence.create({
          accident:   accident._id,
          uploadedBy: req.user._id,
          fileType,
          fileUrl:    `/uploads/${file.filename}`,
          publicId:   file.filename,
          fileName:   file.originalname,
          fileSize:   file.size,
        });
      })
    );

    await Accident.findByIdAndUpdate(accident._id, {
      $push: { evidence: { $each: list.map((e) => e._id) } },
    });

    res.status(201).json({ success: true, message: `${list.length} файл хуулагдлаа`, evidence: list });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/evidence/:accidentId
exports.getEvidenceByAccident = async (req, res) => {
  try {
    const evidence = await Evidence.find({ accident: req.params.accidentId })
      .populate('uploadedBy', 'firstName lastName role');
    res.json({ success: true, count: evidence.length, evidence });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};