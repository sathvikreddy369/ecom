const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { 
  registerVendor, 
  getVendorStats, 
  getCurrentVendor,
  getAllVendors, // New
  approveVendor  // New
} = require('../controllers/vendorController');

// Public/User Routes
router.post('/register', protect, registerVendor);
router.get('/me', protect, getCurrentVendor);
router.get('/stats', protect, getVendorStats);

// ADMIN Routes (Prefixed with /admin)
router.get('/admin/all', protect, getAllVendors);
router.put('/admin/approve/:id', protect, approveVendor);

module.exports = router;