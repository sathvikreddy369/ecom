export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        {/* Brand */}
        <div>
          <h2 className="text-2xl font-bold text-green-500 mb-4 flex items-center gap-2">
            <span>🌿</span> Shaaka
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Connecting local organic farmers directly to your kitchen. Fresh, transparent, and sustainable.
          </p>
        </div>

        {/* Links */}
        <div>
          <h3 className="font-bold text-lg mb-4">Quick Links</h3>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><a href="/" className="hover:text-green-500 transition">Home</a></li>
            <li><a href="/profile" className="hover:text-green-500 transition">My Orders</a></li>
            <li><a href="/cart" className="hover:text-green-500 transition">Cart</a></li>
            <li><a href="/vendor/register" className="hover:text-green-500 transition">Become a Seller</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold text-lg mb-4">Contact</h3>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li>📍 Hyderabad, Telangana</li>
            <li>📧 support@shaaka.com</li>
            <li>📞 +91 99999 88888</li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="font-bold text-lg mb-4">Stay Updated</h3>
          <div className="flex">
            <input 
              type="email" 
              placeholder="Your Email" 
              className="bg-gray-800 text-white px-4 py-2 rounded-l-lg focus:outline-none w-full border border-gray-700 focus:border-green-500"
            />
            <button className="bg-green-600 px-4 py-2 rounded-r-lg font-bold hover:bg-green-700 transition">
              →
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} Shaaka Organics. All rights reserved.
      </div>
    </footer>
  );
}