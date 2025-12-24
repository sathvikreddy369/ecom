"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Vegetables", "Fruits", "Leafy Greens", "Exotic"];

  // 1. Fetch All Products on Load
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:5001/api/products");
        setProducts(response.data);
        setFilteredProducts(response.data); // Initially, show all
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 2. Filter Logic (Runs whenever search or category changes)
  useEffect(() => {
    let result = products;

    // Filter by Category
    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    // Filter by Search Name
    if (searchQuery) {
      result = result.filter((product) => {
        const name = product.name.en || product.name; // Handle JSON name
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    setFilteredProducts(result);
  }, [searchQuery, selectedCategory, products]);

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      
      {/* HERO SECTION */}
      <section className="bg-green-600 text-white py-12 px-4 shadow-lg">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Fresh Organic Market
          </h1>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Direct from local farmers to your kitchen. 100% Organic & Fresh.
          </p>

          {/* SEARCH BAR */}
          <div className="max-w-xl mx-auto relative">
            <input
              type="text"
              placeholder="Search for fresh vegetables, fruits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-4 px-6 rounded-full text-gray-800 shadow-md focus:outline-none focus:ring-4 focus:ring-green-400 transition"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6 text-gray-400 absolute right-5 top-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* CATEGORY FILTER SECTION */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-green-600 text-white shadow-md transform scale-105"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-green-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* PRODUCT GRID */}
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {selectedCategory === "All" ? "All Products" : `${selectedCategory}`}
          <span className="text-sm font-normal text-gray-500 ml-2">
            ({filteredProducts.length} items)
          </span>
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 bg-gray-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <h3 className="text-xl font-bold text-gray-400 mb-2">No Products Found</h3>
            <p className="text-gray-500">Try adjusting your search or category.</p>
            <button 
              onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
              className="mt-4 text-green-600 hover:underline"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}