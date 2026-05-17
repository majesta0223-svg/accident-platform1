const router = require('express').Router();
const {
  createAccident,
  getAccidents,
  getAccidentById,
  updateAccident,
  updateAccidentStatus,
} = require('../controllers/accidentController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);
router.post('/',            createAccident);
router.get('/',             getAccidents);
router.get('/:id',          getAccidentById);
router.put('/:id',          authorize('driver'), updateAccident);
router.patch('/:id/status', authorize('police', 'insurance', 'admin'), updateAccidentStatus);

module.exports = router;