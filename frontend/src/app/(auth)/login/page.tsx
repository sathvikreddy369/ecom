"use client"; // Required for client-side interactivity like onClick and hooks

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation"; // Correct import for App Router

export default function LoginPage() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();

  // 1. Function to Request OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // FIX: Changed 'phone' to 'mobile' to match backend expectation
      const response = await axios.post("http://localhost:5001/api/auth/otp-request", {
        mobile: phoneNumber, 
      });

      if (response.status === 200) {
        setIsOtpSent(true);
        alert("OTP sent successfully!");
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      alert(error.response?.data?.message || "Failed to send OTP. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Function to Verify OTP & Login
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Verifying...", { mobile: phoneNumber, otp: otpInput });

      // FIX: Changed 'phone' to 'mobile' here as well
      const response = await axios.post("http://localhost:5001/api/auth/otp-verify", {
        mobile: phoneNumber, 
        otp: otpInput,
      });

      if (response.status === 200) {
        // Assume backend sends { token: "...", user: {...} }
        const { token } = response.data;

        // Store token in localStorage
        localStorage.setItem("token", token);

        alert("Login Successful!");
        
        // Redirect to Home Page
        router.push("/");
      }
    } catch (error: any) {
      console.error("Verification failed:", error);
      alert(error.response?.data?.message || "Invalid OTP or Server Error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
          {isOtpSent ? "Enter OTP" : "Login"}
        </h1>

        {!isOtpSent ? (
          /* STEP 1: Phone Number Form */
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter mobile number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          /* STEP 2: OTP Verification Form */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                One-Time Password
              </label>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition disabled:bg-gray-400"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            
            <button
              type="button"
              onClick={() => setIsOtpSent(false)}
              className="w-full text-sm text-blue-600 mt-2 hover:underline"
            >
              Change Phone Number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}