const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const { getPendingVendors, approveVendor } = require('../controllers/adminController');

router.get('/pending-vendors', protect, adminOnly, getPendingVendors);
router.post('/approve-vendor', protect, adminOnly, approveVendor);

module.exports = router;