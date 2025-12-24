const { prisma } = require('../config/db');

// @desc    Add a new address
// @route   POST /api/addresses
// @access  Private
exports.addAddress = async (req, res) => {
  const { street, city, pincode, latitude, longitude, tag } = req.body;
  
  try {
    const address = await prisma.address.create({
      data: {
        userId: req.user.id,
        street,
        city,
        pincode,
        tag: tag || "Home", // Default tag if not provided
        latitude: latitude ? parseFloat(latitude) : 0.0,
        longitude: longitude ? parseFloat(longitude) : 0.0
      }
    });
    
    res.status(201).json(address);
  } catch (error) {
    console.error("Add Address Error:", error);
    res.status(500).json({ message: "Error adding address" });
  }
};

// @desc    Get all saved addresses for the user
// @route   GET /api/addresses
// @access  Private
exports.getMyAddresses = async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' } // Show newest first
    });
    res.json(addresses);
  } catch (error) {
    console.error("Get Addresses Error:", error);
    res.status(500).json({ message: "Error fetching addresses" });
  }
};