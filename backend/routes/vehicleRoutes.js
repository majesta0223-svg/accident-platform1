const router = require('express').Router();
const { addVehicle, getMyVehicles, updateVehicle } = require('../controllers/vehicleController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);
router.post('/',   authorize('driver'), addVehicle);
router.get('/my',  getMyVehicles);
router.put('/:id', authorize('driver'), updateVehicle);

module.exports = router;