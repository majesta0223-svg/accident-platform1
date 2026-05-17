const router = require('express').Router();
const {
  uploadEvidence,
  uploadMultipleEvidence,
  getEvidenceByAccident,
} = require('../controllers/evidenceController');
const { protect }                      = require('../middleware/auth');
const { uploadSingle, uploadMultiple } = require('../middleware/upload');

router.use(protect);
router.post('/upload/:accidentId',          uploadSingle,   uploadEvidence);
router.post('/upload-multiple/:accidentId', uploadMultiple, uploadMultipleEvidence);
router.get('/:accidentId',                  getEvidenceByAccident);

module.exports = router;