const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');

// Parent requests a contract (role check can be customized)
router.post('/request', auth, contractController.requestContract);

// Admin/Bursar approves or rejects
router.put('/:id/approve', auth, rbac('admin', 'bursar', 'principal'), contractController.approveContract);
router.put('/:id/reject', auth, rbac('admin', 'bursar', 'principal'), contractController.rejectContract);

// List contracts
router.get('/', auth, contractController.listContracts);

module.exports = router;
