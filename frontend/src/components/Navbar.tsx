"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import axios from "axios";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const { cartCount } = useCart();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Mobile State
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        setIsLoggedIn(true);
        try {
          const { data } = await axios.get("http://localhost:5001/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setRole(data.role);
        } catch (error) {
          localStorage.removeItem("token");
          setIsLoggedIn(false);
          setRole(null);
        }
      } else {
        setIsLoggedIn(false);
        setRole(null);
      }
    };
    checkAuth();
    setIsMobileMenuOpen(false); // Close menu on route change
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setRole(null);
    router.push("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/" className="text-2xl font-bold text-green-700 tracking-tight flex items-center gap-2">
          <span className="bg-green-100 p-1 rounded-lg">🌿</span>
          Shaaka
        </Link>

        {/* DESKTOP LINKS (Hidden on Mobile) */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-gray-600 hover:text-green-600 font-medium">Home</Link>
          
          {role === "ADMIN" && (
            <Link href="/admin/dashboard" className="text-red-600 font-bold hover:text-red-700">Admin</Link>
          )}
          {role === "VENDOR" && (
            <Link href="/vendor/dashboard" className="text-blue-600 font-bold hover:text-blue-700">Vendor</Link>
          )}
          {role === "USER" && (
            <Link href="/vendor/register" className="text-sm text-gray-500 hover:text-green-600">Sell</Link>
          )}

          <Link href="/cart" className="relative text-gray-600 hover:text-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {cartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <Link href="/profile" className="font-medium text-gray-700 hover:text-green-600">Account</Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 text-sm font-medium">Logout</button>
            </div>
          ) : (
            <Link href="/login" className="bg-green-600 text-white px-5 py-2 rounded-full font-bold hover:bg-green-700 transition">Login</Link>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <div className="flex items-center gap-4 md:hidden">
          {/* Mobile Cart Icon */}
           <Link href="/cart" className="relative text-gray-600">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
               <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
             </svg>
             {cartCount > 0 && (
               <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                 {cartCount}
               </span>
             )}
           </Link>

           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-700">
             {isMobileMenuOpen ? (
               <span className="text-2xl font-bold">✕</span>
             ) : (
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
               </svg>
             )}
           </button>
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t p-4 flex flex-col gap-4 shadow-lg absolute w-full left-0 top-16 z-40 animate-slide-down">
          <Link href="/" className="text-gray-700 font-medium py-2 border-b border-gray-100">Home</Link>
          
          {role === "ADMIN" && <Link href="/admin/dashboard" className="text-red-600 font-bold py-2">Admin Panel</Link>}
          {role === "VENDOR" && <Link href="/vendor/dashboard" className="text-blue-600 font-bold py-2">Vendor Dashboard</Link>}
          {role === "USER" && <Link href="/vendor/register" className="text-gray-600 py-2">Become a Seller</Link>}
          
          {isLoggedIn ? (
            <>
              <Link href="/profile" className="text-gray-700 font-medium py-2">My Account</Link>
              <button onClick={handleLogout} className="text-left text-red-500 font-medium py-2">Logout</button>
            </>
          ) : (
            <Link href="/login" className="bg-green-600 text-white text-center py-3 rounded-lg font-bold">Login</Link>
          )}
        </div>
      )}
    </nav>
  );
}