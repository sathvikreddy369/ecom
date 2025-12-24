"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function VendorRegister() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    storeName: "",
    street: "",
    city: "",
    pincode: "",
  });
  const [loading, setLoading] = useState(false);

  // Check if already a vendor
  useEffect(() => {
    const checkVendor = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      try {
        // If this succeeds, they are already a vendor -> go to dashboard
        await axios.get("http://localhost:5001/api/vendors/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        router.push("/vendor/dashboard");
      } catch (err) {
        // Not a vendor yet, stay here
      }
    };
    checkVendor();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      await axios.post(
        "http://localhost:5001/api/vendors/register",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("🎉 Registration Successful! Welcome to Shaaka.");
      // Force reload to update User Role in local session/context if needed
      window.location.href = "/vendor/dashboard"; 

    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-2 text-green-700">Become a Seller</h1>
        <p className="text-gray-500 mb-6">Start selling your organic produce on Shaaka.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Reddy's Organic Farm"
              className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={formData.storeName}
              onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Pickup Address (Street)</label>
            <input
              type="text"
              required
              placeholder="Farm Location or Shop Address"
              className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">City</label>
              <input
                type="text"
                required
                className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Pincode</label>
              <input
                type="text"
                required
                className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-bold py-3 rounded hover:bg-green-700 transition"
          >
            {loading ? "Registering..." : "Register & Start Selling"}
          </button>
        </form>
      </div>
    </div>
  );
}