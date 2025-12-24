"use client";

import { useCart } from "../context/CartContext";
import { useState } from "react";
import Link from "next/link"; // Added Link import

interface Variant {
  id: string;
  unit: string;
  price: number;
  mrp: number;
}

interface Product {
  id: string;
  name: any;
  description: string;
  images: string[];
  category: string;
  variants: Variant[];
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  // Default to first variant
  const defaultVariant = product.variants[0];
  
  // Calculate Discount
  const discount = defaultVariant 
    ? Math.round(((defaultVariant.mrp - defaultVariant.price) / defaultVariant.mrp) * 100) 
    : 0;

  const handleAddToCart = () => {
    if (!defaultVariant) return;

    addToCart({
      productId: product.id,
      variantId: defaultVariant.id,
      name: product.name.en || product.name,
      image: product.images[0] || "",
      price: defaultVariant.price,
      unit: defaultVariant.unit,
      quantity: 1,
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition duration-300 border border-gray-100 overflow-hidden flex flex-col h-full">
      {/* Image Section - Wrapped in Link */}
      <Link href={`/products/${product.id}`} className="relative h-48 w-full bg-gray-50 block cursor-pointer">
        {product.images[0] ? (
          <img 
            src={product.images[0]} 
            alt="Product" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
        )}
        
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
            {discount}% OFF
          </span>
        )}
      </Link>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="text-xs text-green-600 font-semibold mb-1 uppercase tracking-wider">
          {product.category}
        </div>
        
        {/* Title - Wrapped in Link */}
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="font-bold text-gray-800 text-lg mb-1 truncate hover:text-green-600 transition cursor-pointer">
            {product.name.en || product.name}
          </h3>
        </Link>
        
        <p className="text-gray-500 text-sm mb-3 line-clamp-2 flex-grow">
          {product.description}
        </p>

        {/* Price Section */}
        <div className="mt-auto">
          {defaultVariant ? (
            <div className="flex items-end gap-2 mb-3">
              <span className="text-xl font-bold text-gray-900">
                ₹{defaultVariant.price}
              </span>
              <span className="text-sm text-gray-400 line-through mb-1">
                ₹{defaultVariant.mrp}
              </span>
              <span className="text-sm text-gray-500 mb-1">
                / {defaultVariant.unit}
              </span>
            </div>
          ) : (
             <div className="text-red-500 text-sm mb-3">Out of Stock</div>
          )}

          <button 
            onClick={handleAddToCart}
            disabled={!defaultVariant}
            className={`w-full font-medium py-2 rounded-lg transition ${
              isAdded 
                ? "bg-green-800 text-white" 
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {isAdded ? "Added to Cart ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}