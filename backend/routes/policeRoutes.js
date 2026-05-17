const router = require('express').Router();
const {
  createPoliceReview,
  getPoliceAccidents,
  getPoliceReview,
} = require('../controllers/policeController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect, authorize('police', 'admin'));
router.post('/review/:accidentId', createPoliceReview);
router.get('/accidents',           getPoliceAccidents);
router.get('/review/:accidentId',  getPoliceReview);

module.exports = router;