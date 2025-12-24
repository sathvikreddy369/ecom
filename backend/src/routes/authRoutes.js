const express = require('express');
const router = express.Router();

// Import Controller functions
const { requestOTP, verifyOTP, getMe, updateProfile} = require('../controllers/authController');

// --- CHANGE THIS LINE ---
// Add 's' to middleware -> middlewares
const { protect } = require('../middlewares/authMiddleware'); 

// Public Routes
router.post('/otp-request', requestOTP);
router.post('/otp-verify', verifyOTP);

// Protected Routes
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
module.exports = router;