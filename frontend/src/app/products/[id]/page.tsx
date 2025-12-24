"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { useCart } from "../../../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Review State
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Get Product
        const prodRes = await axios.get(`http://localhost:5001/api/products/${id}`);
        setProduct(prodRes.data);
        if (prodRes.data.variants?.length > 0) setSelectedVariant(prodRes.data.variants[0]);

        // 2. Get Reviews
        const revRes = await axios.get(`http://localhost:5001/api/reviews/${id}`);
        setReviews(revRes.data);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name.en || product.name,
      image: product.images[0],
      price: selectedVariant.price,
      unit: selectedVariant.unit,
      quantity: 1,
    });
    alert("Added to Cart!");
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem("token");
    if (!token) return alert("Please login to review");

    try {
      await axios.post(`http://localhost:5001/api/reviews/${id}`, newReview, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Review Submitted!");
      // Reload reviews
      const res = await axios.get(`http://localhost:5001/api/reviews/${id}`);
      setReviews(res.data);
      setNewReview({ rating: 5, comment: "" });
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!product) return <div className="p-10 text-center">Product Not Found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        
        {/* TOP: PRODUCT INFO (Existing Code) */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2 mb-8">
           {/* Image */}
           <div className="h-96 md:h-[500px] bg-gray-100 flex items-center justify-center relative">
             <img src={product.images[0]} alt={product.name.en} className="w-full h-full object-cover" />
           </div>
           
           {/* Details */}
           <div className="p-8 flex flex-col justify-center">
             <h1 className="text-4xl font-bold mb-4">{product.name.en || product.name}</h1>
             <p className="text-gray-600 mb-6">{product.description}</p>
             
             {/* Variants */}
             <div className="flex gap-3 mb-6">
               {product.variants.map((v: any) => (
                 <button
                   key={v.id}
                   onClick={() => setSelectedVariant(v)}
                   className={`px-4 py-2 border rounded ${selectedVariant?.id === v.id ? 'bg-green-100 border-green-500' : ''}`}
                 >
                   {v.unit} - ₹{v.price}
                 </button>
               ))}
             </div>

             <button onClick={handleAddToCart} className="bg-green-600 text-white py-3 rounded-lg font-bold">
               Add to Cart
             </button>
           </div>
        </div>

        {/* BOTTOM: REVIEWS SECTION (New) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Write Review */}
          <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
            <h3 className="text-xl font-bold mb-4">Write a Review</h3>
            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Rating</label>
                <select 
                  className="w-full border p-2 rounded"
                  value={newReview.rating}
                  onChange={e => setNewReview({...newReview, rating: parseInt(e.target.value)})}
                >
                  <option value="5">⭐⭐⭐⭐⭐ (Excellent)</option>
                  <option value="4">⭐⭐⭐⭐ (Good)</option>
                  <option value="3">⭐⭐⭐ (Average)</option>
                  <option value="2">⭐⭐ (Poor)</option>
                  <option value="1">⭐ (Terrible)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Comment</label>
                <textarea 
                  className="w-full border p-2 rounded"
                  rows={3}
                  placeholder="Share your experience..."
                  value={newReview.comment}
                  onChange={e => setNewReview({...newReview, comment: e.target.value})}
                  required
                />
              </div>
              <button 
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700"
              >
                {submitting ? "Submitting..." : "Post Review"}
              </button>
            </form>
          </div>

          {/* Review List */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-bold mb-4">Customer Reviews ({reviews.length})</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {reviews.length === 0 ? (
                <p className="text-gray-500">No reviews yet. Be the first!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="border-b pb-4 last:border-0">
                    <div className="flex justify-between mb-1">
                      <span className="font-bold text-gray-800">{rev.user.name || "User"}</span>
                      <span className="text-yellow-500">{"⭐".repeat(rev.rating)}</span>
                    </div>
                    <p className="text-gray-600 text-sm">{rev.comment}</p>
                    <span className="text-xs text-gray-400 mt-1 block">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}