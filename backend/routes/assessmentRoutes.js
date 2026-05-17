const router = require('express').Router();
const {
  createAssessment,
  getAssessments,
  getAssessmentByAccident,
} = require('../controllers/assessmentController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.post('/:accidentId', authorize('assessor', 'admin'), createAssessment);
router.get('/',             authorize('assessor', 'admin'), getAssessments);
router.get('/:accidentId',  getAssessmentByAccident);

module.exports = router;