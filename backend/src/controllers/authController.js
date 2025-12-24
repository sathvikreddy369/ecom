const { prisma } = require('../config/db');
const { generateOTP, sendOTP, otpStore } = require('../utils/otpService');
const jwt = require('jsonwebtoken');

// --- 1. REQUEST OTP ---
exports.requestOTP = async (req, res) => {
  const { mobile } = req.body;

  if (!mobile || mobile.length !== 10) {
    return res.status(400).json({ message: "Invalid mobile number" });
  }

  const otp = generateOTP();
  
  // Save OTP in memory (expires in 5 mins)
  otpStore.set(mobile, { code: otp, expires: Date.now() + 300000 });

  const success = await sendOTP(mobile, otp);

  if (success) {
    res.json({ message: "OTP sent successfully" });
  } else {
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

// --- 2. VERIFY OTP & LOGIN ---
exports.verifyOTP = async (req, res) => {
  const { mobile, otp } = req.body;

  // Check if OTP exists
  const storedData = otpStore.get(mobile);

  if (!storedData) {
    return res.status(400).json({ message: "OTP expired or not requested" });
  }

  if (storedData.code !== otp) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  // OTP Valid! Clear it.
  otpStore.delete(mobile);

  try {
    // Find or Create User
    let user = await prisma.user.findUnique({ where: { mobile } });

    if (!user) {
      user = await prisma.user.create({
        data: { mobile }
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.id, role: user.role }, 
      process.env.JWT_SECRET || "fallback_secret", 
      { expiresIn: '7d' }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        mobile: user.mobile,
        role: user.role,
        name: user.name
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error during login" });
  }
};

// --- 3. GET CURRENT USER PROFILE (NEW) ---
exports.getMe = async (req, res) => {
  try {
    // req.user.id comes from the 'protect' middleware
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching profile" });
  }
};

exports.updateProfile = async (req, res) => {
  const { name, email, houseNumber, street, city, pincode, latitude, longitude } = req.body;
  
  try {
    // 1. Update User Details
    await prisma.user.update({
      where: { id: req.user.id },
      data: { name, email }
    });

    // 2. Create/Update Address
    const address = await prisma.address.create({
      data: {
        userId: req.user.id,
        tag: "Home",
        street: `${houseNumber}, ${street}`,
        city,
        pincode,
        latitude,
        longitude
      }
    });

    res.json({ message: "Profile Updated", address });
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};