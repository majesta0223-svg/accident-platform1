const router = require('express').Router();
const { submitClaim, getClaims, makeDecision } = require('../controllers/claimController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);
router.post('/:accidentId',      authorize('driver'), submitClaim);
router.get('/',                  getClaims);
router.put('/:claimId/decision', authorize('insurance', 'admin'), makeDecision);

module.exports = router;