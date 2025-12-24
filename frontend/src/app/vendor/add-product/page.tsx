"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function AddProduct() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({ name: "", description: "", category: "Vegetables" });
  const [variant, setVariant] = useState({ unit: "1kg", price: "", mrp: "", stock: "100" });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      
      // Use FormData for File Uploads
      const data = new FormData();
      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("category", formData.category);
      // Append Variants as JSON string
      data.append("variants", JSON.stringify([variant])); 
      
      if (imageFile) {
        data.append("images", imageFile); // 'images' matches backend multer config
      }

      await axios.post("http://localhost:5001/api/products", data, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        }
      });

      router.push("/vendor/dashboard");
    } catch (error) {
      alert("Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex justify-center">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Add New Product</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* IMAGE UPLOAD (Camera Friendly) */}
          <div className="border-2 border-dashed border-green-300 rounded-lg p-4 text-center cursor-pointer hover:bg-green-50 transition relative">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {preview ? (
              <img src={preview} alt="Preview" className="h-40 mx-auto object-contain rounded" />
            ) : (
              <div className="text-gray-500 py-4">
                <span className="text-4xl block mb-2">📷</span>
                <p>Tap to take photo or upload</p>
              </div>
            )}
          </div>

          {/* BASIC DETAILS */}
          <input
            type="text" required placeholder="Product Name"
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          
          <select
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none bg-white"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            <option>Vegetables</option>
            <option>Fruits</option>
            <option>Leafy Greens</option>
          </select>

          <textarea
            required placeholder="Description" rows={2}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          {/* PRICING GRID */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number" required placeholder="Price (₹)"
              className="w-full border p-3 rounded-lg"
              value={variant.price}
              onChange={(e) => setVariant({ ...variant, price: e.target.value })}
            />
            <input
              type="number" required placeholder="Stock Qty"
              className="w-full border p-3 rounded-lg"
              value={variant.stock}
              onChange={(e) => setVariant({ ...variant, stock: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-bold py-4 rounded-xl hover:bg-green-700 transition shadow-lg"
          >
            {loading ? "Uploading..." : "Publish Product"}
          </button>
        </form>
      </div>
    </div>
  );
}