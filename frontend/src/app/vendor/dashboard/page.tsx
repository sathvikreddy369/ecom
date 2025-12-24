"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function VendorDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Orders
  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    try {
      const response = await axios.get("http://localhost:5001/api/orders/vendor-orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data);
    } catch (error) {
      console.error("Access Denied", error);
      alert("You are not authorized as a Vendor.");
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update Status Function
  const updateStatus = async (subOrderId: string, newStatus: string) => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(
        "http://localhost:5001/api/orders/status",
        { subOrderId, status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Refresh list
      fetchOrders();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Vendor Dashboard...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Vendor Dashboard</h1>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="font-semibold text-lg">Incoming Orders</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
              {orders.length} Active
            </span>
          </div>

          <div className="divide-y divide-gray-200">
            {orders.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No orders received yet.</div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="p-6">
                  <div className="flex flex-col md:flex-row justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Order ID: {order.id.slice(-6)}</p>
                      <p className="font-bold text-gray-800 mt-1">
                        Status: <span className="text-blue-600">{order.status}</span>
                      </p>
                      <p className="text-sm text-gray-600 mt-2">
                        📍 {order.deliveryAddress.street}, {order.deliveryAddress.city}
                      </p>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex gap-2 mt-4 md:mt-0">
                      {order.status === "CONFIRMED" && (
                        <button
                          onClick={() => updateStatus(order.id, "PACKED")}
                          className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 font-medium"
                        >
                          Mark Packed
                        </button>
                      )}
                      {order.status === "PACKED" && (
                        <button
                          onClick={() => updateStatus(order.id, "SHIPPED")}
                          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 font-medium"
                        >
                          Mark Shipped
                        </button>
                      )}
                      {order.status === "SHIPPED" && (
                        <button
                          onClick={() => updateStatus(order.id, "DELIVERED")}
                          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-medium"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {order.status === "DELIVERED" && (
                        <span className="text-green-600 font-bold border border-green-600 px-4 py-2 rounded">
                          Completed ✓
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="bg-gray-50 p-3 rounded-lg">
                    {order.items.map((item: any) => (
                      <div key={item.id} className="flex justify-between text-sm py-1">
                        <span>{item.variant.product.name.en} ({item.variant.unit})</span>
                        <span className="font-mono">x {item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}