import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { FiShoppingCart } from "react-icons/fi";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import useAdmin from "../../hooks/useAdmin";
import CartDrawer from "../order/CartDrawer";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [isAdmin] = useAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const navigate = useNavigate();
  const x = 10;

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("token");
    toast.success("Logged out");
    setDropdownOpen(false);
    navigate("/");
  };

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/menu", label: "Menu" },
    { to: "/book-table", label: "Book Table" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <>
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-orange-500 tracking-tight">
            Dine<span className="text-gray-800">Flow</span>
          </Link>

          <ul className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            {navLinks.map(link => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === "/"} className={({ isActive }) => isActive ? "text-orange-500" : "hover:text-orange-500 transition"}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            {/* Cart button */}
            <button onClick={() => setCartOpen(true)} className="relative text-gray-600 hover:text-orange-500 transition">
              <FiShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 focus:outline-none">
                  <img
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || "U")}&background=f97316&color=fff`}
                    alt="avatar"
                    className="w-8 h-8 rounded-full object-cover border-2 border-orange-300"
                  />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 text-sm z-50">
                    <Link to="/profile" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-50">Profile</Link>
                    <Link to="/my-orders" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-50">My Orders</Link>
                    <Link to="/my-bookings" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-50">My Bookings</Link>
                    {isAdmin && (
                      <Link to="/dashboard" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-orange-500 font-medium hover:bg-gray-50">Dashboard</Link>
                    )}
                    <hr className="my-1" />
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-50">Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition">
                Sign In
              </Link>
            )}

            <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <HiX size={22} /> : <HiMenuAlt3 size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4">
            {navLinks.map(link => (
              <NavLink
                key={link.to} to={link.to} end={link.to === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `block py-2 text-sm font-medium ${isActive ? "text-orange-500" : "text-gray-600"}`}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
