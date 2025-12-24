const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { createProduct, getProducts, getProductById } = require('../controllers/productController');
const { upload } = require('../config/cloudinary'); // Import Multer

// Allow up to 5 images upload
router.post('/', protect, upload.array('images', 5), createProduct);

router.get('/', getProducts);
router.get('/:id', getProductById);

module.exports = router;