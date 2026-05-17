const Vehicle = require('../models/Vehicle');

// POST /api/vehicles
exports.addVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ success: true, vehicle });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/vehicles/my
exports.getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id });
    res.json({ success: true, vehicles });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/vehicles/:id
exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!vehicle)
      return res.status(404).json({ success: false, message: 'Олдсонгүй' });
    res.json({ success: true, vehicle });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};