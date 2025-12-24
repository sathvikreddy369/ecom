// const express = require('express');
// const router = express.Router();
// const { protect } = require('../middlewares/authMiddleware');
// const { 
//   createOrder, 
//   verifyPayment, 
//   getMyOrders, 
//   getVendorOrders, 
//   updateOrderStatus 
// } = require('../controllers/orderController');

// // --- User Routes ---
// // 1. Initiate Razorpay Order
// router.post('/create', protect, createOrder);

// // 2. Verify Payment & Place Final Order
// router.post('/verify', protect, verifyPayment);

// // 3. View My Order History
// router.get('/my-orders', protect, getMyOrders);

// // --- Vendor Routes ---
// // 4. View Orders Assigned to Vendor
// router.get('/vendor-orders', protect, getVendorOrders);

// // 5. Update Status (Packed, Shipped, etc.)
// router.put('/status', protect, updateOrderStatus);

// module.exports = router;


const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { 
  createOrder, 
  getMyOrders, 
  getVendorOrders, 
  updateOrderStatus 
} = require('../controllers/orderController');

// --- User Routes ---

// 1. Place Order (Directly, no verification needed)
router.post('/create', protect, createOrder);

// 2. View My Order History
router.get('/my-orders', protect, getMyOrders);

// --- Vendor Routes ---

// 3. View Orders Assigned to Vendor
router.get('/vendor-orders', protect, getVendorOrders);

// 4. Update Status (Packed, Shipped, etc.)
router.put('/status', protect, updateOrderStatus);

module.exports = router;