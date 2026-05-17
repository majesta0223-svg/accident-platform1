const router = require('express').Router();
const {
  getAllUsers,
  toggleUserStatus,
  getDashboardStats,
  getAllAccidents,
} = require('../controllers/adminController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect, authorize('admin'));
router.get('/users',                     getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/stats',                     getDashboardStats);
router.get('/accidents',                 getAllAccidents);

module.exports = router;