// const { prisma } = require('../config/db');
// const razorpay = require('../config/razorpay');
// const crypto = require('crypto');

// // 1. Create Order (Initiate Payment with Razorpay)
// exports.createOrder = async (req, res) => {
//   // Accept addressData (Street/City) OR addressId
//   const { items, addressId, addressData } = req.body; 
//   const userId = req.user.id;

//   try {
//     // A. Handle Address Creation or Selection
//     let finalAddressId = addressId;

//     // If no existing ID provided, create a new address from the form data
//     if (!finalAddressId && addressData) {
//       const newAddress = await prisma.address.create({
//         data: {
//           userId,
//           street: addressData.street,
//           city: addressData.city,
//           pincode: addressData.pincode,
//           tag: "Home", // Default tag
//           latitude: 0.0, // Placeholders for now
//           longitude: 0.0
//         }
//       });
//       finalAddressId = newAddress.id;
//     }

//     if (!finalAddressId) {
//       return res.status(400).json({ message: "Address is required" });
//     }

//     // B. Calculate Total and Validate Stock
//     let totalAmount = 0;
    
//     for (const item of items) {
//       const variant = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
      
//       if (!variant) {
//         return res.status(404).json({ message: `Variant not found: ${item.variantId}` });
//       }
//       if (variant.stock < item.quantity) {
//         return res.status(400).json({ message: `Out of stock: ${variant.id}` });
//       }
      
//       totalAmount += variant.price * item.quantity;
//     }

//     // Delivery Fee Logic (Free above ₹500, else ₹40)
//     const deliveryFee = totalAmount > 500 ? 0 : 40;
//     const finalAmount = totalAmount + deliveryFee;

//     // C. Create Razorpay Order
//     const rzOrder = await razorpay.orders.create({
//       amount: finalAmount * 100, // Amount in paise
//       currency: "INR",
//       receipt: `receipt_${Date.now()}`
//     });

//     // D. Create DB Order (Status: PENDING)
//     const order = await prisma.order.create({
//       data: {
//         userId,
//         totalAmount: finalAmount,
//         deliveryFee,
//         razorpayOrderId: rzOrder.id,
//         paymentStatus: "PENDING"
//       }
//     });

//     // E. Return Order Details + Key + AddressID to Frontend
//     res.json({ 
//       order, 
//       key: process.env.RAZORPAY_KEY_ID, 
//       addressId: finalAddressId 
//     });

//   } catch (error) {
//     console.error("Create Order Error:", error);
//     res.status(500).json({ message: "Error creating order" });
//   }
// };

// // 2. Verify Payment & Split Order (The Crucial Step)
// exports.verifyPayment = async (req, res) => {
//   const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, addressId } = req.body;
  
//   // A. Verify Signature
//   const body = razorpay_order_id + "|" + razorpay_payment_id;
//   const expectedSignature = crypto
//     .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
//     .update(body.toString())
//     .digest('hex');

//   if (expectedSignature !== razorpay_signature) {
//     return res.status(400).json({ message: "Invalid Signature" });
//   }

//   try {
//     // B. Update Parent Order to PAID
//     const order = await prisma.order.update({
//       where: { razorpayOrderId: razorpay_order_id },
//       data: { 
//         paymentStatus: "PAID", 
//         paymentId: razorpay_payment_id 
//       }
//     });

//     // C. Group Items by Vendor
//     const vendorItemsMap = {}; // { vendorId: [ { variantId, quantity, price } ] }

//     for (const item of items) {
//       const variant = await prisma.productVariant.findUnique({ 
//         where: { id: item.variantId },
//         include: { product: true }
//       });
      
//       const vId = variant.product.vendorId;
//       if (!vendorItemsMap[vId]) vendorItemsMap[vId] = [];
      
//       vendorItemsMap[vId].push({
//         variantId: variant.id,
//         quantity: item.quantity,
//         price: variant.price
//       });

//       // D. Decrement Stock
//       await prisma.productVariant.update({
//         where: { id: variant.id },
//         data: { stock: { decrement: item.quantity } }
//       });
//     }

//     // E. Create SubOrders (One per Vendor)
//     for (const [vendorId, subItems] of Object.entries(vendorItemsMap)) {
//       await prisma.subOrder.create({
//         data: {
//           orderId: order.id,
//           vendorId: vendorId,
//           addressId: addressId,
//           status: "CONFIRMED",
//           items: {
//             create: subItems.map(i => ({
//               variantId: i.variantId,
//               quantity: i.quantity,
//               price: i.price
//             }))
//           }
//         }
//       });
//     }

//     res.json({ message: "Order Placed Successfully" });

//   } catch (error) {
//     console.error("Verify Payment Error:", error);
//     // Note: Payment succeeded at gateway but DB update failed. 
//     // In production, this needs a webhook or manual reconciliation.
//     res.status(500).json({ message: "Payment verified but order creation failed" });
//   }
// };

// // 3. Get User's Order History (For Customer Profile)
// exports.getMyOrders = async (req, res) => {
//   try {
//     const orders = await prisma.order.findMany({
//       where: { userId: req.user.id }, // Filter by logged-in user
//       orderBy: { createdAt: 'desc' },
//       include: { 
//         subOrders: { // Include the split orders
//           include: { 
//             items: { 
//               include: { 
//                 variant: { 
//                   include: { product: { select: { name: true, images: true } } } 
//                 } 
//               } 
//             },
//             vendor: { select: { storeName: true } }
//           }
//         } 
//       }
//     });
//     res.json(orders);
//   } catch (error) {
//     console.error("Get My Orders Error:", error);
//     res.status(500).json({ message: "Error fetching orders" });
//   }
// };

