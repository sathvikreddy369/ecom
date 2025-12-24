"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    try {
      const { data } = await axios.get("http://localhost:5001/api/vendors/admin/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVendors(data);
    } catch (error) {
      alert("Access Denied: You are not an Admin");
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleApprove = async (id: string) => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(`http://localhost:5001/api/vendors/admin/approve/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Vendor Approved!");
      fetchVendors(); // Refresh list
    } catch (error) {
      alert("Failed to approve");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Admin Panel...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="container mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Admin Dashboard</h1>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-lg">Vendor Applications</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {vendors.map((vendor) => (
              <div key={vendor.id} className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{vendor.storeName}</h3>
                  <p className="text-gray-500 text-sm">Owner Mobile: {vendor.user.mobile}</p>
                  <div className="mt-2">
                    {vendor.isApproved ? (
                      <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded">
                        Verified
                      </span>
                    ) : (
                      <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded">
                        Pending Approval
                      </span>
                    )}
                  </div>
                </div>

                {!vendor.isApproved && (
                  <button
                    onClick={() => handleApprove(vendor.id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition font-medium"
                  >
                    Approve
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}