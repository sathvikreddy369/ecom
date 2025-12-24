"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        // 1. Fetch User Details
        const userRes = await axios.get("http://localhost:5001/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(userRes.data);

        // 2. Fetch Order History
        const orderRes = await axios.get("http://localhost:5001/api/orders/my-orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(orderRes.data);

      } catch (err) {
        console.error(err);
        // If error (e.g., token expired), logout
        localStorage.removeItem("token");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) return <div className="p-8 text-center">Loading Profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">My Account</h1>

        {/* User Info Card */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-bold mb-4 border-b pb-2">Profile Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-500 text-sm">Mobile</label>
              <p className="font-medium text-lg">{user?.mobile}</p>
            </div>
            <div>
              <label className="block text-gray-500 text-sm">Role</label>
              <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded">
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Order History Section */}
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Order History</h2>
        
        {orders.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg shadow">
            <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
            <button 
              onClick={() => router.push('/')}
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow overflow-hidden">
                {/* Order Header */}
                <div className="bg-gray-50 p-4 flex flex-col md:flex-row justify-between border-b">
                  <div>
                    <p className="text-sm text-gray-500">Order Placed</p>
                    <p className="font-medium">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="font-bold text-green-700">₹{order.totalAmount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className="px-2 py-1 rounded text-xs font-bold bg-green-100 text-green-800">
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Sub-Orders (Split by Vendor) */}
                <div className="p-4 space-y-4">
                  {order.subOrders.map((sub: any) => (
                    <div key={sub.id} className="border rounded-lg p-3">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase">
                          Sold by: {sub.vendor.storeName}
                        </span>
                        <span className="text-xs font-bold text-blue-600">
                          {sub.status}
                        </span>
                      </div>
                      
                      {/* Items List */}
                      {sub.items.map((item: any) => (
                        <div key={item.id} className="flex gap-4 py-2 border-t border-gray-100">
                          <img 
                            src={item.variant.product.images[0] || ""} 
                            alt="Product" 
                            className="w-16 h-16 object-cover rounded bg-gray-100"
                          />
                          <div>
                            <p className="font-medium text-gray-800">
                              {item.variant.product.name.en || item.variant.product.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {item.variant.unit} x {item.quantity}
                            </p>
                            <p className="text-sm font-semibold">₹{item.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}