// "use client";

// import { useState } from "react";
// import { useCart } from "../../context/CartContext";
// import axios from "axios";
// import { useRouter } from "next/navigation";

// export default function CheckoutPage() {
//   const { cart, cartTotal, clearCart } = useCart();
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
  
//   const [address, setAddress] = useState({
//     street: "",
//     city: "",
//     pincode: "",
//   });

//   const handlePayment = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         alert("Please login first");
//         router.push("/login");
//         return;
//       }

//       // Direct API Call (No Razorpay Popup)
//       await axios.post(
//         "http://localhost:5001/api/orders/create",
//         {
//           items: cart,
//           addressData: address,
//         },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );

//       // Success!
//       alert("Order Placed Successfully!");
//       clearCart();
//       router.push("/profile"); // Redirect to Order History

//     } catch (error: any) {
//       console.error("Order Error:", error);
//       alert(error.response?.data?.message || "Something went wrong placing the order.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-12 px-4">
//       <div className="container mx-auto max-w-4xl">
//         <h1 className="text-3xl font-bold mb-8 text-gray-800">Checkout (Simulated)</h1>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
//           {/* Address Form */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <h2 className="text-xl font-bold mb-4">Delivery Address</h2>
//             <form onSubmit={handlePayment} className="space-y-4">
//               <div>
//                 <label className="block text-gray-600 mb-1">Street Address</label>
//                 <input
//                   type="text"
//                   required
//                   className="w-full border p-2 rounded"
//                   value={address.street}
//                   onChange={(e) => setAddress({...address, street: e.target.value})}
//                   placeholder="H.No, Street, Colony"
//                 />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-gray-600 mb-1">City</label>
//                   <input
//                     type="text"
//                     required
//                     className="w-full border p-2 rounded"
//                     value={address.city}
//                     onChange={(e) => setAddress({...address, city: e.target.value})}
//                     placeholder="Hyderabad"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-gray-600 mb-1">Pincode</label>
//                   <input
//                     type="text"
//                     required
//                     className="w-full border p-2 rounded"
//                     value={address.pincode}
//                     onChange={(e) => setAddress({...address, pincode: e.target.value})}
//                     placeholder="500001"
//                   />
//                 </div>
//               </div>
              
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full bg-green-600 text-white font-bold py-3 rounded mt-4 hover:bg-green-700 transition"
//               >
//                 {loading ? "Processing..." : `Place Order (₹${cartTotal})`}
//               </button>
//             </form>
//           </div>

//           {/* Order Summary */}
//           <div className="bg-white p-6 rounded-lg shadow h-fit">
//             <h2 className="text-xl font-bold mb-4">Order Summary</h2>
//             <div className="space-y-3 mb-4">
//               {cart.map((item) => (
//                 <div key={item.variantId} className="flex justify-between text-sm">
//                   <span>{item.name} x {item.quantity}</span>
//                   <span className="font-medium">₹{item.price * item.quantity}</span>
//                 </div>
//               ))}
//             </div>
//             <div className="border-t pt-4 flex justify-between font-bold text-lg">
//               <span>Total</span>
//               <span>₹{cartTotal}</span>
//             </div>
//           </div>
          
//         </div>
//       </div>
//     </div>
//   );
// }
"use client";

import { useState, useEffect } from "react";
import { useCart } from "../../context/CartContext";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  
  // Selection State
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isNewAddress, setIsNewAddress] = useState(false);

  // New Address Form State
  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    pincode: "",
  });

  // 1. Fetch Saved Addresses on Load
  useEffect(() => {
    const fetchAddresses = async () => {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");

      try {
        const { data } = await axios.get("http://localhost:5001/api/addresses", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAddresses(data);
        // Auto-select the first one if available
        if (data.length > 0) setSelectedAddressId(data[0].id);
        else setIsNewAddress(true); // If no saved address, force new form
      } catch (error) {
        console.error("Failed to load addresses");
      }
    };
    fetchAddresses();
  }, [router]);

  const handlePlaceOrder = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      // Prepare Payload: Either send addressId OR addressData
      const payload: any = { items: cart };

      if (isNewAddress) {
        payload.addressData = newAddress;
      } else {
        if (!selectedAddressId) return alert("Please select an address");
        payload.addressId = selectedAddressId;
      }

      // Call Backend
      await axios.post(
        "http://localhost:5001/api/orders/create",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Order Placed Successfully!");
      clearCart();
      router.push("/profile");

    } catch (error: any) {
      alert(error.response?.data?.message || "Order Failed");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) return <div className="p-10 text-center">Your cart is empty.</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT: Address Selection */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-700">Select Delivery Address</h2>

            {/* List Saved Addresses */}
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div 
                  key={addr.id}
                  onClick={() => { setSelectedAddressId(addr.id); setIsNewAddress(false); }}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition flex items-start gap-3 ${
                    selectedAddressId === addr.id && !isNewAddress
                      ? "border-green-600 bg-green-50 shadow-md"
                      : "border-gray-200 bg-white hover:border-green-300"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 mt-1 flex items-center justify-center ${
                    selectedAddressId === addr.id && !isNewAddress ? "border-green-600" : "border-gray-300"
                  }`}>
                    {selectedAddressId === addr.id && !isNewAddress && <div className="w-3 h-3 bg-green-600 rounded-full" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded uppercase mb-1 inline-block">
                      {addr.tag || "Home"}
                    </span>
                    <p className="text-gray-800 font-medium">{addr.street}</p>
                    <p className="text-gray-500 text-sm">{addr.city} - {addr.pincode}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Address Option */}
            <button
              onClick={() => setIsNewAddress(true)}
              className={`w-full p-4 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 font-semibold transition ${
                isNewAddress 
                  ? "border-green-600 bg-green-50 text-green-700" 
                  : "border-gray-300 text-gray-500 hover:border-green-400 hover:text-green-600"
              }`}
            >
              <span>+ Add New Address</span>
            </button>

            {/* New Address Form (Visible only if selected) */}
            {isNewAddress && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-fade-in">
                <h3 className="font-bold mb-4">New Address Details</h3>
                <div className="space-y-4">
                  <input
                    type="text" required placeholder="Street / House No"
                    className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text" required placeholder="City"
                      className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                    />
                    <input
                      type="text" required placeholder="Pincode"
                      className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Order Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm h-fit sticky top-24">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">Order Summary</h2>
            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.variantId} className="flex justify-between text-sm">
                  <span>{item.name} <span className="text-gray-400">x{item.quantity}</span></span>
                  <span className="font-medium">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between font-bold text-xl pt-2 text-gray-900">
                <span>Total</span>
                <span>₹{cartTotal}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg mt-6 hover:bg-gray-800 transition disabled:bg-gray-400"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}