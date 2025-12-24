const axios = require('axios');

// In-memory store for OTPs (For production, use Redis, but this works for MVP)
const otpStore = new Map(); 

const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit OTP
};

const sendOTP = async (mobile, otp) => {
  // 1. DEV MODE: Just log it to console (Saves money)
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV MODE] 🔐 OTP for ${mobile} is: ${otp}`);
    return true;
  }

  // 2. PROD MODE: Send via MSG91
  try {
    // Replace with your actual MSG91 Template ID and Auth Key in .env
    const url = "https://api.msg91.com/api/v5/otp";
    await axios.post(url, {
      mobile: "91" + mobile, // Ensure country code
      otp: otp,
      template_id: process.env.MSG91_TEMPLATE_ID,
      authkey: process.env.MSG91_AUTH_KEY
    });
    return true;
  } catch (error) {
    console.error("MSG91 Error:", error.response?.data || error.message);
    return false;
  }
};

module.exports = { otpStore, generateOTP, sendOTP };