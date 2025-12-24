const { prisma } = require('../config/db');

exports.getPendingVendors = async (req, res) => {
  try {
    const vendors = await prisma.vendorProfile.findMany({
      where: { isApproved: false },
      include: { user: true, pickupAddress: true }
    });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

exports.approveVendor = async (req, res) => {
  const { vendorId } = req.body;
  try {
    const vendor = await prisma.vendorProfile.update({
      where: { id: vendorId },
      data: { isApproved: true }
    });
    res.json({ message: "Vendor Approved", vendor });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};