// // 4. Get Vendor Orders (For Vendor Dashboard)
// exports.getVendorOrders = async (req, res) => {
//   try {
//     // First, find the vendor profile of the logged-in user
//     const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
    
//     if (!vendor) return res.status(404).json({ message: "Vendor profile not found" });

//     const orders = await prisma.subOrder.findMany({
//       where: { vendorId: vendor.id },
//       include: { 
//         items: { include: { variant: { include: { product: true } } } },
//         deliveryAddress: true 
//       },
//       orderBy: { id: 'desc' }
//     });
//     res.json(orders);
//   } catch (error) {
//     console.error("Get Vendor Orders Error:", error);
//     res.status(500).json({ message: "Error fetching vendor orders" });
//   }
// };

// // 5. Update Order Status (Vendor Action)
// exports.updateOrderStatus = async (req, res) => {
//   const { subOrderId, status } = req.body; // status: PACKED, SHIPPED, DELIVERED
//   try {
//     const updated = await prisma.subOrder.update({
//       where: { id: subOrderId },
//       data: { status }
//     });
//     res.json(updated);
//   } catch (error) {
//     console.error("Update Status Error:", error);
//     res.status(500).json({ message: "Error updating status" });
//   }
// };


const { prisma } = require('../config/db');

// 1. Place Order Directly (Bypassing Razorpay)
exports.createOrder = async (req, res) => {
  const { items, addressData } = req.body; 
  const userId = req.user.id;

  try {
    // A. Handle Address Creation
    // In production, you might check if address already exists, but for now we create new
    const newAddress = await prisma.address.create({
      data: {
        userId,
        street: addressData.street,
        city: addressData.city,
        pincode: addressData.pincode,
        tag: "Home",
        latitude: 0.0, 
        longitude: 0.0
      }
    });

    const addressId = newAddress.id;

    // B. Calculate Total, Validate Stock, Group by Vendor
    let totalAmount = 0;
    const vendorItemsMap = {}; // { vendorId: [ { variantId, quantity, price } ] }
    
    for (const item of items) {
      const variant = await prisma.productVariant.findUnique({ 
        where: { id: item.variantId },
        include: { product: true } 
      });
      
      if (!variant) {
        return res.status(404).json({ message: `Variant not found: ${item.variantId}` });
      }
      if (variant.stock < item.quantity) {
        return res.status(400).json({ message: `Out of stock: ${variant.product.name.en}` });
      }
      
      const price = variant.price;
      totalAmount += price * item.quantity;

      // Grouping logic
      const vId = variant.product.vendorId;
      if (!vendorItemsMap[vId]) vendorItemsMap[vId] = [];
      vendorItemsMap[vId].push({
        variantId: variant.id,
        quantity: item.quantity,
        price: price
      });
    }

    // Delivery Fee Logic
    const deliveryFee = totalAmount > 500 ? 0 : 40;
    const finalAmount = totalAmount + deliveryFee;

    // C. Create Parent Order (Marked as PAID immediately for dev)
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount: finalAmount,
        deliveryFee,
        razorpayOrderId: `SIMULATED_${Date.now()}`, // Dummy ID
        paymentStatus: "PAID" // Direct Success
      }
    });

    // D. Create SubOrders & Decrement Stock
    for (const [vendorId, subItems] of Object.entries(vendorItemsMap)) {
      // Create SubOrder
      await prisma.subOrder.create({
        data: {
          orderId: order.id,
          vendorId: vendorId,
          addressId: addressId,
          status: "CONFIRMED",
          items: {
            create: subItems.map(i => ({
              variantId: i.variantId,
              quantity: i.quantity,
              price: i.price
            }))
          }
        }
      });

      // Update Stock
      for (const item of subItems) {
        await prisma.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } }
        });
      }
    }

    res.json({ message: "Order Placed Successfully", orderId: order.id });

  } catch (error) {
    console.error("Place Order Error:", error);
    res.status(500).json({ message: "Error placing order" });
  }
};

// 2. Get User's Order History
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { 
        subOrders: { 
          include: { 
            items: { 
              include: { 
                variant: { 
                  include: { product: { select: { name: true, images: true } } } 
                } 
              } 
            },
            vendor: { select: { storeName: true } }
          }
        } 
      }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
};

// 3. Get Vendor Orders
exports.getVendorOrders = async (req, res) => {
  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
    if (!vendor) return res.status(404).json({ message: "Vendor profile not found" });

    const orders = await prisma.subOrder.findMany({
      where: { vendorId: vendor.id },
      include: { 
        items: { include: { variant: { include: { product: true } } } },
        deliveryAddress: true 
      },
      orderBy: { id: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching vendor orders" });
  }
};

// 4. Update Order Status
exports.updateOrderStatus = async (req, res) => {
  const { subOrderId, status } = req.body;
  try {
    const updated = await prisma.subOrder.update({
      where: { id: subOrderId },
      data: { status }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating status" });
  }
};