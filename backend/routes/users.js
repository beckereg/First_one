// const router = require('express').Router();
// const ctrl = require('../controllers/userController');
// const auth = require('../middleware/auth');
// const rbac = require('../middleware/rbac');

// router.get('/', auth, rbac('admin'), ctrl.list);
// router.post('/', auth, rbac('admin'), ctrl.create);
// router.put('/:id/role', auth, rbac('admin'), ctrl.updateRole);
// router.put('/:id/toggle-active', auth, rbac('admin'), ctrl.toggleActive);
// router.put('/:id/reset-password', auth, rbac('admin'), ctrl.resetPassword);

// router.get('/profile', auth, ctrl.getProfile);
// router.put('/profile', auth, ctrl.updateProfile);

// module.exports = router;


const router = require('express').Router();
const ctrl = require('../controllers/userController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

router.get('/', auth, rbac('admin'), ctrl.list);
router.post('/', auth, rbac('admin'), ctrl.create);
router.put('/:id/role', auth, rbac('admin'), ctrl.updateRole);
router.put('/:id/toggle-active', auth, rbac('admin'), ctrl.toggleActive);
router.put('/:id/reset-password', auth, rbac('admin'), ctrl.resetPassword);

// Profile routes - available to authenticated users
router.get('/profile', auth, ctrl.getProfile);
router.put('/profile', auth, ctrl.updateProfile);

// ── NEW: Change Password route ──
router.put('/change-password', auth, ctrl.changePassword);

module.exports = router;