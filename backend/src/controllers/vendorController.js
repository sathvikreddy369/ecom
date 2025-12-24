const { prisma } = require('../config/db');

// @desc    Register a new Vendor (Apply)
// @route   POST /api/vendors/register
// @access  Private (User)
exports.registerVendor = async (req, res) => {
  const { storeName, street, city, pincode, latitude, longitude } = req.body;
  const userId = req.user.id; // Comes from middleware

  try {
    // 1. Check if already a vendor
    const existing = await prisma.vendorProfile.findUnique({
      where: { userId }
    });

    if (existing) {
      return res.status(400).json({ message: "You have already applied to be a vendor." });
    }

    // 2. Transaction: Create Address + Create Vendor Profile + Update User Role
    // Using transaction ensures all 3 happen, or none happen (prevents bad data)
    const vendor = await prisma.$transaction(async (tx) => {
      
      // A. Create Pickup Address
      const newAddress = await tx.address.create({
        data: {
          userId, // Link to user
          street, 
          city, 
          pincode,
          latitude: latitude ? parseFloat(latitude) : 0.0,
          longitude: longitude ? parseFloat(longitude) : 0.0,
          tag: "Store"
        }
      });

      // B. Create Profile
      const profile = await tx.vendorProfile.create({
        data: {
          userId,
          storeName,
          addressId: newAddress.id,
          isApproved: true // Auto-approve for dev; set to false for production
        }
      });

      // C. Update User Role to VENDOR
      await tx.user.update({
        where: { id: userId },
        data: { role: 'VENDOR' }
      });

      return profile;
    });

    res.status(201).json({ message: "Vendor Registration Successful!", vendor });

  } catch (error) {
    console.error("Vendor Register Error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Get Current Vendor Profile (For frontend checks)
// @route   GET /api/vendors/me
// @access  Private
exports.getCurrentVendor = async (req, res) => {
  try {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.id }
    });
    if (!vendor) return res.status(404).json({ message: "Not a vendor" });
    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: "Error fetching profile" });
  }
};

// @desc    Get Vendor Dashboard Stats
// @route   GET /api/vendors/stats
// @access  Private (Vendor Only)
exports.getVendorStats = async (req, res) => {
  try {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.id },
      include: { subOrders: true }
    });

    if (!vendor) return res.status(404).json({ message: "Vendor profile not found" });

    // Calculate simple stats
    const pendingOrders = vendor.subOrders.filter(o => o.status === 'CONFIRMED').length;
    
    res.json({
      storeName: vendor.storeName,
      totalSales: vendor.totalSales,
      totalOrders: vendor.totalOrders,
      pendingOrders,
      isApproved: vendor.isApproved
    });

  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ... existing code ...

// @desc    Get All Vendors (Admin Only)
// @route   GET /api/vendors/admin/all
exports.getAllVendors = async (req, res) => {
  try {
    // Check if user is ADMIN (Simple check)
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: "Admin access required" });
    }

    const vendors = await prisma.vendorProfile.findMany({
      include: { user: { select: { mobile: true } } }
    });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Approve a Vendor
// @route   PUT /api/vendors/admin/approve/:id
exports.approveVendor = async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { id } = req.params;
    const vendor = await prisma.vendorProfile.update({
      where: { id },
      data: { isApproved: true }
    });

    res.json({ message: "Vendor Approved", vendor });
  } catch (error) {
    res.status(500).json({ message: "Error approving vendor" });
  }
};