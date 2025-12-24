const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { addAddress, getMyAddresses } = require('../controllers/addressController');

// All routes here are protected
router.post('/', protect, addAddress);
router.get('/', protect, getMyAddresses);

module.exports = router;